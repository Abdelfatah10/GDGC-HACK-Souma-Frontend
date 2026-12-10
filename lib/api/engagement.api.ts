import type {
  ChatConversation,
  ChatMessage,
  Notification,
  PaginationQuery,
  Review,
} from "@/lib/types";
import { apiRequest, type QueryParams } from "./client";

export const engagementApi = {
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
  listStoreReviews: (storeId: string, query?: QueryParams) =>
    apiRequest<Review[]>(`/api/v1/engagement/stores/${storeId}/reviews`, {
      query,
    }),
};

export const chatApi = {
  listConversations: (query?: PaginationQuery) =>
    apiRequest<ChatConversation[]>("/api/v1/chat/conversations", {
      query: query as QueryParams,
    }),
  createConversation: (data: Record<string, unknown>) =>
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
