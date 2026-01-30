import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

const prisma = new PrismaClient();

// GET: Allow ALL authenticated users to see groups
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const groups = await prisma.group.findMany({
    include: { _count: { select: { users: true } } },
    orderBy: { name: "asc" }
  });
  return NextResponse.json(groups);
}

// POST & DELETE: Super Admin Only
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

  try {
    const { name, description } = await req.json();
    const group = await prisma.group.create({ data: { name, description } });
    return NextResponse.json(group);
  } catch (e: any) {
    return NextResponse.json({ error: "Error" }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

  const { id } = await req.json();
  await prisma.group.delete({ where: { id } });
  return NextResponse.json({ success: true });
}