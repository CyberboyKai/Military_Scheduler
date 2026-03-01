import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateSchedule, getDaysInMonth } from "@/lib/scheduler";

export async function POST(request: Request) {
  const body = await request.json();
  const { month, year, title = "" } = body;

  if (!month || !year) {
    return NextResponse.json(
      { error: "Month and year are required" },
      { status: 400 }
    );
  }

  const m = Number(month);
  const y = Number(year);

  // Fetch all personnel
  const personnel = await prisma.personnel.findMany({
    orderBy: { createdAt: "asc" },
  });

  if (personnel.length < 2) {
    return NextResponse.json(
      { error: "At least 2 personnel are required to generate a schedule" },
      { status: 400 }
    );
  }

  const daysInMonth = getDaysInMonth(y, m);
  const assignments = generateSchedule({ personnel, daysInMonth, month: m, year: y });

  // Upsert schedule
  const schedule = await prisma.schedule.upsert({
    where: { month_year: { month: m, year: y } },
    update: { title, updatedAt: new Date() },
    create: { month: m, year: y, title },
  });

  // Delete existing slots for this schedule and recreate
  await prisma.dutySlot.deleteMany({ where: { scheduleId: schedule.id } });

  // Bulk create slots and assignments
  for (const a of assignments) {
    const slot = await prisma.dutySlot.create({
      data: {
        scheduleId: schedule.id,
        date: a.date,
        slotIndex: a.slotIndex,
        isHighWeight: a.isHighWeight,
        assignments: {
          create: a.personnelIds.map((pid, i) => ({
            personnelId: pid,
            position: i + 1,
          })),
        },
      },
    });
    void slot;
  }

  return NextResponse.json({ id: schedule.id, success: true }, { status: 201 });
}
