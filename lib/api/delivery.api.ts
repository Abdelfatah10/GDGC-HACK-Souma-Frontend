import { apiRequest } from "./client";

export const deliveryApi = {
  listProviders: () =>
    apiRequest<Record<string, unknown>[]>("/api/v1/delivery/providers"),
  createProvider: (data: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>("/api/v1/delivery/providers", {
      method: "POST",
      body: data,
    }),
  updateProvider: (providerId: string, data: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>(
      `/api/v1/delivery/providers/${providerId}`,
      { method: "PATCH", body: data },
    ),
  listAccounts: () =>
    apiRequest<Record<string, unknown>[]>("/api/v1/delivery/accounts"),
  createAccount: (providerId: string, data: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>(
      `/api/v1/delivery/accounts/${providerId}`,
      { method: "POST", body: data },
    ),
  updateAccount: (accountId: string, data: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>(
      `/api/v1/delivery/accounts/${accountId}`,
      { method: "PATCH", body: data },
    ),
  deleteAccount: (accountId: string) =>
    apiRequest<Record<string, never>>(
      `/api/v1/delivery/accounts/${accountId}`,
      { method: "DELETE" },
    ),
  createShipment: (data: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>("/api/v1/delivery/shipments", {
      method: "POST",
      body: data,
    }),
  listOrderShipments: (orderId: string) =>
    apiRequest<Record<string, unknown>[]>(
      `/api/v1/delivery/orders/${orderId}/shipments`,
    ),
  getShipment: (shipmentId: string) =>
    apiRequest<Record<string, unknown>>(
      `/api/v1/delivery/shipments/${shipmentId}`,
    ),
  cancelShipment: (shipmentId: string) =>
    apiRequest<Record<string, unknown>>(
      `/api/v1/delivery/shipments/${shipmentId}/cancel`,
      { method: "POST" },
    ),
  trackShipment: (shipmentId: string) =>
    apiRequest<Record<string, unknown>>(
      `/api/v1/delivery/shipments/${shipmentId}/track`,
    ),
  updateShipmentStatus: (shipmentId: string, data: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>(
      `/api/v1/delivery/shipments/${shipmentId}/status`,
      { method: "PATCH", body: data },
    ),
  getRates: (data: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>("/api/v1/delivery/rates", {
      method: "POST",
      body: data,
    }),
};
