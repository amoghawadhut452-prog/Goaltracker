import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { sheetId } = body;

    // Verify 100%
    const sheet = await prisma.goalSheet.findUnique({
      where: { id: sheetId },
      include: { goals: true }
    });

    if (!sheet) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const total = sheet.goals.reduce((acc, g) => acc + g.weightage, 0);
    if (total !== 100) return NextResponse.json({ error: "Weightage not 100" }, { status: 400 });

    const updatedSheet = await prisma.goalSheet.update({
      where: { id: sheetId },
      data: { status: "Submitted" }
    });

    return NextResponse.json({ sheet: updatedSheet });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}
