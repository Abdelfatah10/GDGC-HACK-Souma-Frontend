import type { AuthProvider, UserRole, UserStatus } from "./enums";

export interface Wilaya {
  id: number;
  name: string;
  nameAr: string;
  nameFr: string;
}

export interface Commune {
  id: number;
  name: string;
  nameAr: string;
  nameFr: string;
  wilayaId: number;
  wilaya?: Wilaya;
}

export interface User {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  avatar: string | null;
  authProvider: AuthProvider;
  role: UserRole;
  status: UserStatus;
  emailVerifiedAt: string | null;
  phoneVerifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Address {
  id: string;
  userId: string;
  label: string | null;
  fullName: string;
  phone: string;
  communeId: number;
  street: string | null;
  postalCode: string | null;
  latitude: number | null;
  longitude: number | null;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
  commune?: Commune;
}

export interface NotificationPreference {
  id: string;
  userId: string;
  pushEnabled: boolean;
  emailEnabled: boolean;
  dealsEnabled: boolean;
  priceDropsEnabled: boolean;
  orderUpdatesEnabled: boolean;
  aiRecommendationsEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}
