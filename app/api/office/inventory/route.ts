import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

const prisma = new PrismaClient();

const isAuthorized = (user: any) => {
  return user.role === "SUPER_ADMIN" || 
         user.role === "OFFICE_MANAGER" || 
         user.group?.name === "Office Manager" ||
         // Executives
         ["CEO", "CTO", "COO"].includes(user.role) ||
         ["Chief Executive Officer", "Chief Technology Officer", "Chief Operations Officer", "Chief Operating Officer"].includes(user.group?.name);
};

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json([], { status: 401 });
  const assets = await prisma.asset.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json(assets);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { email: session.user.email }, include: { group: true } });
  if (!isAuthorized(user)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const asset = await prisma.asset.create({ data: body });
  return NextResponse.json(asset);
}

export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions);
  const user = await prisma.user.findUnique({ where: { email: session?.user?.email }, include: { group: true } });
  if (!isAuthorized(user)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await req.json();
  await prisma.asset.delete({ where: { id } });
  return NextResponse.json({ success: true });
}