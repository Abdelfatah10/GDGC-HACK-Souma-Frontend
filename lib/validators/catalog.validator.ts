import { z } from "zod";

const optionalSlug = z
  .string()
  .trim()
  .toLowerCase()
  .min(1)
  .max(160)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug must contain lowercase letters, numbers, and single hyphens.",
  )
  .optional();

export const createProductSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Product name is required.")
    .max(200, "Product name must be at most 200 characters."),
  slug: optionalSlug,
  description: z.string().trim().max(5000).nullable().optional(),
  categoryId: z.string().uuid("Select a valid category."),
  brandId: z.string().uuid().nullable().optional(),
  condition: z.enum(["NEW", "USED", "REFURBISHED"]).optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "ARCHIVED"]).optional(),
});

export const updateProductSchema = z
  .object({
    name: z.string().trim().min(1).max(200).optional(),
    slug: optionalSlug,
    description: z.string().trim().max(5000).nullable().optional(),
    categoryId: z.string().uuid().optional(),
    brandId: z.string().uuid().nullable().optional(),
    condition: z.enum(["NEW", "USED", "REFURBISHED"]).optional(),
    status: z.enum(["ACTIVE", "INACTIVE", "ARCHIVED"]).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "Provide at least one product field to update.",
  });

export const productStatusSchema = z.object({
  status: z.enum(["ACTIVE", "INACTIVE", "ARCHIVED"]),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ProductStatusInput = z.infer<typeof productStatusSchema>;
