import type { Cart, Order, Reservation } from "@/lib/types";
import { apiRequest, type QueryParams } from "./client";

export const shoppingApi = {
  getCart: () => apiRequest<Cart>("/api/v1/shopping/cart"),
  addCartItem: (data: Record<string, unknown>) =>
    apiRequest<Cart>("/api/v1/shopping/cart/items", {
      method: "POST",
      body: data,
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
  listReservations: (query?: QueryParams) =>
    apiRequest<Reservation[]>("/api/v1/shopping/reservations", { query }),
};
