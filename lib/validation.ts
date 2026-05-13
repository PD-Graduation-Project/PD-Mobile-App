import { z, ZodError } from 'zod';

export function formatZodErrors(error: ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const path = issue.path.join('.');
    if (!result[path]) {
      result[path] = issue.message;
    }
  }
  return result;
}

export const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z
  .object({
    email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const profileSchema = z.object({
  age: z
    .string()
    .optional()
    .refine((val) => !val || !isNaN(parseInt(val, 10)), 'Age must be a number')
    .refine(
      (val) => !val || (parseInt(val, 10) >= 1 && parseInt(val, 10) <= 120),
      'Age must be between 1 and 120'
    ),
  height: z
    .string()
    .optional()
    .refine((val) => !val || !isNaN(parseFloat(val)), 'Height must be a number')
    .refine(
      (val) => !val || (parseFloat(val) >= 50 && parseFloat(val) <= 300),
      'Height must be between 50 and 300 cm'
    ),
  weight: z
    .string()
    .optional()
    .refine((val) => !val || !isNaN(parseFloat(val)), 'Weight must be a number')
    .refine(
      (val) => !val || (parseFloat(val) >= 1 && parseFloat(val) <= 500),
      'Weight must be between 1 and 500 kg'
    ),
});

export const deviceIdSchema = z.object({
  deviceId: z.string().min(1, 'Device ID is required'),
});
