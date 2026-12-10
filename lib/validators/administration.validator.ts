import { z } from "zod";
import { paginationQuerySchema } from "./common.validator";

export const createReportSchema = z
  .object({
    storeId: z.string().uuid().optional(),
    productId: z.string().uuid().optional(),
    dealId: z.string().uuid().optional(),
    reason: z.string().trim().min(3).max(120),
    description: z.string().trim().max(3000).nullable().optional(),
  })
  .refine(
    (value) =>
      Number(Boolean(value.storeId)) +
        Number(Boolean(value.productId)) +
        Number(Boolean(value.dealId)) ===
      1,
    {
      message: "A report must target exactly one store, product, or deal.",
    },
  );

export const adminReportsQuerySchema = paginationQuerySchema.extend({
  status: z.enum(["PENDING", "REVIEWING", "RESOLVED", "DISMISSED"]).optional(),
  targetType: z.enum(["STORE", "PRODUCT", "DEAL"]).optional(),
});

export const reportStatusUpdateSchema = z
  .object({
    status: z.enum(["REVIEWING", "RESOLVED", "DISMISSED"]),
    resolution: z.string().trim().min(3).max(3000).optional(),
  })
  .refine(
    (value) => value.status === "REVIEWING" || Boolean(value.resolution),
    {
      message: "A resolution is required when resolving or dismissing a report.",
      path: ["resolution"],
    },
  );

export const moderationActionSchema = z.object({
  targetType: z.enum(["STORE", "PRODUCT", "DEAL"]),
  targetId: z.string().uuid(),
  action: z.enum(["SUSPEND", "RESTORE", "REMOVE"]),
  reason: z.string().trim().min(3).max(2000),
});

export const auditQuerySchema = paginationQuerySchema.extend({
  userId: z.string().uuid().optional(),
  resourceType: z.string().trim().min(1).max(100).optional(),
  action: z.string().trim().min(1).max(100).optional(),
});

export type CreateReportInput = z.infer<typeof createReportSchema>;
export type AdminReportsQueryInput = z.infer<typeof adminReportsQuerySchema>;
export type ReportStatusUpdateInput = z.infer<typeof reportStatusUpdateSchema>;
export type ModerationActionInput = z.infer<typeof moderationActionSchema>;
export type AuditQueryInput = z.infer<typeof auditQuerySchema>;
