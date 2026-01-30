import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
  try {
    const groups = [
      { name: "Social Media Team", description: "Responsible for social campaigns and engagement." },
      { name: "Content Team", description: "Responsible for blog, video, and copy creation." },
      { name: "Finance Dept", description: "Manages accounts, payroll, and expenses." },
      { name: "Secretariat", description: "Front desk, scheduling, and general administration." }
    ];

    for (const g of groups) {
      await prisma.group.upsert({
        where: { name: g.name },
        update: {},
        create: g
      });
    }

    return NextResponse.json({ 
      success: true, 
      message: "New groups (Social, Content, Finance, Secretarial) created." 
    });

  } catch (error) {
    return NextResponse.json({ error: "Setup failed" }, { status: 500 });
  }
}