import { apiRequest } from "./client";

export const billingApi = {
  listPlans: () =>
    apiRequest<Record<string, unknown>[]>("/api/v1/billing/plans"),
  listOwnSubscriptions: () =>
    apiRequest<Record<string, unknown>[]>("/api/v1/billing/subscriptions/me"),
  createSubscription: (data: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>("/api/v1/billing/subscriptions", {
      method: "POST",
      body: data,
    }),
  renewSubscription: () =>
    apiRequest<Record<string, unknown>>(
      "/api/v1/billing/subscriptions/me/renew",
      { method: "POST", body: {} },
    ),
  cancelSubscription: (subscriptionId: string) =>
    apiRequest<Record<string, unknown>>(
      `/api/v1/billing/subscriptions/${subscriptionId}/cancel`,
      { method: "POST", body: {} },
    ),
  listOwnInvoices: () =>
    apiRequest<Record<string, unknown>[]>("/api/v1/billing/invoices/me"),
  getInvoice: (invoiceId: string) =>
    apiRequest<Record<string, unknown>>(
      `/api/v1/billing/invoices/${invoiceId}`,
    ),
  createInvoice: (subscriptionId: string) =>
    apiRequest<Record<string, unknown>>(
      `/api/v1/billing/subscriptions/${subscriptionId}/invoices`,
      { method: "POST", body: {} },
    ),
  createBillingPayment: (invoiceId: string, data: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>(
      `/api/v1/billing/invoices/${invoiceId}/payments`,
      { method: "POST", body: data },
    ),
  createAiUsage: (data: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>("/api/v1/billing/ai-usage", {
      method: "POST",
      body: data,
    }),
  adminListPlans: () =>
    apiRequest<Record<string, unknown>[]>("/api/v1/billing/admin/plans"),
  adminCreatePlan: (data: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>("/api/v1/billing/admin/plans", {
      method: "POST",
      body: data,
    }),
  adminUpdatePlan: (planId: string, data: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>(
      `/api/v1/billing/admin/plans/${planId}`,
      { method: "PATCH", body: data },
    ),
};
