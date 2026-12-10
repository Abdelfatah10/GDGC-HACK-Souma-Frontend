import type {
  Banner,
  Brand,
  Campaign,
  Category,
  Coupon,
  Deal,
  Product,
} from "@/lib/types";
import { apiRequest, type QueryParams } from "./client";

export const catalogApi = {
  listCategories: () => apiRequest<Category[]>("/api/v1/catalog/categories"),
  listCategoryTree: () =>
    apiRequest<Category[]>("/api/v1/catalog/categories/tree"),
  getCategory: (id: string) =>
    apiRequest<Category>(`/api/v1/catalog/categories/${id}`),
  createCategory: (data: Record<string, unknown>) =>
    apiRequest<Category>("/api/v1/catalog/categories", {
      method: "POST",
      body: data,
    }),
  updateCategory: (id: string, data: Record<string, unknown>) =>
    apiRequest<Category>(`/api/v1/catalog/categories/${id}`, {
      method: "PATCH",
      body: data,
    }),
  deleteCategory: (id: string) =>
    apiRequest<Record<string, never>>(`/api/v1/catalog/categories/${id}`, {
      method: "DELETE",
    }),
  listBrands: () => apiRequest<Brand[]>("/api/v1/catalog/brands"),
  getBrand: (id: string) => apiRequest<Brand>(`/api/v1/catalog/brands/${id}`),
  createBrand: (data: Record<string, unknown>) =>
    apiRequest<Brand>("/api/v1/catalog/brands", {
      method: "POST",
      body: data,
    }),
  updateBrand: (id: string, data: Record<string, unknown>) =>
    apiRequest<Brand>(`/api/v1/catalog/brands/${id}`, {
      method: "PATCH",
      body: data,
    }),
  deleteBrand: (id: string) =>
    apiRequest<Record<string, never>>(`/api/v1/catalog/brands/${id}`, {
      method: "DELETE",
    }),
  listProducts: (query?: QueryParams) =>
    apiRequest<Product[]>("/api/v1/catalog/products", { query }),
  getProduct: (id: string) =>
    apiRequest<Product>(`/api/v1/catalog/products/${id}`),
  adminListProducts: (query?: QueryParams) =>
    apiRequest<Product[]>("/api/v1/catalog/admin/products", { query }),
  adminGetProduct: (id: string) =>
    apiRequest<Product>(`/api/v1/catalog/admin/products/${id}`),
  createProduct: (data: Record<string, unknown>) =>
    apiRequest<Product>("/api/v1/catalog/products", {
      method: "POST",
      body: data,
    }),
  updateProduct: (id: string, data: Record<string, unknown>) =>
    apiRequest<Product>(`/api/v1/catalog/products/${id}`, {
      method: "PATCH",
      body: data,
    }),
  updateProductStatus: (id: string, data: Record<string, unknown>) =>
    apiRequest<Product>(`/api/v1/catalog/products/${id}/status`, {
      method: "PATCH",
      body: data,
    }),
  deleteProduct: (id: string) =>
    apiRequest<Record<string, never>>(`/api/v1/catalog/products/${id}`, {
      method: "DELETE",
    }),
};

export const dealsApi = {
  listDeals: (query?: QueryParams) =>
    apiRequest<{ deals: Deal[] }>("/api/v1/deals", { query }),
  listManagedDeals: (query?: QueryParams) =>
    apiRequest<{ deals: Deal[] }>("/api/v1/deals/manage", { query }),
  getDeal: (dealId: string) =>
    apiRequest<{ deal: Deal }>(`/api/v1/deals/${dealId}`),
  getManagedDeal: (dealId: string) =>
    apiRequest<{ deal: Deal }>(`/api/v1/deals/${dealId}/manage`),
  createDeal: (data: Record<string, unknown>) =>
    apiRequest<{ deal: Deal }>("/api/v1/deals", {
      method: "POST",
      body: data,
    }),
  updateDeal: (dealId: string, data: Record<string, unknown>) =>
    apiRequest<{ deal: Deal }>(`/api/v1/deals/${dealId}`, {
      method: "PATCH",
      body: data,
    }),
  submitDeal: (dealId: string, data: Record<string, unknown> = {}) =>
    apiRequest<{ deal: Deal }>(`/api/v1/deals/${dealId}/submit`, {
      method: "POST",
      body: data,
    }),
  changeDealStatus: (dealId: string, data: Record<string, unknown>) =>
    apiRequest<{ deal: Deal }>(`/api/v1/deals/${dealId}/status`, {
      method: "PATCH",
      body: data,
    }),
  moderateDeal: (dealId: string, data: Record<string, unknown>) =>
    apiRequest<{ deal: Deal }>(`/api/v1/deals/admin/${dealId}/moderate`, {
      method: "POST",
      body: data,
    }),
  listCampaigns: (query?: QueryParams) =>
    apiRequest<Campaign[]>("/api/v1/deals/campaigns", { query }),
  listManagedCampaigns: (query?: QueryParams) =>
    apiRequest<Campaign[]>("/api/v1/deals/campaigns/manage", { query }),
  createCampaign: (data: Record<string, unknown>) =>
    apiRequest<Campaign>("/api/v1/deals/campaigns", {
      method: "POST",
      body: data,
    }),
  listCoupons: (query?: QueryParams) =>
    apiRequest<Coupon[]>("/api/v1/deals/coupons", { query }),
  validateCoupon: (data: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>("/api/v1/deals/coupons/validate", {
      method: "POST",
      body: data,
    }),
  createCoupon: (data: Record<string, unknown>) =>
    apiRequest<Coupon>("/api/v1/deals/coupons", { method: "POST", body: data }),
  listBanners: (query?: QueryParams) =>
    apiRequest<Banner[]>("/api/v1/deals/banners", { query }),
  listManagedBanners: (query?: QueryParams) =>
    apiRequest<Banner[]>("/api/v1/deals/banners/manage", { query }),
};
