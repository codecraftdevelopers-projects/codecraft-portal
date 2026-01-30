import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

const prisma = new PrismaClient();

const isAuthorized = (user: any) => {
  return user.role === "SUPER_ADMIN" || 
         user.role === "OFFICE_MANAGER" || 
         user.role === "ACCOUNTANT" ||
         ["Office Manager", "Finance Dept"].includes(user.group?.name) ||
         // Executives
         ["CEO", "CTO", "COO"].includes(user.role) ||
         ["Chief Executive Officer", "Chief Technology Officer", "Chief Operations Officer", "Chief Operating Officer"].includes(user.group?.name);
};

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json([], { status: 401 });
  const items = await prisma.expense.findMany({ orderBy: { date: "desc" } });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { email: session.user.email }, include: { group: true } });
  if (!isAuthorized(user)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const expense = await prisma.expense.create({
    data: {
      title: body.title,
      amount: parseFloat(body.amount),
      category: body.category,
      date: new Date(body.date),
      recordedById: user.id
    }
  });
  return NextResponse.json(expense);
}

export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions);
  const user = await prisma.user.findUnique({ where: { email: session?.user?.email }, include: { group: true } });
  if (!isAuthorized(user)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await req.json();
  await prisma.expense.delete({ where: { id } });
  return NextResponse.json({ success: true });
}