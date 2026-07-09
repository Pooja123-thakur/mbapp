import { z } from 'zod';

import {
  getPasswordValidationErrors,
  isPasswordStrong,
} from '@/features/auth/utils/password-validation';

export const resetPasswordOtpSchema = z
  .string()
  .min(1, 'Enter the 6-digit OTP')
  .length(6, 'Enter the 6-digit OTP')
  .regex(/^\d{6}$/, 'Enter the 6-digit OTP');

export const resetPasswordFlowSchema = z
  .object({
    otp: resetPasswordOtpSchema,
    password: z.string().min(1, 'Password is required'),
    confirmPassword: z.string().min(1, 'Confirm your password'),
  })
  .superRefine((data, ctx) => {
    const pwErrors = getPasswordValidationErrors(data.password);
    if (data.password.length > 0 && pwErrors.length > 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: pwErrors[0],
        path: ['password'],
      });
    }
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Passwords do not match',
        path: ['confirmPassword'],
      });
    }
  });

/** Legacy shape for password-only step (sign-in flows). */
export const resetPasswordSchema = z
  .object({
    password: z.string().min(1, 'Password is required'),
    confirmPassword: z.string().min(1, 'Confirm your password'),
  })
  .superRefine((data, ctx) => {
    if (!isPasswordStrong(data.password)) {
      const pwErrors = getPasswordValidationErrors(data.password);
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: pwErrors[0] ?? 'Password does not meet requirements',
        path: ['password'],
      });
    }
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Passwords do not match',
        path: ['confirmPassword'],
      });
    }
  });

export type ResetPasswordFlowValues = z.infer<typeof resetPasswordFlowSchema>;
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
