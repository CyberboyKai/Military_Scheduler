import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const personnel = await prisma.personnel.findMany({
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json(personnel);
}

export async function POST(request: Request) {
  const body = await request.json();
  const { name, rank = "" } = body;

  if (!name || typeof name !== "string" || !name.trim()) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  try {
    const person = await prisma.personnel.create({
      data: { name: name.trim(), rank: rank.trim() },
    });
    return NextResponse.json(person, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Personnel with that name already exists" },
      { status: 409 }
    );
  }
}
