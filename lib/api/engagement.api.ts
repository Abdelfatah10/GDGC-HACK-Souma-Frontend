import type {
  ChatConversation,
  ChatMessage,
  Notification,
  PaginationQuery,
  Review,
} from "@/lib/types";
import { apiRequest, type QueryParams } from "./client";

export const engagementApi = {
  listFavorites: () =>
    apiRequest<Record<string, unknown>[]>("/api/v1/engagement/favorites"),
  addFavorite: (productId: string) =>
    apiRequest<Record<string, unknown>>("/api/v1/engagement/favorites", {
      method: "POST",
      body: { productId },
    }),
  removeFavorite: (productId: string) =>
    apiRequest<Record<string, never>>(
      `/api/v1/engagement/favorites/${productId}`,
      { method: "DELETE" },
    ),
  listFollowedStores: () =>
    apiRequest<Record<string, unknown>[]>("/api/v1/engagement/followed-stores"),
  followStore: (storeId: string) =>
    apiRequest<Record<string, unknown>>("/api/v1/engagement/followed-stores", {
      method: "POST",
      body: { storeId },
    }),
  unfollowStore: (storeId: string) =>
    apiRequest<Record<string, never>>(
      `/api/v1/engagement/followed-stores/${storeId}`,
      { method: "DELETE" },
    ),
  listWatchlists: () =>
    apiRequest<Record<string, unknown>[]>("/api/v1/engagement/watchlists"),
  createWatchlist: (data: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>("/api/v1/engagement/watchlists", {
      method: "POST",
      body: data,
    }),
  deleteWatchlist: (watchlistId: string) =>
    apiRequest<Record<string, never>>(
      `/api/v1/engagement/watchlists/${watchlistId}`,
      { method: "DELETE" },
    ),
  createReview: (data: Record<string, unknown>) =>
    apiRequest<Review>("/api/v1/engagement/reviews", {
      method: "POST",
      body: data,
    }),
  listOwnReviews: () =>
    apiRequest<Review[]>("/api/v1/engagement/me/reviews"),
  listStoreReviews: (storeId: string, query?: QueryParams) =>
    apiRequest<Review[]>(`/api/v1/engagement/stores/${storeId}/reviews`, {
      query,
    }),
  adminListReviews: (query?: QueryParams) =>
    apiRequest<Review[]>("/api/v1/engagement/admin/reviews", { query }),
  adminModerateReview: (reviewId: string, data: Record<string, unknown>) =>
    apiRequest<Review>(
      `/api/v1/engagement/admin/reviews/${reviewId}/moderation`,
      { method: "PATCH", body: data },
    ),
  listNotifications: (query?: QueryParams) =>
    apiRequest<Notification[]>("/api/v1/engagement/notifications", { query }),
  markAllNotificationsRead: () =>
    apiRequest<Record<string, never>>(
      "/api/v1/engagement/notifications/read-all",
      { method: "PATCH" },
    ),
  markNotificationRead: (notificationId: string) =>
    apiRequest<Notification>(
      `/api/v1/engagement/notifications/${notificationId}/read`,
      { method: "PATCH" },
    ),
};

export const chatApi = {
  listConversations: (query?: PaginationQuery) =>
    apiRequest<ChatConversation[]>("/api/v1/chat/conversations", {
      query: query as QueryParams,
    }),
  getConversation: (conversationId: string) =>
    apiRequest<ChatConversation>(
      `/api/v1/chat/conversations/${conversationId}`,
    ),
  createConversation: (data: Record<string, unknown> = {}) =>
    apiRequest<ChatConversation>("/api/v1/chat/conversations", {
      method: "POST",
      body: data,
    }),
  listMessages: (conversationId: string, query?: PaginationQuery) =>
    apiRequest<ChatMessage[]>(
      `/api/v1/chat/conversations/${conversationId}/messages`,
      { query: query as QueryParams },
    ),
  sendMessage: (conversationId: string, data: Record<string, unknown>) =>
    apiRequest<ChatMessage>(
      `/api/v1/chat/conversations/${conversationId}/messages`,
      { method: "POST", body: data },
    ),
};
