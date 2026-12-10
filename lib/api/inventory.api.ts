import { apiRequest, type QueryParams } from "./client";

export const inventoryApi = {
  create: (data: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>("/api/v1/inventory", {
      method: "POST",
      body: data,
    }),
  list: (query?: QueryParams) =>
    apiRequest<Record<string, unknown>[]>("/api/v1/inventory", { query }),
  listByBranch: (branchId: string, query?: QueryParams) =>
    apiRequest<Record<string, unknown>[]>(
      `/api/v1/inventory/branch/${branchId}`,
      { query },
    ),
  get: (inventoryId: string) =>
    apiRequest<Record<string, unknown>>(`/api/v1/inventory/${inventoryId}`),
  update: (inventoryId: string, data: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>(`/api/v1/inventory/${inventoryId}`, {
      method: "PATCH",
      body: data,
    }),
  adjust: (inventoryId: string, data: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>(
      `/api/v1/inventory/${inventoryId}/adjust`,
      { method: "POST", body: data },
    ),
  transfer: (data: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>("/api/v1/inventory/transfers", {
      method: "POST",
      body: data,
    }),
  listMovements: (query?: QueryParams) =>
    apiRequest<Record<string, unknown>[]>("/api/v1/inventory/movements", {
      query,
    }),
  listItemMovements: (inventoryId: string, query?: QueryParams) =>
    apiRequest<Record<string, unknown>[]>(
      `/api/v1/inventory/${inventoryId}/movements`,
      { query },
    ),
};
