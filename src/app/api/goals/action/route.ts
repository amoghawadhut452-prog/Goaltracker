import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== "Manager") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { sheetId, action } = await req.json();

    const status = action === "Approve" ? "Approved" : "Draft"; // Return for rework goes back to Draft

    const updatedSheet = await prisma.goalSheet.update({
      where: { id: sheetId },
      data: { status },
      include: { user: true, goals: true }
    });

    return NextResponse.json({ sheet: updatedSheet });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}
