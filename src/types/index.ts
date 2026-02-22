import { z } from "zod";
import { userSchema, bookSchema, bookCopySchema, borrowSchema, notificationSchema, settingSchema } from "@/lib/validation";

// Type definitions from Prisma
export type Role = "ADMIN" | "VOLUNTEER" | "USER";

export type BookStatus = "AVAILABLE" | "BORROWED" | "RESERVED" | "MAINTENANCE" | "LOST";

export type BorrowStatus = "ACTIVE" | "RETURNED" | "OVERDUE" | "LOST";

export type NotificationType =
  | "DUE_DATE_REMINDER"
  | "OVERDUE"
  | "BOOK_AVAILABLE"
  | "BORROW_CONFIRMATION"
  | "RETURN_CONFIRMATION"
  | "ADMIN_ALERT";

// Type definitions from Zod schemas
export type User = z.infer<typeof userSchema> & {
  id: string;
  createdAt: Date;
  updatedAt: Date;
};

export type Book = z.infer<typeof bookSchema> & {
  id: string;
  createdAt: Date;
  updatedAt: Date;
};

export type BookCopy = z.infer<typeof bookCopySchema> & {
  id: string;
};

export type Borrow = z.infer<typeof borrowSchema> & {
  id: string;
};

export type Notification = z.infer<typeof notificationSchema> & {
  id: string;
};

export type Setting = z.infer<typeof settingSchema> & {
  id: string;
  createdAt: Date;
  updatedAt: Date;
};

// Extended types with relations
export type UserWithRelations = User & {
  borrows: BorrowWithRelations[];
  notifications: NotificationWithRelations[];
};

export type BookWithRelations = Book & {
  bookCopies: BookCopyWithRelations[];
  borrows: BorrowWithRelations[];
};

export type BookCopyWithRelations = BookCopy & {
  book: Book;
  borrows: BorrowWithRelations[];
};

export type BorrowWithRelations = Borrow & {
  user: User;
  book: Book;
  bookCopy?: BookCopy;
  notifications: NotificationWithRelations[];
};

export type NotificationWithRelations = Notification & {
  user: User;
  borrow?: Borrow;
};

// API response types
export type ApiResponse<T> = {
  data?: T;
  error?: string;
  details?: any[];
};

// Search and filter parameters
export type BookSearchParams = {
  q?: string;
  category?: string;
  status?: BookStatus;
};

export type UserSearchParams = {
  q?: string;
  role?: Role;
  isActive?: boolean;
};

export type BorrowSearchParams = {
  userId?: string;
  bookId?: string;
  status?: BorrowStatus;
};

export type NotificationSearchParams = {
  userId?: string;
  isRead?: boolean;
};
