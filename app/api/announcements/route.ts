import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

const prisma = new PrismaClient();

const hasContentPrivileges = (user: any) => {
  return user.role === "SUPER_ADMIN" || 
         ["CEO", "CTO", "COO", "OFFICE_MANAGER", "SECRETARY"].includes(user.role) || 
         [
           "Chief Executive Officer", "Chief Technology Officer", "Chief Operations Officer", 
           "Office Manager", "Secretariat"
         ].includes(user.group?.name);
};

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json([], { status: 401 });
  const items = await prisma.announcement.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { email: session.user.email }, include: { group: true } });
  if (!hasContentPrivileges(user)) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

  try {
    const { title, content } = await req.json();
    const newAnnouncement = await prisma.announcement.create({ data: { title, content } });
    return NextResponse.json(newAnnouncement);
  } catch (error) {
    return NextResponse.json({ error: "Failed to create" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { email: session.user.email }, include: { group: true } });
  if (!hasContentPrivileges(user)) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

  try {
    const { id } = await req.json();
    await prisma.announcement.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}