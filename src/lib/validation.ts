import { z } from "zod";

// User validation schema
export const userSchema = z.object({
  email: z.string().email("Invalid email address"),
  name: z.string().optional(),
  role: z.enum(["ADMIN", "VOLUNTEER", "USER"]).default("USER"),
  phone: z.string().optional(),
  address: z.string().optional(),
  isActive: z.boolean().default(true),
});

// Book validation schema
export const bookSchema = z.object({
  isbn10: z.string().optional(),
  isbn13: z.string().optional(),
  title: z.string().min(1, "Title is required"),
  subtitle: z.string().optional(),
  authors: z.string().min(1, "Authors are required"),
  publisher: z.string().optional(),
  publicationDate: z.string().optional().transform((val) => {
    if (!val) return undefined;
    // Convert date strings like "2002-05-28" to ISO-8601 format
    if (val.match(/^\d{4}-\d{2}-\d{2}$/)) {
      return `${val}T00:00:00.000Z`;
    }
    return val;
  }),
  description: z.string().optional(),
  coverUrl: z.string().optional(),
  pageCount: z.number().int().optional(),
  language: z.string().default("fr"),
  category: z.string().optional(),
  location: z.string().optional(),
  status: z.enum(["AVAILABLE", "BORROWED", "RESERVED", "MAINTENANCE", "LOST"]).default("AVAILABLE"),
  internalId: z.string().optional(),
});

// BookCopy validation schema
export const bookCopySchema = z.object({
  bookId: z.string().min(1, "Book ID is required"),
  copyNumber: z.number().int().min(1, "Copy number must be at least 1"),
  status: z.enum(["AVAILABLE", "BORROWED", "RESERVED", "MAINTENANCE", "LOST"]).default("AVAILABLE"),
  barcode: z.string().optional(),
  condition: z.string().optional(),
  purchaseDate: z.string().optional().transform((val) => {
    if (!val) return undefined;
    // Convert date strings like "2024-01-01" to ISO-8601 format
    if (val.match(/^\d{4}-\d{2}-\d{2}$/)) {
      return `${val}T00:00:00.000Z`;
    }
    return val;
  }),
  notes: z.string().optional(),
});

// Borrow validation schema
export const borrowSchema = z.object({
  userId: z.string().min(1, "User ID is required"),
  bookId: z.string().min(1, "Book ID is required"),
  bookCopyId: z.string().optional(),
  borrowDate: z.string().optional(),
  dueDate: z.string().min(1, "Due date is required"),
  returnDate: z.string().optional(),
  status: z.enum(["ACTIVE", "RETURNED", "OVERDUE", "LOST"]).default("ACTIVE"),
  notes: z.string().optional(),
});

// Notification validation schema
export const notificationSchema = z.object({
  userId: z.string().min(1, "User ID is required"),
  type: z.enum([
    "DUE_DATE_REMINDER",
    "OVERDUE",
    "BOOK_AVAILABLE",
    "BORROW_CONFIRMATION",
    "RETURN_CONFIRMATION",
    "ADMIN_ALERT",
  ]),
  message: z.string().min(1, "Message is required"),
  isRead: z.boolean().default(false),
  borrowId: z.string().optional(),
  sentAt: z.string().optional(),
});

// Setting validation schema
export const settingSchema = z.object({
  key: z.string().min(1, "Key is required"),
  value: z.string().min(1, "Value is required"),
  description: z.string().optional(),
});
