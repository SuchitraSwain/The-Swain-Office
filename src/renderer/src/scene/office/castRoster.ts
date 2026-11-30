// The Office cast — ROSTER METADATA ONLY. No pixi, no canvas, no sprite art.
//
// WHY THIS FILE EXISTS, SEPARATE FROM cast.ts. The roster (names, display names,
// shirt colours, blurbs, the default character) is part of the AGENT MODEL: the
// store, useHive and the add/edit-agent modals all need it. `cast.ts` cannot
// serve them, because it imports `Texture` from pixi.js and the procedural
// portrait painter at module top level, so a single value import of OFFICE_CAST
// from a modal was enough to pull the entire sprite and WebGL stack into the
// startup graph.
//
// Splitting the data out costs nothing (it is plain objects). cast.ts
// re-exports everything here, so scene code that wants both the roster and the
// frames can keep importing from cast.ts alone.
//
// THREE KINDS OF CHARACTER. A `character` on an agent is one of:
//   - a built-in name ('michael' … 'meredith'): the shipped cast below;
//   - `custom:<id>`: a custom avatar kept in config.json and mirrored into
//     avatarRegistry.ts;
//   - `preset:<n>`: one of the generated presets (src/shared/avatars.ts).
// `castMemberFor` turns any of the three into the same CastMember shape the
// floor and the pickers already consume, so nothing downstream has to know
// which kind it holds.

import {
  type CustomAvatarId,
  type PresetAvatarId,
  CUSTOM_PREFIX,
  isCustomAvatarId,
  presetIndexOf,
  presetRecipe,
  rgbToHex
} from '@shared/avatars';
import { getCustomAvatar } from './avatarRegistry';

/** The cast that ships with the app. Closed on purpose: portraitArt's
 *  CAST_RECIPES is keyed on this, so adding a name here fails the build until
 *  its recipe exists. */
export type BuiltinCharacterName =
  | 'michael' | 'jim' | 'pam' | 'dwight' | 'kevin' | 'angela'
  | 'oscar' | 'stanley' | 'phyllis' | 'andy' | 'kelly' | 'ryan'
  | 'toby' | 'creed' | 'meredith';

/** Anything an agent's `character` field may hold. See the header. */
export type OfficeCharacterName = BuiltinCharacterName | CustomAvatarId | PresetAvatarId;

export interface CastMember {
  name: OfficeCharacterName;
  displayName: string;
  /** Signature accent color (hex) — used for the in-scene selection glow. */
  shirt: string;
  /** Blurb shown when this character is picked / has no description yet. */
  blurb: string;
}

/** Selectable roster, in display order. Built-ins only: custom avatars and
 *  presets are listed by the picker from their own sources. */
export const OFFICE_CAST: CastMember[] = [
  { name: 'michael',  displayName: 'Morgan',   shirt: '#6a5e4e', blurb: 'Keeps the board moving' },
  { name: 'jim',      displayName: 'Jules',    shirt: '#5f8aaa', blurb: 'Account executive' },
  { name: 'pam',      displayName: 'Piper',    shirt: '#7e8f6e', blurb: 'Product designer' },
  { name: 'dwight',   displayName: 'Drake',    shirt: '#c9a85a', blurb: 'Sales development' },
  { name: 'kevin',    displayName: 'Kai',      shirt: '#4f6f94', blurb: 'QA engineer' },
  { name: 'angela',   displayName: 'Avery',    shirt: '#7a7488', blurb: 'Bookkeeper' },
  { name: 'oscar',    displayName: 'Omar',     shirt: '#7a4b5c', blurb: 'Research analyst' },
  { name: 'stanley',  displayName: 'Sam',      shirt: '#8a5a48', blurb: 'Operations' },
  { name: 'phyllis',  displayName: 'Paige',    shirt: '#9a7a9e', blurb: 'Social media' },
  { name: 'andy',     displayName: 'Arlo',     shirt: '#6a8a62', blurb: 'Growth marketer' },
  { name: 'kelly',    displayName: 'Kira',     shirt: '#c47a96', blurb: 'Customer support' },
  { name: 'ryan',     displayName: 'Remy',     shirt: '#3a3632', blurb: 'Orchestrator' },
  { name: 'toby',     displayName: 'Tess',     shirt: '#8a7c56', blurb: 'HR and recruiting' },
  { name: 'creed',    displayName: 'Cole',     shirt: '#6a6e4e', blurb: 'Security engineer' },
  { name: 'meredith', displayName: 'Mira',     shirt: '#a85a50', blurb: 'Community manager' },
];

export const CAST_BY_NAME: Record<BuiltinCharacterName, CastMember> =
  Object.fromEntries(OFFICE_CAST.map((c) => [c.name, c])) as Record<BuiltinCharacterName, CastMember>;

/** Always a built-in: it is what an unknown or deleted character falls back to. */
export const DEFAULT_CHARACTER: BuiltinCharacterName = 'jim';

export function isBuiltinCharacter(name: string): name is BuiltinCharacterName {
  return Object.prototype.hasOwnProperty.call(CAST_BY_NAME, name);
}

/** The roster entry for any character the app can draw: a built-in, a custom
 *  avatar that is currently registered, or a preset. Undefined for a name
 *  nothing can draw (a deleted avatar, a typo), which callers treat exactly as
 *  they treated an unknown built-in: fall back to DEFAULT_CHARACTER. */
export function castMemberFor(name: string): CastMember | undefined {
  if (isBuiltinCharacter(name)) return CAST_BY_NAME[name];
  if (isCustomAvatarId(name)) {
    const a = getCustomAvatar(name.slice(CUSTOM_PREFIX.length));
    return a ? { name, displayName: a.name, shirt: rgbToHex(a.recipe.c1), blurb: a.name } : undefined;
  }
  const p = presetIndexOf(name);
  if (p !== null) {
    return { name: name as PresetAvatarId, displayName: `Preset ${p + 1}`, shirt: rgbToHex(presetRecipe(p).c1), blurb: `Preset ${p + 1}` };
  }
  return undefined;
}

export function hexToNumber(hex: string): number {
  return parseInt(hex.replace('#', ''), 16);
}

/** Portrait frame size, in source pixels. Lives HERE rather than in portraitArt
 *  so a component can size its canvas without importing the painter: SpritePortrait
 *  needs these two numbers synchronously at render, and loads the painting code
 *  dynamically. portraitArt re-exports
 *  them, so its own callers are unaffected. */
export const PORTRAIT_W = 18;
export const PORTRAIT_H = 28;
