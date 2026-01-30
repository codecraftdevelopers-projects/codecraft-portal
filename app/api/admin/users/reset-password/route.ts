import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

const prisma = new PrismaClient();

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

  const { userId } = await req.json();

  // Generate new password
  const newPassword = Math.random().toString(36).slice(-8) + "!";
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  // Update DB
  await prisma.user.update({
    where: { id: userId },
    data: { password: hashedPassword }
  });

  // Return raw password to admin
  return NextResponse.json({ newPassword });
}