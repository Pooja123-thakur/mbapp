import { offlineStorage } from '@/lib/mmkv';

const PREFIX = 'offline:';

export function readOfflineCache(key: string): string | undefined {
  return offlineStorage.getString(`${PREFIX}${key}`);
}

export function writeOfflineCache(key: string, value: string) {
  offlineStorage.set(`${PREFIX}${key}`, value);
}

export function clearOfflineCache(key: string) {
  offlineStorage.delete(`${PREFIX}${key}`);
}
