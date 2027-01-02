import { z } from "zod";

const uuidParam = z.object({
  id: z.string().uuid("Invalid ID format"),
});

export const idParamSchema = z.object({
  params: uuidParam,
});

// --- Categories ---

export const createCategorySchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .min(2, "Category name must be at least 2 characters")
      .max(80, "Category name must be at most 80 characters"),
    description: z.string().trim().max(300).optional(),
  }),
});

export const updateCategorySchema = z.object({
  params: uuidParam,
  body: z
    .object({
      name: z
        .string()
        .trim()
        .min(2, "Category name must be at least 2 characters")
        .max(80, "Category name must be at most 80 characters")
        .optional(),
      description: z.string().trim().max(300).nullable().optional(),
    })
    .refine(
      (data) => data.name !== undefined || data.description !== undefined,
      "At least one field must be provided to update"
    ),
});

// --- Products ---

export const listProductsSchema = z.object({
  query: z.object({
    search: z.string().trim().max(100).optional(),
    categoryId: z.string().uuid("Invalid category ID").optional(),
    stockStatus: z
      .enum(["ALL", "IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK"])
      .default("ALL"),
    status: z.enum(["ACTIVE", "ARCHIVED"]).default("ACTIVE"),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
  }),
});

export const createProductSchema = z.object({
  body: z.object({
    categoryId: z.string().uuid("Valid category is required"),
    name: z
      .string()
      .trim()
      .min(2, "Product name must be at least 2 characters")
      .max(150),
    brand: z.string().trim().max(100).optional(),
    sku: z
      .string()
      .trim()
      .max(60, "SKU must be at most 60 characters")
      .refine(
        (val) => val === "" || val.length >= 2,
        "SKU must be at least 2 characters if provided"
      )
      .transform((val) => (val === "" ? undefined : val.toUpperCase()))
      .optional(),
    description: z.string().trim().max(500).optional(),
    purchasePrice: z.coerce
      .number()
      .min(0, "Purchase price cannot be negative"),
    sellingPrice: z.coerce
      .number()
      .min(0, "Selling price cannot be negative"),
    quantity: z.coerce
      .number()
      .min(0, "Initial quantity cannot be negative")
      .default(0),
    unit: z.string().trim().min(1, "Unit is required").max(30).default("pcs"),
    lowStockThreshold: z.coerce
      .number()
      .min(0, "Low-stock threshold cannot be negative")
      .default(10),
    imageUrl: z.string().trim().url("Invalid image URL").optional(),
  }),
});

export const updateProductSchema = z.object({
  params: uuidParam,
  body: z
    .object({
      categoryId: z.string().uuid("Valid category is required").optional(),
      name: z.string().trim().min(2).max(150).optional(),
      brand: z.string().trim().max(100).nullable().optional(),
      sku: z
        .string()
        .trim()
        .min(2, "SKU must be at least 2 characters")
        .max(60)
        .transform((val) => val.toUpperCase())
        .optional(),
      description: z.string().trim().max(500).nullable().optional(),
      purchasePrice: z.coerce.number().min(0).optional(),
      sellingPrice: z.coerce.number().min(0).optional(),
      unit: z.string().trim().min(1).max(30).optional(),
      lowStockThreshold: z.coerce.number().min(0).optional(),
      imageUrl: z.string().trim().url().nullable().optional(),
      status: z.enum(["ACTIVE", "ARCHIVED"]).optional(),
    })
    .refine(
      (data) => Object.keys(data).length > 0,
      "At least one field must be provided to update"
    ),
});

export const restockProductSchema = z.object({
  params: uuidParam,
  body: z.object({
    quantity: z.coerce
      .number()
      .positive("Restock quantity must be greater than 0"),
    purchasePrice: z.coerce
      .number()
      .min(0, "Purchase price cannot be negative")
      .optional(),
    reason: z.string().trim().max(300).optional(),
  }),
});

export const adjustStockSchema = z.object({
  params: uuidParam,
  body: z.object({
    movementType: z.enum([
      "ADJUSTMENT_IN",
      "ADJUSTMENT_OUT",
      "DAMAGED",
      "EXPIRED",
    ]),
    quantity: z.coerce
      .number()
      .positive("Adjustment quantity must be greater than 0"),
    reason: z
      .string()
      .trim()
      .min(3, "Please provide a reason for the stock adjustment")
      .max(300),
  }),
});

export const listMovementsSchema = z.object({
  params: uuidParam,
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  }),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>["body"];
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>["body"];
export type ListProductsQuery = z.infer<typeof listProductsSchema>["query"];
export type CreateProductInput = z.infer<typeof createProductSchema>["body"];
export type UpdateProductInput = z.infer<typeof updateProductSchema>["body"];
export type RestockProductInput = z.infer<typeof restockProductSchema>["body"];
export type AdjustStockInput = z.infer<typeof adjustStockSchema>["body"];
export type ListMovementsQuery = z.infer<typeof listMovementsSchema>["query"];
