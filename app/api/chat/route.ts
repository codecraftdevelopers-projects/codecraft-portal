import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

const prisma = new PrismaClient();

// GET: Fetch messages for a specific conversation
export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json([], { status: 401 });

  const { searchParams } = new URL(req.url);
  const groupId = searchParams.get("groupId");
  const userId = searchParams.get("userId"); // The other person in a DM

  let whereClause = {};

  if (groupId) {
    // Group Chat: Messages in this group
    whereClause = { groupId };
  } else if (userId) {
    // Direct Message: Messages between Me and Them
    whereClause = {
      OR: [
        { senderId: session.user.id, receiverId: userId },
        { senderId: userId, receiverId: session.user.id }
      ]
    };
  } else {
    // Default: Return nothing if no context selected
    return NextResponse.json([]);
  }

  const messages = await prisma.message.findMany({
    where: whereClause,
    orderBy: { createdAt: "asc" },
    include: {
      sender: { select: { id: true, name: true } }
    },
    take: 100 // Limit history
  });

  return NextResponse.json(messages);
}

// POST: Send a message
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { content, groupId, receiverId } = await req.json();

  if (!content) return NextResponse.json({ error: "Empty message" }, { status: 400 });

  const newMessage = await prisma.message.create({
    data: {
      content,
      senderId: session.user.id,
      groupId: groupId || null,
      receiverId: receiverId || null
    },
    include: {
      sender: { select: { id: true, name: true } }
    }
  });

  return NextResponse.json(newMessage);
}