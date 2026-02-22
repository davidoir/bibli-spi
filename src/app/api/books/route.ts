import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { bookSchema } from "@/lib/validation";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get("q");
    const category = searchParams.get("category");
    const status = searchParams.get("status");

    const where: any = {};

    if (query) {
      where.OR = [
        { title: { contains: query, mode: "insensitive" } },
        { authors: { contains: query, mode: "insensitive" } },
        { isbn10: { contains: query, mode: "insensitive" } },
        { isbn13: { contains: query, mode: "insensitive" } },
      ];
    }

    if (category) {
      where.category = { equals: category };
    }

    if (status) {
      where.status = { equals: status };
    }

    const books = await prisma.book.findMany({
      where,
      include: { bookCopies: true },
      orderBy: { title: "asc" },
    });

    return NextResponse.json(books);
  } catch (error) {
    console.error("Error fetching books:", error);
    return NextResponse.json(
      { error: "Failed to fetch books", details: error },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = bookSchema.parse(body);

    const book = await prisma.book.create({
      data: validatedData,
    });

    return NextResponse.json(book, { status: 201 });
  } catch (error: any) {
    console.error("Error creating book:", error);
    if (error.issues) {
      return NextResponse.json(
        { error: "Validation failed", details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to create book" },
      { status: 500 }
    );
  }
}
