import { NextRequest, NextResponse } from "next/server";
import { lookupIsbn } from "@/lib/isbn-lookup";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { isbn } = body;

    if (!isbn) {
      return NextResponse.json(
        { error: "ISBN est requis" },
        { status: 400 }
      );
    }

    // Clean and validate ISBN format
    const cleanIsbn = isbn.replace(/[^0-9Xx]/g, "");
    if (!/^(?:97[89]\d{10}|\d{9}[Xx]|\d{10})$/.test(cleanIsbn)) {
      return NextResponse.json(
        { error: "Format ISBN invalide" },
        { status: 400 }
      );
    }

    const result = await lookupIsbn(cleanIsbn);

    if (!result) {
      return NextResponse.json(
        { error: "Livre non trouvé dans aucune source (Google Books, Open Library, BnF)" },
        { status: 404 }
      );
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error scanning ISBN:", error);
    return NextResponse.json(
      { error: "Erreur lors de la recherche ISBN" },
      { status: 500 }
    );
  }
}
