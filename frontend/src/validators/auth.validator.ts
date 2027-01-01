import { z } from 'zod';

export const loginFormSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email address is required')
    .email('Enter a valid email address')
    .toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const registerFormSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Full name must be at least 2 characters'),
    email: z
      .string()
      .trim()
      .min(1, 'Email address is required')
      .email('Enter a valid email address')
      .toLowerCase(),
    phone: z
      .string()
      .trim()
      .min(6, 'Enter a valid phone number'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    businessName: z
      .string()
      .trim()
      .min(2, 'Business name must be at least 2 characters'),
    businessType: z.string().trim().min(1, 'Please select a business type'),
    address: z.string().trim().min(3, 'Business address is required'),
    city: z.string().trim().min(2, 'City is required'),
    state: z.string().trim().min(2, 'State is required'),
    postalCode: z.string().trim().min(3, 'Postal code is required'),
    businessPhone: z
      .string()
      .trim()
      .min(6, 'Enter a valid business contact number'),
    businessEmail: z
      .string()
      .trim()
      .toLowerCase()
      .refine(
        (val) => val === '' || z.email().safeParse(val).success,
        'Enter a valid business email address'
      ),
    termsAccepted: z.boolean().refine((val) => val === true, {
      message: 'You must accept the Terms & Conditions',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  });

export type LoginFormValues = z.infer<typeof loginFormSchema>;
export type RegisterFormValues = z.infer<typeof registerFormSchema>;

export function extractFieldErrors<T extends Record<string, unknown>>(
  issues: z.ZodIssue[]
): Partial<Record<keyof T, string>> {
  const fieldErrors: Partial<Record<keyof T, string>> = {};
  for (const issue of issues) {
    const field = issue.path[0] as keyof T | undefined;
    if (field && !fieldErrors[field]) {
      fieldErrors[field] = issue.message;
    }
  }
  return fieldErrors;
}
