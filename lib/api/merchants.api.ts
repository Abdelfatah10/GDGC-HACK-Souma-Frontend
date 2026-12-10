import type {
  Merchant,
  MerchantDocument,
  Store,
  StoreBranch,
  StoreEmployee,
} from "@/lib/types";
import { apiRequest } from "./client";

export const merchantsApi = {
  register: (data: Record<string, unknown>) =>
    apiRequest<Merchant>("/api/v1/merchants/register", {
      method: "POST",
      body: data,
    }),
  getMe: () => apiRequest<Merchant>("/api/v1/merchants/me"),
  updateMe: (data: Record<string, unknown>) =>
    apiRequest<Merchant>("/api/v1/merchants/me", {
      method: "PATCH",
      body: data,
    }),
  listDocuments: () =>
    apiRequest<MerchantDocument[]>("/api/v1/merchants/me/documents"),
  uploadDocument: (formData: FormData) =>
    apiRequest<MerchantDocument>("/api/v1/merchants/me/documents", {
      method: "POST",
      body: formData,
    }),
  deleteDocument: (documentId: string) =>
    apiRequest<Record<string, never>>(
      `/api/v1/merchants/me/documents/${documentId}`,
      { method: "DELETE" },
    ),
  listStores: () => apiRequest<Store[]>("/api/v1/merchants/me/stores"),
  createStore: (data: Record<string, unknown>) =>
    apiRequest<Store>("/api/v1/merchants/me/stores", {
      method: "POST",
      body: data,
    }),
  getStore: (storeId: string) =>
    apiRequest<Store>(`/api/v1/merchants/me/stores/${storeId}`),
  updateStore: (storeId: string, data: Record<string, unknown>) =>
    apiRequest<Store>(`/api/v1/merchants/me/stores/${storeId}`, {
      method: "PATCH",
      body: data,
    }),
  deleteStore: (storeId: string) =>
    apiRequest<Record<string, never>>(
      `/api/v1/merchants/me/stores/${storeId}`,
      { method: "DELETE" },
    ),
  listBranches: (storeId: string) =>
    apiRequest<StoreBranch[]>(
      `/api/v1/merchants/me/stores/${storeId}/branches`,
    ),
  createBranch: (storeId: string, data: Record<string, unknown>) =>
    apiRequest<StoreBranch>(
      `/api/v1/merchants/me/stores/${storeId}/branches`,
      { method: "POST", body: data },
    ),
  updateBranch: (
    storeId: string,
    branchId: string,
    data: Record<string, unknown>,
  ) =>
    apiRequest<StoreBranch>(
      `/api/v1/merchants/me/stores/${storeId}/branches/${branchId}`,
      { method: "PATCH", body: data },
    ),
  deleteBranch: (storeId: string, branchId: string) =>
    apiRequest<Record<string, never>>(
      `/api/v1/merchants/me/stores/${storeId}/branches/${branchId}`,
      { method: "DELETE" },
    ),
  listEmployees: (storeId: string) =>
    apiRequest<StoreEmployee[]>(
      `/api/v1/merchants/me/stores/${storeId}/employees`,
    ),
  adminListMerchants: () =>
    apiRequest<Merchant[]>("/api/v1/merchants/admin/merchants"),
  adminListPending: () =>
    apiRequest<Merchant[]>("/api/v1/merchants/admin/merchants/pending"),
  adminApprove: (merchantId: string) =>
    apiRequest<Merchant>(
      `/api/v1/merchants/admin/merchants/${merchantId}/approve`,
      { method: "PATCH" },
    ),
  adminReject: (merchantId: string) =>
    apiRequest<Merchant>(
      `/api/v1/merchants/admin/merchants/${merchantId}/reject`,
      { method: "PATCH" },
    ),
};
