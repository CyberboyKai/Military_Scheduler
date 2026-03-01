import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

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

  return NextResponse.json(schedule);
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const body = await request.json();
  const { title } = body;

  try {
    const schedule = await prisma.schedule.update({
      where: { id: params.id },
      data: { ...(title !== undefined && { title }) },
    });
    return NextResponse.json(schedule);
  } catch {
    return NextResponse.json({ error: "Schedule not found" }, { status: 404 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.schedule.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Schedule not found" }, { status: 404 });
  }
}
