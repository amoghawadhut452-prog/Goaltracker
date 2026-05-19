import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { userId, title, thrustArea, uom, target, weightage, description, sheetId } = body;

    let targetSheetId = sheetId;

    if (!targetSheetId) {
      // Create new Sheet
      const newSheet = await prisma.goalSheet.create({
        data: {
          userId,
          cycleYear: new Date().getFullYear().toString(),
          status: "Draft",
        }
      });
      targetSheetId = newSheet.id;
    }

    // Add Goal
    await prisma.goal.create({
      data: {
        goalSheetId: targetSheetId,
        title,
        thrustArea,
        uom,
        target,
        weightage,
        description
      }
    });

    const updatedSheet = await prisma.goalSheet.findUnique({
      where: { id: targetSheetId },
      include: { goals: true }
    });

    return NextResponse.json({ sheet: updatedSheet });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}
