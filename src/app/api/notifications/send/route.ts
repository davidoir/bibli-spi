import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendEmail, isEmailConfigured } from "@/lib/email";
import {
  getEmailSubject,
  getEmailHtml,
  getEmailText,
} from "@/lib/email-templates";
import { formatDate } from "@/lib/utils";

/**
 * POST /api/notifications/send
 * Send email notification for a specific notification ID,
 * or create + send a new notification with email.
 *
 * Body: { notificationId: string } (send email for existing notification)
 *   OR: { userId, type, message, borrowId?, bookTitle?, dueDate? } (create + send)
 */
export async function POST(request: NextRequest) {
  try {
    if (!isEmailConfigured()) {
      return NextResponse.json(
        { error: "Email service not configured" },
        { status: 503 }
      );
    }

    const body = await request.json();

    // Check if emailNotifications setting is enabled
    const emailSetting = await prisma.setting.findFirst({
      where: { key: "emailNotifications" },
    });
    if (emailSetting?.value === "false") {
      return NextResponse.json(
        { message: "Email notifications are disabled in settings" },
        { status: 200 }
      );
    }

    if (body.notificationId) {
      // Send email for existing notification
      const notification = await prisma.notification.findUnique({
        where: { id: body.notificationId },
        include: {
          user: true,
          borrow: { include: { book: true } },
        },
      });

      if (!notification) {
        return NextResponse.json(
          { error: "Notification not found" },
          { status: 404 }
        );
      }

      if (!notification.user.email) {
        return NextResponse.json(
          { error: "User has no email address" },
          { status: 400 }
        );
      }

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

      const sent = await sendEmail({
        to: notification.user.email,
        toName: notification.user.name,
        subject: getEmailSubject(notification.type as any, templateData),
        htmlContent: getEmailHtml(notification.type as any, templateData),
        textContent: getEmailText(notification.type as any, templateData),
      });

      return NextResponse.json({ sent });
    }

    // Create new notification + send email
    const { userId, type, message, borrowId, bookTitle, dueDate } = body;

    if (!userId || !type || !message) {
      return NextResponse.json(
        { error: "userId, type, and message are required" },
        { status: 400 }
      );
    }

    const notification = await prisma.notification.create({
      data: {
        userId,
        type,
        message,
        borrowId: borrowId || null,
      },
      include: { user: true },
    });

    if (notification.user.email) {
      const templateData = {
        userName: notification.user.name,
        bookTitle: bookTitle || undefined,
        dueDate: dueDate || undefined,
        message,
      };

      await sendEmail({
        to: notification.user.email,
        toName: notification.user.name,
        subject: getEmailSubject(type, templateData),
        htmlContent: getEmailHtml(type, templateData),
        textContent: getEmailText(type, templateData),
      });
    }

    return NextResponse.json(notification, { status: 201 });
  } catch (error) {
    console.error("Error sending notification email:", error);
    return NextResponse.json(
      { error: "Failed to send notification email" },
      { status: 500 }
    );
  }
}
