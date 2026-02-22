import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString("fr-FR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function formatDateTime(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleString("fr-FR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDuration(startDate: Date | string, endDate: Date | string): string {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return `${diffDays} day${diffDays > 1 ? "s" : ""}`;
}

export function calculateDueDate(days: number = 14): Date {
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + days);
  return dueDate;
}

export function isOverdue(dueDate: Date | string): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);
  return due < today;
}

export function getBookStatusLabel(status: string): string {
  const statusMap: Record<string, string> = {
    AVAILABLE: "Disponible",
    BORROWED: "Emprunté",
    RESERVED: "Réservé",
    MAINTENANCE: "Maintenance",
    LOST: "Perdu",
  };
  return statusMap[status] || status;
}

export function getBorrowStatusLabel(status: string): string {
  const statusMap: Record<string, string> = {
    ACTIVE: "Actif",
    RETURNED: "Retourné",
    OVERDUE: "En retard",
    LOST: "Perdu",
  };
  return statusMap[status] || status;
}

export function getRoleLabel(role: string): string {
  const roleMap: Record<string, string> = {
    ADMIN: "Administrateur",
    VOLUNTEER: "Bénévole",
    USER: "Paroissien",
  };
  return roleMap[role] || role;
}

export function getNotificationTypeLabel(type: string): string {
  const typeMap: Record<string, string> = {
    DUE_DATE_REMINDER: "Rappel de date d'échéance",
    OVERDUE: "En retard",
    BOOK_AVAILABLE: "Livre disponible",
    BORROW_CONFIRMATION: "Confirmation d'emprunt",
    RETURN_CONFIRMATION: "Confirmation de retour",
    ADMIN_ALERT: "Alerte administrateur",
  };
  return typeMap[type] || type;
}
