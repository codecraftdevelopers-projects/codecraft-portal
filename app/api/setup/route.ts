import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

export async function GET() {
  // Wipe everything one last time to be safe
  await prisma.user.deleteMany();
  
  // Create Super Admin
  const hashedPassword = await bcrypt.hash("admin123", 10);
  
  const user = await prisma.user.create({
    data: {
      name: "Super Admin",
      email: "admin@codecraft.com",
      password: hashedPassword,
      role: "SUPER_ADMIN"
    }
  });

  return NextResponse.json({ message: "Admin Created", user });
}