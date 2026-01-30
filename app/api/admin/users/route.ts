import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

const prisma = new PrismaClient();

// 1. GET: Fetch Users (Open to ALL Logged-in Staff)
// This ensures dropdowns in Projects/Chat/Files always work.
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const users = await prisma.user.findMany({
      orderBy: { name: "asc" }, // Sorted alphabetically
      select: { 
        id: true, 
        name: true, 
        email: true, 
        role: true, 
        phoneNumber: true,
        // Include group name for display
        group: {
          select: { name: true, id: true }
        }
      }
    });
    
    return NextResponse.json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json({ error: "Failed to fetch user list" }, { status: 500 });
  }
}

// 2. POST: Create User (STRICTLY Super Admin Only)
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { name, email, role, groupId, phoneNumber } = body;

    const generatedPassword = Math.random().toString(36).slice(-8) + "!";
    const hashedPassword = await bcrypt.hash(generatedPassword, 10);

    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role,
        groupId: groupId || null,
        phoneNumber: phoneNumber || null,
      },
    });

    return NextResponse.json({ ...newUser, generatedPassword });

  } catch (error) {
    return NextResponse.json({ error: "Email exists or invalid data" }, { status: 400 });
  }
}

// 3. DELETE: Remove User (STRICTLY Super Admin Only)
export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  try {
    const { id } = await req.json();
    await prisma.user.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}