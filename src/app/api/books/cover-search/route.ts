import { NextRequest, NextResponse } from "next/server";
import { searchCovers } from "@/lib/cover-search";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query } = body;

    if (!query || typeof query !== "string" || query.trim().length < 2) {
      return NextResponse.json(
        { error: "La requête de recherche est requise (min. 2 caractères)" },
        { status: 400 }
      );
    }

    const images = await searchCovers(query.trim());

    return NextResponse.json({
      images,
      query: query.trim(),
    });
  } catch (error) {
    console.error("Error searching covers:", error);
    return NextResponse.json(
      { error: "Erreur lors de la recherche de couvertures" },
      { status: 500 }
    );
  }
}
