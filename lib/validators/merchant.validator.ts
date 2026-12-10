import { z } from "zod";

const nullableOptional = <T extends z.ZodTypeAny>(schema: T) =>
  schema.nullable().optional();

export const storeCreateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Store name must be at least 2 characters.")
    .max(160),
  description: nullableOptional(z.string().trim().min(1).max(2000)),
  phone: nullableOptional(z.string().trim().min(7).max(24)),
  email: nullableOptional(z.string().trim().email("Enter a valid email.")),
  communeId: z.coerce.number().int().positive("Select a valid commune."),
  address: nullableOptional(z.string().trim().min(1).max(240)),
});

export const storeUpdateSchema = z
  .object({
    name: z.string().trim().min(2).max(160).optional(),
    description: nullableOptional(z.string().trim().min(1).max(2000)),
    phone: nullableOptional(z.string().trim().min(7).max(24)),
    email: nullableOptional(z.string().trim().email("Enter a valid email.")),
    communeId: z.coerce.number().int().positive().optional(),
    address: nullableOptional(z.string().trim().min(1).max(240)),
    status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "Provide at least one store field to update.",
  });

export const branchCreateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Branch name must be at least 2 characters.")
    .max(160),
  phone: nullableOptional(z.string().trim().min(7).max(24)),
  communeId: z.coerce.number().int().positive("Select a valid commune."),
  address: nullableOptional(z.string().trim().min(1).max(240)),
  isMain: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

export type StoreCreateInput = z.infer<typeof storeCreateSchema>;
export type StoreUpdateInput = z.infer<typeof storeUpdateSchema>;
export type BranchCreateInput = z.infer<typeof branchCreateSchema>;
