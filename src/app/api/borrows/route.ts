import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { borrowSchema } from "@/lib/validation";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get("userId");
    const bookId = searchParams.get("bookId");
    const status = searchParams.get("status");

    const where: any = {};

    if (userId) {
      where.userId = { equals: userId };
    }

    if (bookId) {
      where.bookId = { equals: bookId };
    }

    if (status) {
      where.status = { equals: status };
    }

    const borrows = await prisma.borrow.findMany({
      where,
      include: { user: true, book: true, bookCopy: true },
      orderBy: { borrowDate: "desc" },
    });

    return NextResponse.json(borrows);
  } catch (error) {
    console.error("Error fetching borrows:", error);
    return NextResponse.json(
      { error: "Failed to fetch borrows" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = borrowSchema.parse(body);

    const borrow = await prisma.borrow.create({
      data: validatedData,
      include: { user: true, book: true, bookCopy: true },
    });

    return NextResponse.json(borrow, { status: 201 });
  } catch (error: any) {
    console.error("Error creating borrow:", error);
    if (error.issues) {
      return NextResponse.json(
        { error: "Validation failed", details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to create borrow" },
      { status: 500 }
    );
  }
}
