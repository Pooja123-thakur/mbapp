import { apiClient } from '@/api/client';
import { ApiError } from '@/api/types/errors';

export type AppNotification = {
  id: number;
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string | null;
};

function normalizeNotifications(data: unknown): AppNotification[] {
  if (!data || typeof data !== 'object') {
    return [];
  }
  const root = data as Record<string, unknown>;
  const list = Array.isArray(root.data)
    ? root.data
    : Array.isArray(root.notifications)
      ? root.notifications
      : Array.isArray(root)
        ? root
        : [];

  return list
    .map((item) => {
      if (!item || typeof item !== 'object') {
        return null;
      }
      const row = item as Record<string, unknown>;
      const id = row.id ?? row.notification_id ?? row.notificationId;
      const title = row.title;
      const body = row.body ?? row.message;
      if (
        typeof id !== 'number' ||
        typeof title !== 'string' ||
        typeof body !== 'string'
      ) {
        return null;
      }
      const isReadRaw = row.is_read ?? row.isRead ?? row.read;
      const createdAt = row.created_at ?? row.createdAt;
      return {
        id,
        title,
        body,
        isRead: typeof isReadRaw === 'boolean' ? isReadRaw : false,
        createdAt: typeof createdAt === 'string' ? createdAt : null,
      };
    })
    .filter((item): item is AppNotification => item != null);
}

export async function listMyNotifications(): Promise<AppNotification[]> {
  const { data } = await apiClient.get<unknown>(
    '/api/notifications/my-notifications',
  );
  return normalizeNotifications(data);
}

export async function registerDeviceToken(body: {
  token: string;
  platform: 'ios' | 'android' | 'web';
}): Promise<void> {
  await apiClient.post('/api/notifications/device-tokens', body);
}

export async function markNotificationRead(
  notificationId: number,
): Promise<void> {
  const { data } = await apiClient.patch<unknown>(
    `/api/notifications/${notificationId}/read`,
  );
  if (data === undefined) {
    throw new ApiError('Could not update notification.', { code: 'unknown' });
  }
}
