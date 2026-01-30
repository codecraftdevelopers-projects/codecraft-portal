import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

const prisma = new PrismaClient();

// Helper: Check for Executives (Super Admin, CEO, CTO, COO)
const isExecutive = (user: any) => {
  return user.role === "SUPER_ADMIN" || 
         ["CEO", "CTO", "COO"].includes(user.role) || 
         ["Chief Executive Officer", "Chief Technology Officer", "Chief Operations Officer", "Chief Operating Officer"].includes(user.group?.name);
};

// GET: List files based on permissions
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json([], { status: 401 });

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: { group: true }
  });

  if (!user) return NextResponse.json([], { status: 404 });

  let whereClause: any = {};

  if (isExecutive(user)) {
    whereClause = {}; // Executives see EVERYTHING
  } else {
    // Regular Staff sees: Public + Own Group + Shared Directly + Own Uploads
    whereClause = {
      OR: [
        { isPublic: true },
        { groupId: user.groupId },       // Files for my group
        { allowedUserId: user.id },      // Files shared specifically with me
        { uploaderId: user.id }          // Files I uploaded
      ]
    };
  }

  // Optimized fetch
  const files = await prisma.file.findMany({
    take: 50,
    where: whereClause,
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      createdAt: true,
      isPublic: true,
      groupId: true,
      allowedUserId: true, // <--- Select this
      uploaderId: true,
      group: { select: { name: true, id: true } },
      allowedUser: { select: { name: true, id: true } }, // <--- Select this
      uploader: { select: { name: true } }
    }
  });

  return NextResponse.json(files);
}

// POST: Upload File with Visibility Settings
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const { name, visibilityType, targetId, fileData } = body; 
    // visibilityType: "PUBLIC" | "GROUP" | "USER"

    if (!fileData) return NextResponse.json({ error: "No file data" }, { status: 400 });

    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    let isPublic = false;
    let groupId = null;
    let allowedUserId = null;

    if (visibilityType === "PUBLIC") {
      isPublic = true;
    } else if (visibilityType === "GROUP") {
      groupId = targetId; // Target ID is Group ID
    } else if (visibilityType === "USER") {
      allowedUserId = targetId; // Target ID is User ID
    } else {
      // Default fallback: Private to uploader if nothing selected
      allowedUserId = user.id; 
    }

    const newFile = await prisma.file.create({
      data: {
        name,
        url: fileData,
        isPublic,
        groupId,
        allowedUserId,
        uploaderId: session.user.id
      }
    });

    return NextResponse.json({ id: newFile.id, name: newFile.name });

  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}

// DELETE (Unchanged, relies on existing isExecutive logic)
export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: { group: true }
  });

  if (!isExecutive(user)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = await req.json();
    await prisma.file.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}