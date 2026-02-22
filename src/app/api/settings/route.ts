import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { settingSchema } from "@/lib/validation";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const key = searchParams.get("key");

    const where: any = {};

    if (key) {
      where.key = { equals: key };
    }

    const settings = await prisma.setting.findMany({
      where,
      orderBy: { key: "asc" },
    });

    return NextResponse.json(settings);
  } catch (error) {
    console.error("Error fetching settings:", error);
    return NextResponse.json(
      { error: "Failed to fetch settings" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = settingSchema.parse(body);

    const setting = await prisma.setting.create({
      data: validatedData,
    });

    return NextResponse.json(setting, { status: 201 });
  } catch (error: any) {
    console.error("Error creating setting:", error);
    if (error.issues) {
      return NextResponse.json(
        { error: "Validation failed", details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to create setting" },
      { status: 500 }
    );
  }
}
