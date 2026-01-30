import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
  try {
    // 1. Create or Find the Graphic Designers Group
    const group = await prisma.group.upsert({
      where: { name: "Graphic Designers" },
      update: {},
      create: {
        name: "Graphic Designers",
        description: "Responsible for visual assets, UI designs, and branding materials."
      }
    });

    return NextResponse.json({ 
      success: true, 
      message: "Graphic Designers group ready.",
      group 
    });

  } catch (error) {
    return NextResponse.json({ error: "Setup failed" }, { status: 500 });
  }
}