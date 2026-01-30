import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
  try {
    // Create or Find the Software Developers Group
    const group = await prisma.group.upsert({
      where: { name: "Software Developers" },
      update: {},
      create: {
        name: "Software Developers",
        description: "Responsible for backend logic, frontend interfaces, and system maintenance."
      }
    });

    return NextResponse.json({ 
      success: true, 
      message: "Software Developers group ready.",
      group 
    });

  } catch (error) {
    return NextResponse.json({ error: "Setup failed" }, { status: 500 });
  }
}