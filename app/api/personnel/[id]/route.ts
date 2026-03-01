import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.personnel.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Personnel not found" }, { status: 404 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const body = await request.json();
  const { name, rank } = body;

  try {
    const person = await prisma.personnel.update({
      where: { id: params.id },
      data: {
        ...(name !== undefined && { name: name.trim() }),
        ...(rank !== undefined && { rank: rank.trim() }),
      },
    });
    return NextResponse.json(person);
  } catch {
    return NextResponse.json({ error: "Personnel not found" }, { status: 404 });
  }
}
