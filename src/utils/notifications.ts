import { Platform } from 'react-native';

const CHANNEL = 'orders';

// Loaded on demand: the module has no web implementation.
const load = () => import('expo-notifications');

export async function prepareNotifications(): Promise<void> {
  if (Platform.OS === 'web') return;
  const Notifications = await load();
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Order updates',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  await Notifications.requestPermissionsAsync();
}

/** Local notification, raised by the app itself while it is running. */
export async function notifyOrderReady(token: string): Promise<void> {
  if (Platform.OS === 'web') return;
  const Notifications = await load();
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Your order is ready', body: `Show ${token} at the counter to collect it.` },
    trigger: Platform.OS === 'android' ? { channelId: CHANNEL } : null,
  });
}
