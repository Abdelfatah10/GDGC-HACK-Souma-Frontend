import type { Cart, Order, Reservation } from "@/lib/types";
import { apiRequest, type QueryParams } from "./client";

export const shoppingApi = {
  getCart: () => apiRequest<Cart>("/api/v1/shopping/cart"),
  addCartItem: (data: Record<string, unknown>) =>
    apiRequest<Cart>("/api/v1/shopping/cart/items", {
      method: "POST",
      body: data,
    }),
  updateCartItem: (itemId: string, data: Record<string, unknown>) =>
    apiRequest<Cart>(`/api/v1/shopping/cart/items/${itemId}`, {
      method: "PATCH",
      body: data,
    }),
  removeCartItem: (itemId: string) =>
    apiRequest<Record<string, never>>(`/api/v1/shopping/cart/items/${itemId}`, {
      method: "DELETE",
    }),
  checkout: (data: Record<string, unknown>) =>
    apiRequest<Order>("/api/v1/shopping/checkout", {
      method: "POST",
      body: data,
    }),
  listOrders: (query?: QueryParams) =>
    apiRequest<Order[]>("/api/v1/shopping/orders", { query }),
  getOrder: (orderId: string) =>
    apiRequest<Order>(`/api/v1/shopping/orders/${orderId}`),
  updateOrderStatus: (orderId: string, data: Record<string, unknown>) =>
    apiRequest<Order>(`/api/v1/shopping/orders/${orderId}/status`, {
      method: "PATCH",
      body: data,
    }),
  listStoreOrders: (storeId: string, query?: QueryParams) =>
    apiRequest<Order[]>(`/api/v1/shopping/merchant/stores/${storeId}/orders`, {
      query,
    }),
  createReservation: (data: Record<string, unknown>) =>
    apiRequest<Reservation>("/api/v1/shopping/reservations", {
      method: "POST",
      body: data,
    }),
  listReservations: (query?: QueryParams) =>
    apiRequest<Reservation[]>("/api/v1/shopping/reservations", { query }),
  listStoreReservations: (storeId: string, query?: QueryParams) =>
    apiRequest<Reservation[]>(
      `/api/v1/shopping/merchant/stores/${storeId}/reservations`,
      { query },
    ),
  getReservation: (reservationId: string) =>
    apiRequest<Reservation>(`/api/v1/shopping/reservations/${reservationId}`),
  updateReservationStatus: (
    reservationId: string,
    data: Record<string, unknown>,
  ) =>
    apiRequest<Reservation>(
      `/api/v1/shopping/reservations/${reservationId}/status`,
      { method: "PATCH", body: data },
    ),
};
