// Web: the same localStorage keys index.html uses, so the Home Screen app keeps its data.
// Never rename PREFIX: the owner's real data lives under it.
export const PREFIX = 'skinv2';
export const KEYS = ['done', 'skin', 'prod', 'mask', 'photos', 'routine', 'profile', 'ovr'] as const;
export type Key = typeof KEYS[number];

export async function load<T>(k: Key, fallback: T): Promise<T> {
  try {
    const raw = localStorage.getItem(PREFIX + '_' + k);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

// Returns false when storage is full or blocked, so the screen can show the loud red toast.
export async function save(k: Key, v: unknown): Promise<boolean> {
  try {
    localStorage.setItem(PREFIX + '_' + k, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
}
