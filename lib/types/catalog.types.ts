import type { ProductCondition, ProductStatus } from "./enums";

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  isActive: boolean;
  sortOrder: number;
  parentId: string | null;
  children?: Category[];
  createdAt: string;
  updatedAt: string;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface ProductImage {
  id: string;
  productId: string;
  url: string;
  altText: string | null;
  sortOrder: number;
  isPrimary: boolean;
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  name: string | null;
  basePrice: number;
  attributes: Record<string, unknown> | null;
  isActive: boolean;
}

export interface Product {
  id: string;
  categoryId: string;
  brandId: string | null;
  name: string;
  slug: string;
  description: string | null;
  condition: ProductCondition;
  status: ProductStatus;
  specifications: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
  category?: Category;
  brand?: Brand | null;
  variants?: ProductVariant[];
  images?: ProductImage[];
}
