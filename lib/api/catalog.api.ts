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
  listBrands: () => apiRequest<Brand[]>("/api/v1/catalog/brands"),
  getBrand: (id: string) => apiRequest<Brand>(`/api/v1/catalog/brands/${id}`),
  listProducts: (query?: QueryParams) =>
    apiRequest<Product[]>("/api/v1/catalog/products", { query }),
  getProduct: (id: string) =>
    apiRequest<Product>(`/api/v1/catalog/products/${id}`),
  adminListProducts: (query?: QueryParams) =>
    apiRequest<Product[]>("/api/v1/catalog/admin/products", { query }),
};

export const dealsApi = {
  listDeals: (query?: QueryParams) =>
    apiRequest<Deal[]>("/api/v1/deals", { query }),
  listManagedDeals: (query?: QueryParams) =>
    apiRequest<Deal[]>("/api/v1/deals/manage", { query }),
  getDeal: (dealId: string) => apiRequest<Deal>(`/api/v1/deals/${dealId}`),
  listCampaigns: (query?: QueryParams) =>
    apiRequest<Campaign[]>("/api/v1/deals/campaigns", { query }),
  listCoupons: (query?: QueryParams) =>
    apiRequest<Coupon[]>("/api/v1/deals/coupons", { query }),
  listBanners: (query?: QueryParams) =>
    apiRequest<Banner[]>("/api/v1/deals/banners", { query }),
};
