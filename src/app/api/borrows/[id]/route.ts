import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { borrowSchema } from "@/lib/validation";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const borrow = await prisma.borrow.findUnique({
      where: { id: id },
      include: { user: true, book: true, bookCopy: true, notifications: true },
    });

    if (!borrow) {
      return NextResponse.json({ error: "Borrow not found" }, { status: 404 });
    }

    return NextResponse.json(borrow);
  } catch (error) {
    console.error("Error fetching borrow:", error);
    return NextResponse.json(
      { error: "Failed to fetch borrow" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const validatedData = borrowSchema.parse(body);

    const borrow = await prisma.borrow.update({
      where: { id: id },
      data: validatedData,
      include: { user: true, book: true, bookCopy: true },
    });

    return NextResponse.json(borrow);
  } catch (error: any) {
    console.error("Error updating borrow:", error);
    if (error.issues) {
      return NextResponse.json(
        { error: "Validation failed", details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to update borrow" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.borrow.delete({
      where: { id: id },
    });

    return NextResponse.json({ message: "Borrow deleted successfully" });
  } catch (error) {
    console.error("Error deleting borrow:", error);
    return NextResponse.json(
      { error: "Failed to delete borrow" },
      { status: 500 }
    );
  }
}
