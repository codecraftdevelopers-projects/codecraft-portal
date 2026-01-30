import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
  try {
    // Run 3 database queries at the same time for speed
    const [userCount, messageCount, fileCount, groupCount] = await prisma.$transaction([
      prisma.user.count(),
      prisma.message.count(),
      prisma.file.count(),
      prisma.group.count(),
    ]);

    return NextResponse.json({
      users: userCount,
      messages: messageCount,
      files: fileCount,
      groups: groupCount
    });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}