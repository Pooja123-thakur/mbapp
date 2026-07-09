import { z } from 'zod';

export const appEnvSchema = z.enum(['development', 'staging', 'production']);

const authPathFields = {
  API_AUTH_GOOGLE_LOGIN_PATH: z.string().optional(),
  API_AUTH_SIGN_IN_PATH: z.string().optional(),
  API_AUTH_SIGN_UP_PATH: z.string().optional(),
  API_AUTH_VERIFY_OTP_PATH: z.string().optional(),
  API_AUTH_RESEND_OTP_PATH: z.string().optional(),
  API_AUTH_FORGOT_PASSWORD_PATH: z.string().optional(),
  API_AUTH_VERIFY_RESET_OTP_PATH: z.string().optional(),
  API_AUTH_RESET_PASSWORD_PATH: z.string().optional(),
} as const;

export const clientEnvSchema = z
  .object({
    APP_ENV: appEnvSchema,
    API_BASE_URL: z.string().optional(),
    GOOGLE_WEB_CLIENT_ID: z.string().optional(),
    GOOGLE_ANDROID_CLIENT_ID: z.string().optional(),
    GOOGLE_IOS_CLIENT_ID: z.string().optional(),
    ...authPathFields,
  })
  .superRefine((data, ctx) => {
    if (data.APP_ENV === 'development') {
      return;
    }
    const url = data.API_BASE_URL;
    if (!url || !/^https?:\/\//i.test(url)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          'API_BASE_URL must be set to an absolute http(s) URL for staging and production.',
        path: ['API_BASE_URL'],
      });
      return;
    }
    for (const key of Object.keys(
      authPathFields,
    ) as (keyof typeof authPathFields)[]) {
      const p = data[key]?.trim();
      if (!p) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `${key} must be set for staging/production (copy from the Next.js app’s API usage).`,
          path: [key],
        });
      }
    }
  });

export type ClientEnv = z.infer<typeof clientEnvSchema>;
