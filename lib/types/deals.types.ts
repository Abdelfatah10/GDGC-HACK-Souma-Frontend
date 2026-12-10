import type { CampaignStatus, DealStatus, DealType } from "./enums";
import type { Store } from "./merchant.types";

export interface Deal {
  id: string;
  storeId: string;
  campaignId: string | null;
  title: string;
  slug: string;
  description: string | null;
  type: DealType;
  status: DealStatus;
  discountPercent: number | null;
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
  store?: Store;
}

export interface Campaign {
  id: string;
  storeId: string;
  title: string;
  description: string | null;
  status: CampaignStatus;
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface Coupon {
  id: string;
  storeId: string | null;
  code: string;
  description: string | null;
  discountPercent: number | null;
  discountAmount: number | null;
  minOrderAmount: number | null;
  maxUses: number | null;
  usedCount: number;
  expiresAt: string | null;
  isActive: boolean;
}

export interface Banner {
  id: string;
  storeId: string | null;
  title: string;
  imageUrl: string;
  linkUrl: string | null;
  sortOrder: number;
  isActive: boolean;
}
