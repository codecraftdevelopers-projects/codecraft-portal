import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

const prisma = new PrismaClient();

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const file = await prisma.file.findUnique({
    where: { id },
    include: { 
      group: true, 
      allowedUser: { select: { id: true, name: true } },
      uploader: { select: { id: true, name: true, email: true } } 
    }
  });

  if (!file) return NextResponse.json({ error: "File not found" }, { status: 404 });

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: { group: true }
  });

  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  // EXECUTIVE CHECK (Super Admin, CEO, CTO, COO)
  const isExecutive = user.role === "SUPER_ADMIN" || 
                      ["CEO", "CTO", "COO"].includes(user.role) || 
                      ["Chief Executive Officer", "Chief Technology Officer", "Chief Operations Officer", "Chief Operating Officer"].includes(user.group?.name);

  // ACCESS LOGIC
  const canView = 
    isExecutive || 
    file.isPublic || 
    file.uploaderId === user.id || 
    (file.groupId && file.groupId === user.groupId) || 
    (file.allowedUserId && file.allowedUserId === user.id);

  if (canView) {
    return NextResponse.json(file);
  }

  return NextResponse.json({ error: "Access Denied" }, { status: 403 });
}