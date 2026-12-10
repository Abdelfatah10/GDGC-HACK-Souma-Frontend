import type { DocumentType, MerchantVerificationStatus, StoreStatus } from "./enums";
import type { Commune, User } from "./auth.types";

export interface Merchant {
  id: string;
  userId: string;
  businessName: string;
  businessType: string | null;
  description: string | null;
  logo: string | null;
  verificationStatus: MerchantVerificationStatus;
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
  user?: User;
}

export interface MerchantDocument {
  id: string;
  merchantId: string;
  type: DocumentType;
  fileUrl: string;
  status: MerchantVerificationStatus;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Store {
  id: string;
  merchantId: string;
  name: string;
  slug: string;
  description: string | null;
  logo: string | null;
  coverImage: string | null;
  phone: string | null;
  email: string | null;
  communeId: number;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  status: StoreStatus;
  openingHours: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
  commune?: Commune;
}

export interface StoreBranch {
  id: string;
  storeId: string;
  name: string;
  phone: string | null;
  communeId: number;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  isMain: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StoreEmployee {
  id: string;
  storeId: string;
  userId: string;
  role: string;
  permissions: Record<string, unknown> | null;
  createdAt: string;
  user?: User;
}
