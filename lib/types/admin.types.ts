import type { ReportStatus } from "./enums";

export interface Report {
  id: string;
  reporterId: string;
  storeId: string | null;
  productId: string | null;
  dealId: string | null;
  reason: string;
  description: string | null;
  status: ReportStatus;
  resolution: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ModerationAction {
  id: string;
  adminId: string;
  targetType: "STORE" | "PRODUCT" | "DEAL" | "REPORT";
  targetId: string;
  action: "SUSPEND" | "RESTORE" | "REMOVE";
  reason: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  userId: string | null;
  action: string;
  resourceType: string;
  resourceId: string | null;
  details: Record<string, unknown> | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
}

export interface AdminDashboardAnalytics {
  [key: string]: unknown;
}

export interface MerchantDashboardAnalytics {
  [key: string]: unknown;
}
