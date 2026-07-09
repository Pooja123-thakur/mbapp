import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { type ReactNode, useEffect } from 'react';

import { mapNotificationDataToRoute } from '@/services/notifications/notificationRouting';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export function NotificationProvider({ children }: { children: ReactNode }) {
  const router = useRouter();

  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const data = response.notification.request.content.data as Record<
          string,
          unknown
        >;
        const route = mapNotificationDataToRoute(data);
        if (route) {
          router.push({
            pathname: route.pathname as never,
            params: route.params as never,
          });
        }
      },
    );

    return () => subscription.remove();
  }, [router]);

  return children;
}
