import {
  AndroidImportance,
  cancelAllScheduledNotificationsAsync,
  getPermissionsAsync,
  requestPermissionsAsync,
  scheduleNotificationAsync,
  SchedulableTriggerInputTypes,
  setNotificationChannelAsync,
  setNotificationHandler,
} from 'expo-notifications';
import { Platform } from 'react-native';

const CHANNEL = 'daily-reminder';

if (Platform.OS !== 'web') {
  setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

/**
 * Replaces any existing reminder with one that repeats daily at hour:minute.
 * Returns false if notifications aren't permitted.
 */
export async function scheduleDailyReminder(hour: number, minute: number, title: string, body: string) {
  if (Platform.OS === 'web') return false;
  if (Platform.OS === 'android') {
    // Android needs a channel before the permission prompt can appear.
    await setNotificationChannelAsync(CHANNEL, {
      name: 'Daily reminder',
      importance: AndroidImportance.DEFAULT,
    });
  }
  let perm = await getPermissionsAsync();
  if (!perm.granted) perm = await requestPermissionsAsync();
  if (!perm.granted) return false;

  await cancelAllScheduledNotificationsAsync();
  await scheduleNotificationAsync({
    content: { title, body },
    trigger: {
      type: SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: CHANNEL,
    },
  });
  return true;
}

export async function cancelReminders() {
  if (Platform.OS === 'web') return;
  await cancelAllScheduledNotificationsAsync();
}
