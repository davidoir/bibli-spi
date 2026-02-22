import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { notificationSchema } from "@/lib/validation";
import { sendEmail, isEmailConfigured } from "@/lib/email";
import {
  getEmailSubject,
  getEmailHtml,
  getEmailText,
} from "@/lib/email-templates";
import { formatDate } from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get("userId");
    const isRead = searchParams.get("isRead");

    const where: any = {};

    if (userId) {
      where.userId = { equals: userId };
    }

    if (isRead !== null) {
      where.isRead = { equals: isRead === "true" };
    }

    const notifications = await prisma.notification.findMany({
      where,
      include: { user: true, borrow: true },
      orderBy: { sentAt: "desc" },
    });

    return NextResponse.json(notifications);
  } catch (error) {
    console.error("Error fetching notifications:", error);
    return NextResponse.json(
      { error: "Failed to fetch notifications" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = notificationSchema.parse(body);

    const notification = await prisma.notification.create({
      data: validatedData,
      include: { user: true, borrow: { include: { book: true } } },
    });

    // Send email notification in the background (non-blocking)
    if (isEmailConfigured() && notification.user.email) {
      const emailSetting = await prisma.setting.findFirst({
        where: { key: "emailNotifications" },
      });

      if (emailSetting?.value !== "false") {
        const templateData = {
          userName: notification.user.name,
          bookTitle: notification.borrow?.book?.title,
          dueDate: notification.borrow?.dueDate
            ? formatDate(notification.borrow.dueDate)
            : undefined,
          borrowDate: notification.borrow?.borrowDate
            ? formatDate(notification.borrow.borrowDate)
            : undefined,
          message: notification.message,
        };

        sendEmail({
          to: notification.user.email,
          toName: notification.user.name,
          subject: getEmailSubject(notification.type as any, templateData),
          htmlContent: getEmailHtml(notification.type as any, templateData),
          textContent: getEmailText(notification.type as any, templateData),
        }).catch((err) =>
          console.error("Background email send failed:", err)
        );
      }
    }

    return NextResponse.json(notification, { status: 201 });
  } catch (error: any) {
    console.error("Error creating notification:", error);
    if (error.issues) {
      return NextResponse.json(
        { error: "Validation failed", details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to create notification" },
      { status: 500 }
    );
  }
}
