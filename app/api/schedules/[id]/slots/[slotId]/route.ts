import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// PATCH: update assignments for a specific slot
export async function PATCH(
  request: Request,
  { params }: { params: { id: string; slotId: string } }
) {
  const body = await request.json();
  const { personnelIds } = body as { personnelIds: string[] };

  if (!Array.isArray(personnelIds) || personnelIds.length !== 2) {
    return NextResponse.json(
      { error: "Exactly 2 personnel IDs required" },
      { status: 400 }
    );
  }

  // Verify slot belongs to schedule
  const slot = await prisma.dutySlot.findFirst({
    where: { id: params.slotId, scheduleId: params.id },
  });

  if (!slot) {
    return NextResponse.json({ error: "Slot not found" }, { status: 404 });
  }

  // Delete existing assignments and recreate
  await prisma.dutyAssignment.deleteMany({ where: { slotId: params.slotId } });

  const updated = await prisma.dutySlot.update({
    where: { id: params.slotId },
    data: {
      assignments: {
        create: personnelIds.map((pid, i) => ({
          personnelId: pid,
          position: i + 1,
        })),
      },
    },
    include: {
      assignments: {
        include: { personnel: true },
        orderBy: { position: "asc" },
      },
    },
  });

  return NextResponse.json(updated);
}
