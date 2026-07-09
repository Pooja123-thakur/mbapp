import { apiClient } from '@/api/client';
import { ApiError } from '@/api/types/errors';

export type UserProfile = {
  userId: number;
  fullName: string;
  email: string;
  phoneNumber: string | null;
  userType: string;
  isActive: boolean;
};

function normalizeUserProfile(data: unknown): UserProfile | null {
  if (!data || typeof data !== 'object') {
    return null;
  }

  const root = data as Record<string, unknown>;
  const layer =
    root.data != null && typeof root.data === 'object'
      ? (root.data as Record<string, unknown>)
      : root;

  const userId = layer.user_id ?? layer.userId;
  const fullName = layer.full_name ?? layer.fullName;
  const email = layer.email;
  const userType = layer.user_type ?? layer.userType;

  if (
    typeof userId !== 'number' ||
    typeof fullName !== 'string' ||
    typeof email !== 'string' ||
    typeof userType !== 'string'
  ) {
    return null;
  }

  const phoneRaw = layer.phone_number ?? layer.phoneNumber;
  const isActiveRaw = layer.is_active ?? layer.isActive;

  return {
    userId,
    fullName,
    email,
    phoneNumber: typeof phoneRaw === 'string' ? phoneRaw : null,
    userType,
    isActive: typeof isActiveRaw === 'boolean' ? isActiveRaw : true,
  };
}

export async function getUserProfile(): Promise<UserProfile> {
  const { data } = await apiClient.get<unknown>('/api/user/profile');
  const profile = normalizeUserProfile(data);

  if (!profile) {
    throw new ApiError('Could not load profile.', { code: 'unknown' });
  }

  return profile;
}
