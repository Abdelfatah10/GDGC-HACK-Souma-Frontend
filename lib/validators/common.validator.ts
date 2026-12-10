import { z } from "zod";

const utf8ByteLength = (value: string): number =>
  new TextEncoder().encode(value).length;

export const passwordSchema = z
  .string()
  .min(10, "Password must be at least 10 characters.")
  .max(72, "Password must be at most 72 characters.")
  .refine(
    (value) => utf8ByteLength(value) <= 72,
    "Password must be at most 72 bytes.",
  );

export const emailValueSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Enter a valid email address."));

export const phoneValueSchema = z
  .string()
  .trim()
  .regex(
    /^\+[1-9]\d{7,14}$/,
    "Enter a valid E.164 phone number (e.g. +213...).",
  );

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().positive().max(100000).default(1),
  limit: z.coerce.number().int().positive().max(100).default(25),
});
