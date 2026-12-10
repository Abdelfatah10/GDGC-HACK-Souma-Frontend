import type {
  Address,
  Commune,
  NotificationPreference,
  User,
  Wilaya,
} from "@/lib/types";
import type {
  CreateAddressInput,
  NotificationPreferencesInput,
  ProfileUpdateInput,
  UpdateAddressInput,
} from "@/lib/validators";
import { apiRequest } from "./client";

export const usersApi = {
  getMe: () => apiRequest<{ user: User }>("/api/v1/users/me"),
  updateMe: (data: ProfileUpdateInput) =>
    apiRequest<{ user: User }>("/api/v1/users/me", {
      method: "PATCH",
      body: data,
    }),
  deactivateMe: () =>
    apiRequest<Record<string, never>>("/api/v1/users/me", {
      method: "DELETE",
    }),
  listAddresses: () => apiRequest<Address[]>("/api/v1/users/me/addresses"),
  createAddress: (data: CreateAddressInput) =>
    apiRequest<Address>("/api/v1/users/me/addresses", {
      method: "POST",
      body: data,
    }),
  updateAddress: (addressId: string, data: UpdateAddressInput) =>
    apiRequest<Address>(`/api/v1/users/me/addresses/${addressId}`, {
      method: "PATCH",
      body: data,
    }),
  deleteAddress: (addressId: string) =>
    apiRequest<Record<string, never>>(
      `/api/v1/users/me/addresses/${addressId}`,
      { method: "DELETE" },
    ),
  getNotificationPreferences: () =>
    apiRequest<NotificationPreference>(
      "/api/v1/users/me/notification-preferences",
    ),
  updateNotificationPreferences: (data: NotificationPreferencesInput) =>
    apiRequest<NotificationPreference>(
      "/api/v1/users/me/notification-preferences",
      { method: "PATCH", body: data },
    ),
};

export const locationsApi = {
  listWilayas: () => apiRequest<Wilaya[]>("/api/v1/locations/wilayas"),
  listCommunes: (wilayaId: number) =>
    apiRequest<Commune[]>(`/api/v1/locations/wilayas/${wilayaId}/communes`),
};
