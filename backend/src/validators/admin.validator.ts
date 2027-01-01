import { z } from "zod";

const ORGANIZATION_STATUSES = [
  "PENDING",
  "APPROVED",
  "REJECTED",
  "SUSPENDED",
] as const;

export const listOrganizationsSchema = z.object({
  query: z.object({
    status: z.enum(ORGANIZATION_STATUSES).optional(),
    search: z.string().trim().max(100).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
  }),
});

export const organizationIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid("Invalid organization ID"),
  }),
});

export const rejectOrganizationSchema = z.object({
  params: z.object({
    id: z.string().uuid("Invalid organization ID"),
  }),
  body: z.object({
    rejectionReason: z
      .string()
      .trim()
      .min(5, "Rejection reason must be at least 5 characters")
      .max(500, "Rejection reason must be at most 500 characters"),
  }),
});

export type ListOrganizationsQuery = z.infer<
  typeof listOrganizationsSchema
>["query"];
