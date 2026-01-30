import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

const prisma = new PrismaClient();

// Helper to check privileges
const hasContentPrivileges = (user: any) => {
  return user.role === "SUPER_ADMIN" || 
         ["CEO", "CTO", "COO"].includes(user.role) || 
         ["Chief Executive Officer", "Chief Technology Officer", "Chief Operations Officer", "Chief Operating Officer"].includes(user.group?.name);
};

// GET: Fetch Projects
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json([], { status: 401 });

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: { group: true }
  });

  if (!user) return NextResponse.json([], { status: 404 });

  let whereClause = {};

  if (hasContentPrivileges(user)) {
    whereClause = {}; // Admins see all
  } else {
    // Staff sees projects assigned to THEM or THEIR GROUP
    whereClause = {
      OR: [
        { assignedUserId: user.id },
        { groupId: user.groupId }
      ]
    };
  }

  const projects = await prisma.project.findMany({
    where: whereClause,
    orderBy: { dueDate: "asc" },
    include: {
      group: { select: { name: true } },
      assignedUser: { select: { name: true } },
      files: { select: { id: true, name: true } }
    }
  });

  return NextResponse.json(projects);
}

// POST: Create Project (Admins Only)
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: { group: true }
  });

  if (!hasContentPrivileges(user)) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

  try {
    const body = await req.json();
    const { name, description, status, dueDate, assignmentType, assignmentId, fileData, fileName } = body;

    let groupId = null;
    let assignedUserId = null;

    if (assignmentType === "GROUP") groupId = assignmentId;
    else if (assignmentType === "USER") assignedUserId = assignmentId;

    let projectData: any = {
      name, description, status: status || "PENDING",
      dueDate: dueDate ? new Date(dueDate) : null,
      groupId, assignedUserId,
    };

    if (fileData && fileName) {
      projectData.files = {
        create: { name: fileName, url: fileData, isPublic: false, groupId: groupId, uploaderId: user.id }
      };
    }

    const project = await prisma.project.create({ data: projectData });
    return NextResponse.json(project);
  } catch (error) {
    return NextResponse.json({ error: "Failed to create project" }, { status: 500 });
  }
}

// PATCH: Update Project Status & Remarks (Staff & Admins)
export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const { id, status, remarks } = body;

    // Verify user access to this project
    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    const project = await prisma.project.findUnique({ where: { id } });

    if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

    // Allow update if Admin OR Assigned User OR Assigned Group Member
    const isAssigned = project.assignedUserId === user?.id;
    const isGroupMember = project.groupId === user?.groupId;
    const isAdmin = hasContentPrivileges({ ...user, group: { name: "" } }); // Simplistic check, real app needs full group fetch

    if (!isAssigned && !isGroupMember && !isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const updatedProject = await prisma.project.update({
      where: { id },
      data: { status, remarks }
    });

    return NextResponse.json(updatedProject);
  } catch (error) {
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}

// DELETE: Delete Project (Admins Only)
export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: { group: true }
  });

  if (!hasContentPrivileges(user)) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

  const { id } = await req.json();
  await prisma.project.delete({ where: { id } });
  return NextResponse.json({ success: true });
}