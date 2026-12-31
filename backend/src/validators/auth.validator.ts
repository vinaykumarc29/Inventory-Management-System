import { z } from "zod";

export const registerSchema = z.object({
  body: z.object({
    fullName: z.string().trim().min(2, "Full name must be at least 2 characters"),
    email: z.string().trim().email("Valid email is required").toLowerCase(),
    phone: z.string().trim().min(6, "Phone number is too short").optional(),
    password: z.string().min(8, "Password must be at least 8 characters"),
    businessName: z
      .string()
      .trim()
      .min(2, "Business name must be at least 2 characters"),
    businessType: z.string().trim().optional(),
    businessEmail: z
      .string()
      .trim()
      .email("Valid business email is required")
      .toLowerCase()
      .optional(),
    businessPhone: z.string().trim().optional(),
    address: z.string().trim().optional(),
    city: z.string().trim().optional(),
    state: z.string().trim().optional(),
    postalCode: z.string().trim().optional(),
    termsAccepted: z.literal(true, {
      message: "You must accept the terms and conditions",
    }),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().email("Valid email is required").toLowerCase(),
    password: z.string().min(1, "Password is required"),
  }),
});

export type RegisterInput = z.infer<typeof registerSchema>["body"];
export type LoginInput = z.infer<typeof loginSchema>["body"];
