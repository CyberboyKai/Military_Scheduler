import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const schedules = await prisma.schedule.findMany({
    orderBy: [{ year: "desc" }, { month: "desc" }],
    include: {
      _count: { select: { slots: true } },
    },
  });
  return NextResponse.json(schedules);
}

export async function POST(request: Request) {
  const body = await request.json();
  const { month, year, title = "" } = body;

  if (!month || !year) {
    return NextResponse.json(
      { error: "Month and year are required" },
      { status: 400 }
    );
  }

  try {
    const schedule = await prisma.schedule.create({
      data: { month: Number(month), year: Number(year), title },
    });
    return NextResponse.json(schedule, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Schedule for that month/year already exists" },
      { status: 409 }
    );
  }
}
