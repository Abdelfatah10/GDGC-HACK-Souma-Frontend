import { z } from "zod";
import {
  emailValueSchema,
  passwordSchema,
  phoneValueSchema,
} from "./common.validator";

export const registerSchema = z
  .strictObject({
    fullName: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters.")
      .max(120, "Full name must be at most 120 characters."),
    email: emailValueSchema.optional(),
    phone: phoneValueSchema.optional(),
    password: passwordSchema,
    role: z.enum(["USER", "MERCHANT"]).default("USER"),
    merchantProfile: z
      .strictObject({
        businessName: z
          .string()
          .trim()
          .min(2, "Business name must be at least 2 characters.")
          .max(160, "Business name must be at most 160 characters."),
        businessType: z.string().trim().min(2).max(80).optional(),
        description: z.string().trim().min(1).max(2000).optional(),
      })
      .optional(),
  })
  .refine((value) => Boolean(value.email || value.phone), {
    message: "Provide an email address or phone number.",
    path: ["email"],
  })
  .superRefine((value, context) => {
    if (value.role === "MERCHANT" && !value.merchantProfile) {
      context.addIssue({
        code: "custom",
        message: "Merchant accounts require a business profile.",
        path: ["merchantProfile"],
      });
    }
    if (value.role === "USER" && value.merchantProfile) {
      context.addIssue({
        code: "custom",
        message: "User accounts cannot include a business profile.",
        path: ["merchantProfile"],
      });
    }
  });

export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(3, "Enter your email or phone.")
    .max(254),
  password: z.string().min(1, "Password is required.").max(72),
});

export const googleLoginSchema = z.object({
  credential: z.string().min(1, "Google credential is required.").max(8192),
});

export const actionTokenSchema = z.object({
  token: z.string().min(20, "Invalid verification token.").max(256),
});

export const emailSchema = z.object({
  email: emailValueSchema,
});

export const resetPasswordSchema = z.object({
  token: z.string().min(20, "Invalid reset token.").max(256),
  password: passwordSchema,
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type GoogleLoginInput = z.infer<typeof googleLoginSchema>;
export type ActionTokenInput = z.infer<typeof actionTokenSchema>;
export type EmailInput = z.infer<typeof emailSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
