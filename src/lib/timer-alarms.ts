// what: the alarm at the end of a Cook mode timer, a scheduled notification that rings even if the app was closed.
import {
  addNotificationResponseReceivedListener,
  AndroidImportance,
  AndroidNotificationVisibility,
  cancelScheduledNotificationAsync,
  clearLastNotificationResponse,
  dismissNotificationAsync,
  getLastNotificationResponse,
  getPermissionsAsync,
  type NotificationResponse,
  requestPermissionsAsync,
  SchedulableTriggerInputTypes,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
  setNotificationHandler,
} from "expo-notifications";

import { t } from "@/modules/lang";
import type { UnitSystem } from "@/modules/recipe";
import { isRecord } from "@/utils/is-record";

const CHANNEL_ID = "timers";
const VIBRATION = [0, 600, 300, 600, 300, 600];

export interface CookTarget {
  recipeId: string;
  factor: number;
  system: UnitSystem;
}

// why: a timer that ends while Cook mode is open still rings and shows, the same as with the phone locked.
setNotificationHandler({
  handleNotification: () =>
    Promise.resolve({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

// why: Android 13 asks for the permission only once a channel exists, so the channel comes first.
const ensureChannel = () =>
  setNotificationChannelAsync(CHANNEL_ID, {
    name: t.timer.channelName,
    importance: AndroidImportance.HIGH,
    enableVibrate: true,
    vibrationPattern: VIBRATION,
    lockscreenVisibility: AndroidNotificationVisibility.PUBLIC,
  });

let allowed: Promise<boolean> | null = null;

// why: asked the first time a timer starts, never at install; a refusal is remembered for this run.
const ensureAllowed = (): Promise<boolean> => {
  allowed ??= (async () => {
    await ensureChannel();
    const current = await getPermissionsAsync();
    if (current.granted) return true;
    if (!current.canAskAgain) return false;
    return (await requestPermissionsAsync()).granted;
  })().catch(() => false);
  return allowed;
};

// what: the alarm's id, or null when notifications are not allowed (the timer then only runs on screen).
export const scheduleAlarm = async (
  key: string,
  label: string,
  at: number,
  target: CookTarget
): Promise<string | null> => {
  if (!(await ensureAllowed())) return null;
  return scheduleNotificationAsync({
    identifier: key,
    content: {
      title: t.timer.done(label),
      body: t.timer.notificationTitle,
      sound: "default",
      vibrate: VIBRATION,
      data: { recipeId: target.recipeId, factor: target.factor, system: target.system },
    },
    trigger: { type: SchedulableTriggerInputTypes.DATE, date: at, channelId: CHANNEL_ID, delivery: "alarmClock" },
  });
};

// why: an alarm that already rang is no longer scheduled but still sits in the shade, so both are cleared.
export const cancelAlarm = async (key: string): Promise<void> => {
  await Promise.all([cancelScheduledNotificationAsync(key), dismissNotificationAsync(key)]);
};

const targetOf = (response: NotificationResponse): CookTarget | null => {
  const data: unknown = response.notification.request.content.data;
  if (!isRecord(data) || typeof data.recipeId !== "string") return null;
  const factor = typeof data.factor === "number" && data.factor > 0 ? data.factor : 1;
  const system = data.system === "us" ? "us" : "metric";
  return { recipeId: data.recipeId, factor, system };
};

// why: the tap that cold-started the app is waiting as the last response, so it is handled too.
export const listenToAlarmTaps = (onOpen: (target: CookTarget) => void) => {
  const handle = (response: NotificationResponse | null) => {
    const target = response === null ? null : targetOf(response);
    if (target === null) return;
    clearLastNotificationResponse();
    onOpen(target);
  };
  const subscription = addNotificationResponseReceivedListener(handle);
  handle(getLastNotificationResponse());
  return () => {
    subscription.remove();
  };
};
