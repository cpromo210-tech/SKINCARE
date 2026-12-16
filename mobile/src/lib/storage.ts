// iPhone and Android: AsyncStorage with the same key names as the web app.
// Data does not move between web and native by itself; the backup and routine files carry it.
import AsyncStorage from '@react-native-async-storage/async-storage';

export const PREFIX = 'skinv2';
export const KEYS = ['done', 'skin', 'prod', 'mask', 'photos', 'routine', 'profile', 'ovr'] as const;
export type Key = typeof KEYS[number];

export async function load<T>(k: Key, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(PREFIX + '_' + k);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export async function save(k: Key, v: unknown): Promise<boolean> {
  try {
    await AsyncStorage.setItem(PREFIX + '_' + k, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
}
