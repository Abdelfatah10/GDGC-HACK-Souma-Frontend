import type {
  AdminDashboardAnalytics,
  AuditLog,
  MerchantDashboardAnalytics,
  ModerationAction,
  PaginationQuery,
  Report,
} from "@/lib/types";
import type {
  AdminReportsQueryInput,
  AuditQueryInput,
  CreateReportInput,
  ModerationActionInput,
  ReportStatusUpdateInput,
} from "@/lib/validators";
import { apiRequest, type QueryParams } from "./client";

export const analyticsApi = {
  getMerchantDashboard: (query?: QueryParams) =>
    apiRequest<MerchantDashboardAnalytics>(
      "/api/v1/analytics/merchant/dashboard",
      { query },
    ),
  getAdminDashboard: (query?: QueryParams) =>
    apiRequest<AdminDashboardAnalytics>("/api/v1/analytics/admin/dashboard", {
      query,
    }),
};

export const adminApi = {
  listReports: (query?: Partial<AdminReportsQueryInput>) =>
    apiRequest<Report[]>("/api/v1/admin/reports", {
      query: query as QueryParams,
    }),
  updateReportStatus: (reportId: string, data: ReportStatusUpdateInput) =>
    apiRequest<Report>(`/api/v1/admin/reports/${reportId}`, {
      method: "PATCH",
      body: data,
    }),
  moderateTarget: (data: ModerationActionInput) =>
    apiRequest<ModerationAction>("/api/v1/admin/moderation-actions", {
      method: "POST",
      body: data,
    }),
  listModerationActions: (query?: QueryParams) =>
    apiRequest<ModerationAction[]>("/api/v1/admin/moderation-actions", {
      query,
    }),
  listAuditLogs: (query?: Partial<AuditQueryInput>) =>
    apiRequest<AuditLog[]>("/api/v1/admin/audit-logs", {
      query: query as QueryParams,
    }),
};

export const reportsApi = {
  create: (data: CreateReportInput) =>
    apiRequest<Report>("/api/v1/reports", {
      method: "POST",
      body: data,
    }),
  listMine: (query?: PaginationQuery) =>
    apiRequest<Report[]>("/api/v1/reports/mine", {
      query: query as QueryParams,
    }),
};
