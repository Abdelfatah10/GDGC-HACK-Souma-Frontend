import { apiRequest } from "./client";

export const financeApi = {
  listPayments: (orderId: string) =>
    apiRequest<Record<string, unknown>[]>(
      `/api/v1/finance/orders/${orderId}/payments`,
    ),
  createPayment: (orderId: string) =>
    apiRequest<Record<string, unknown>>(
      `/api/v1/finance/orders/${orderId}/payments`,
      { method: "POST" },
    ),
  confirmCashPayment: (paymentId: string) =>
    apiRequest<Record<string, unknown>>(
      `/api/v1/finance/payments/${paymentId}/confirm`,
      { method: "POST" },
    ),
  listRefunds: (orderId: string) =>
    apiRequest<Record<string, unknown>[]>(
      `/api/v1/finance/orders/${orderId}/refunds`,
    ),
  requestRefund: (orderId: string, data: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>(
      `/api/v1/finance/orders/${orderId}/refunds`,
      { method: "POST", body: data },
    ),
  decideRefund: (refundId: string, data: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>(`/api/v1/finance/refunds/${refundId}`, {
      method: "PATCH",
      body: data,
    }),
  getOwnFinancials: () =>
    apiRequest<Record<string, unknown>>("/api/v1/finance/merchant/financials"),
  getMerchantFinancials: (merchantId: string) =>
    apiRequest<Record<string, unknown>>(
      `/api/v1/finance/admin/merchants/${merchantId}/financials`,
    ),
  listOwnPayouts: () =>
    apiRequest<Record<string, unknown>[]>("/api/v1/finance/merchant/payouts"),
  createPayout: () =>
    apiRequest<Record<string, unknown>>("/api/v1/finance/merchant/payouts", {
      method: "POST",
    }),
  transitionPayout: (payoutId: string, data: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>(
      `/api/v1/finance/admin/payouts/${payoutId}`,
      { method: "PATCH", body: data },
    ),
};
