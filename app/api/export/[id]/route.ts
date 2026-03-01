import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { TIME_SLOTS } from "@/lib/constants";

// Returns schedule data formatted for PDF generation on the client
export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const schedule = await prisma.schedule.findUnique({
    where: { id: params.id },
    include: {
      slots: {
        include: {
          assignments: {
            include: { personnel: true },
            orderBy: { position: "asc" },
          },
        },
        orderBy: [{ date: "asc" }, { slotIndex: "asc" }],
      },
    },
  });

  if (!schedule) {
    return NextResponse.json({ error: "Schedule not found" }, { status: 404 });
  }

  // Group by date
  const byDate: Record<
    string,
    {
      slotIndex: number;
      label: string;
      isHighWeight: boolean;
      personnel: string[];
    }[]
  > = {};

  for (const slot of schedule.slots) {
    if (!byDate[slot.date]) byDate[slot.date] = [];
    byDate[slot.date].push({
      slotIndex: slot.slotIndex,
      label: TIME_SLOTS[slot.slotIndex]?.label ?? "",
      isHighWeight: slot.isHighWeight,
      personnel: slot.assignments.map(
        (a) => `${a.personnel.rank ? a.personnel.rank + " " : ""}${a.personnel.name}`
      ),
    });
  }

  const monthNames = [
    "January","February","March","April","May","June",
    "July","August","September","October","November","December",
  ];

  return NextResponse.json({
    title: schedule.title || `Duty Schedule – ${monthNames[schedule.month - 1]} ${schedule.year}`,
    month: schedule.month,
    year: schedule.year,
    byDate,
  });
}
