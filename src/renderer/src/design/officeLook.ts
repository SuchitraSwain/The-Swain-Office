/**
 * App-wide office look (Classic / Desk / Halloween After Hours). Mirrors
 * config.officeLook the same way design/season.ts mirrors seasonalTheme.
 * Components remount the floor with `useOfficeLook()` as a key when the look
 * changes so the Pixi clear color and palette swap cleanly.
 */
import { useSyncExternalStore } from 'react';
import {
  DEFAULT_OFFICE_LOOK,
  parseOfficeLook,
  type OfficeLook
} from '@shared/officeLook';

const LS_KEY = 'cth.officeLook.v1';

function load(): OfficeLook {
  try {
    return parseOfficeLook(window.localStorage.getItem(LS_KEY)) ?? DEFAULT_OFFICE_LOOK;
  } catch {
    return DEFAULT_OFFICE_LOOK;
  }
}

let look: OfficeLook = typeof window === 'undefined' ? DEFAULT_OFFICE_LOOK : load();
const subscribers = new Set<() => void>();

function persist(): void {
  try { window.localStorage.setItem(LS_KEY, look); } catch { /* noop */ }
}

export function currentOfficeLook(): OfficeLook {
  return look;
}

export function setOfficeLook(next: OfficeLook): void {
  if (next === look) return;
  look = next;
  persist();
  subscribers.forEach((fn) => fn());
}

export function subscribeOfficeLook(fn: () => void): () => void {
  subscribers.add(fn);
  return () => { subscribers.delete(fn); };
}

export function useOfficeLook(): OfficeLook {
  return useSyncExternalStore(subscribeOfficeLook, currentOfficeLook, currentOfficeLook);
}
