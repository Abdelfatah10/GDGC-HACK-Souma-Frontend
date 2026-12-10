import type { User } from "@/lib/types";
import type {
  ActionTokenInput,
  EmailInput,
  GoogleLoginInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
} from "@/lib/validators";
import { apiRequest } from "./client";

export const healthApi = {
  check: () =>
    apiRequest<{ status: string; timestamp: string }>("/api/v1/health", {
      skipRefresh: true,
    }),
};

export const authApi = {
  register: (data: RegisterInput) =>
    apiRequest<{ user: User }>("/api/v1/auth/register", {
      method: "POST",
      body: data,
      skipRefresh: true,
    }),
  login: (data: LoginInput) =>
    apiRequest<{ user: User }>("/api/v1/auth/login", {
      method: "POST",
      body: data,
      skipRefresh: true,
    }),
  loginWithGoogle: (data: GoogleLoginInput) =>
    apiRequest<{ user: User }>("/api/v1/auth/google", {
      method: "POST",
      body: data,
      skipRefresh: true,
    }),
  verifyEmail: (data: ActionTokenInput) =>
    apiRequest<{ user: User }>("/api/v1/auth/verify-email", {
      method: "POST",
      body: data,
      skipRefresh: true,
    }),
  resendVerification: (data: EmailInput) =>
    apiRequest<Record<string, never>>("/api/v1/auth/resend-verification", {
      method: "POST",
      body: data,
      skipRefresh: true,
    }),
  forgotPassword: (data: EmailInput) =>
    apiRequest<Record<string, never>>("/api/v1/auth/forgot-password", {
      method: "POST",
      body: data,
      skipRefresh: true,
    }),
  resetPassword: (data: ResetPasswordInput) =>
    apiRequest<Record<string, never>>("/api/v1/auth/reset-password", {
      method: "POST",
      body: data,
      skipRefresh: true,
    }),
  refresh: () =>
    apiRequest<{ user: User }>("/api/v1/auth/refresh", {
      method: "POST",
      skipRefresh: true,
    }),
  logout: () =>
    apiRequest<Record<string, never>>("/api/v1/auth/logout", {
      method: "POST",
      skipRefresh: true,
    }),
};
