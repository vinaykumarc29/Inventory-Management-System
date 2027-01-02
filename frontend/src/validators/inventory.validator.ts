import { z } from 'zod';

const parseRequiredNumber = (val: unknown) => {
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (trimmed === '') return undefined;
    return Number(trimmed);
  }
  return val;
};

const requiredNonNegativeNumber = (
  requiredMessage: string,
  minMessage: string
) =>
  z.preprocess(
    parseRequiredNumber,
    z
      .number({ error: requiredMessage })
      .refine((n) => Number.isFinite(n), requiredMessage)
      .min(0, minMessage)
  );

const requiredPositiveNumber = (
  requiredMessage: string,
  positiveMessage: string
) =>
  z.preprocess(
    parseRequiredNumber,
    z
      .number({ error: requiredMessage })
      .refine((n) => Number.isFinite(n), requiredMessage)
      .positive(positiveMessage)
  );

export const categoryFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Category name must be at least 2 characters')
    .max(80, 'Category name is too long'),
  description: z.string().trim().max(300, 'Description is too long').optional(),
});

export const productFormSchema = z.object({
  categoryId: z.string().uuid('Please select a category'),
  name: z
    .string()
    .trim()
    .min(2, 'Product name must be at least 2 characters')
    .max(150),
  brand: z.string().trim().max(100).optional(),
  sku: z
    .string()
    .trim()
    .max(60, 'SKU must be at most 60 characters')
    .refine(
      (val) => val === '' || val.length >= 2,
      'SKU must be at least 2 characters if provided'
    )
    .transform((val) => (val === '' ? undefined : val.toUpperCase()))
    .optional(),
  description: z.string().trim().max(500).optional(),
  purchasePrice: requiredNonNegativeNumber(
    'Purchase price is required',
    'Purchase price cannot be negative'
  ),
  sellingPrice: requiredNonNegativeNumber(
    'Selling price is required',
    'Selling price cannot be negative'
  ),
  quantity: requiredNonNegativeNumber(
    'Initial stock is required',
    'Initial stock cannot be negative'
  ),
  unit: z.string().trim().min(1, 'Unit is required').max(30),
  lowStockThreshold: requiredNonNegativeNumber(
    'Low-stock threshold is required',
    'Threshold cannot be negative'
  ),
});

export const restockFormSchema = z.object({
  quantity: requiredPositiveNumber(
    'Quantity is required',
    'Quantity must be greater than 0'
  ),
  purchasePrice: requiredNonNegativeNumber(
    'Purchase price is required',
    'Purchase price cannot be negative'
  ),
  reason: z.string().trim().max(300).optional(),
});

export const adjustStockFormSchema = z.object({
  movementType: z.enum([
    'ADJUSTMENT_IN',
    'ADJUSTMENT_OUT',
    'DAMAGED',
    'EXPIRED',
  ]),
  quantity: requiredPositiveNumber(
    'Quantity is required',
    'Quantity must be greater than 0'
  ),
  reason: z
    .string()
    .trim()
    .min(3, 'Please provide a reason (at least 3 characters)')
    .max(300),
});

export type CategoryFormValues = z.infer<typeof categoryFormSchema>;
export type ProductFormValues = z.infer<typeof productFormSchema>;
export type RestockFormValues = z.infer<typeof restockFormSchema>;
export type AdjustStockFormValues = z.infer<typeof adjustStockFormSchema>;
