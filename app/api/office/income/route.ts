import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

const prisma = new PrismaClient();

// Viewers: Admin, Execs, Accountant, Office Manager
const canView = (user: any) => {
  return user.role === "SUPER_ADMIN" || 
         user.role === "OFFICE_MANAGER" || 
         user.role === "ACCOUNTANT" ||
         ["Office Manager", "Finance Dept"].includes(user.group?.name) ||
         ["CEO", "CTO", "COO"].includes(user.role) ||
         ["Chief Executive Officer", "Chief Technology Officer", "Chief Operations Officer", "Chief Operating Officer"].includes(user.group?.name);
};

// Editors: Admin, Accountant, Office Manager
const canEdit = (user: any) => {
  return user.role === "SUPER_ADMIN" || 
         user.role === "OFFICE_MANAGER" || 
         user.role === "ACCOUNTANT" ||
         ["Office Manager", "Finance Dept"].includes(user.group?.name);
};

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json([], { status: 401 });

  const user = await prisma.user.findUnique({ where: { email: session.user.email }, include: { group: true } });
  if (!canView(user)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const items = await prisma.income.findMany({ orderBy: { date: "desc" } });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { email: session.user.email }, include: { group: true } });
  if (!canEdit(user)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await req.json();
    const income = await prisma.income.create({
      data: {
        source: body.source,
        amount: parseFloat(body.amount),
        category: body.category,
        date: new Date(body.date),
        recordedById: user.id
      }
    });
    return NextResponse.json(income);
  } catch (error) {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions);
  const user = await prisma.user.findUnique({ where: { email: session?.user?.email }, include: { group: true } });
  if (!canEdit(user)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await req.json();
  await prisma.income.delete({ where: { id } });
  return NextResponse.json({ success: true });
}