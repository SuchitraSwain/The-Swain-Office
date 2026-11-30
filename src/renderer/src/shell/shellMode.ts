/**
 * Workspace shell: Pro-like sidebar layout vs Classic floor+strip.
 * Default is Pro so the first paint matches the download-app mental model.
 */
import { useSyncExternalStore } from 'react';

export type ShellMode = 'pro' | 'classic';

export type ProNav =
  | 'home'
  | 'tasks'
  | 'inbox'
  | 'automations'
  | 'memory'
  | 'capabilities'
  | 'integrations'
  | 'stapler';

const LS_MODE = 'cth.shellMode';
const LS_NAV = 'cth.proNav';

const NAVS: readonly ProNav[] = [
  'home', 'tasks', 'inbox', 'automations', 'memory', 'capabilities', 'integrations', 'stapler'
];

function loadMode(): ShellMode {
  try {
    const v = window.localStorage.getItem(LS_MODE);
    if (v === 'classic' || v === 'pro') return v;
  } catch { /* unavailable */ }
  return 'pro';
}

function loadNav(): ProNav {
  try {
    const v = window.localStorage.getItem(LS_NAV);
    if (v && (NAVS as readonly string[]).includes(v)) return v as ProNav;
  } catch { /* unavailable */ }
  return 'home';
}

let mode: ShellMode = loadMode();
let nav: ProNav = loadNav();
const subscribers = new Set<() => void>();

function emit(): void {
  for (const s of subscribers) s();
}

function persistMode(): void {
  try { window.localStorage.setItem(LS_MODE, mode); } catch { /* noop */ }
}

function persistNav(): void {
  try { window.localStorage.setItem(LS_NAV, nav); } catch { /* noop */ }
}

export function getShellMode(): ShellMode {
  return mode;
}

export function setShellMode(next: ShellMode): void {
  if (next === mode) return;
  mode = next;
  persistMode();
  emit();
}

export function toggleShellMode(): ShellMode {
  const next = mode === 'pro' ? 'classic' : 'pro';
  setShellMode(next);
  return next;
}

export function getProNav(): ProNav {
  return nav;
}

export function setProNav(next: ProNav): void {
  if (next === nav) return;
  nav = next;
  persistNav();
  emit();
}

function subscribe(cb: () => void): () => void {
  subscribers.add(cb);
  return () => { subscribers.delete(cb); };
}

export function useShellMode(): ShellMode {
  return useSyncExternalStore(subscribe, getShellMode, getShellMode);
}

export function useProNav(): ProNav {
  return useSyncExternalStore(subscribe, getProNav, getProNav);
}
