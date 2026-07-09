export type NotificationRoute = {
  pathname: string;
  params?: Record<string, string | undefined>;
};

export function mapNotificationDataToRoute(
  _data: Record<string, unknown>,
): NotificationRoute | null {
  return null;
}
