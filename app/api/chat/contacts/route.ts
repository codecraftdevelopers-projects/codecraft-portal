import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

const prisma = new PrismaClient();

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json([], { status: 401 });

  // 1. Fetch all Groups
  const groups = await prisma.group.findMany({
    select: { id: true, name: true }
  });

  // 2. Fetch all Users (except myself)
  const users = await prisma.user.findMany({
    where: { 
      NOT: { email: session.user.email } 
    },
    select: { id: true, name: true, role: true, group: { select: { name: true } } },
    orderBy: { name: "asc" }
  });

  return NextResponse.json({ groups, users });
}