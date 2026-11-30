// The Office cast — roster metadata + sprite frames.
//
// Both the static portraits (cards / picker) and the in-scene walking sprites
// are drawn from the same per-character recipes in portraitArt.ts: the scene
// sprite reuses the portrait's exact head/face/clothing and adds legs, so an
// agent on the office floor looks identical to its card.

import { Texture } from 'pixi.js';
import { paintPortrait, sceneFrameBufs, SCENE_W, SCENE_H } from './portraitArt';

export type OfficeCharacterName =
  | 'michael' | 'jim' | 'pam' | 'dwight' | 'kevin' | 'angela'
  | 'oscar' | 'stanley' | 'phyllis' | 'andy' | 'kelly' | 'ryan'
  | 'toby' | 'creed' | 'meredith';

export interface CastMember {
  name: OfficeCharacterName;
  displayName: string;
  /** Signature accent color (hex) — used for the in-scene selection glow. */
  shirt: string;
  /** Blurb shown when this character is picked / has no description yet. */
  blurb: string;
}

/** Selectable roster, in display order. */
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

export const CAST_BY_NAME: Record<OfficeCharacterName, CastMember> =
  Object.fromEntries(OFFICE_CAST.map((c) => [c.name, c])) as Record<OfficeCharacterName, CastMember>;

export const DEFAULT_CHARACTER: OfficeCharacterName = 'jim';

export function hexToNumber(hex: string): number {
  return parseInt(hex.replace('#', ''), 16);
}

// ─── scene frames ────────────────────────────────────────────────────────────
const frameCache = new Map<OfficeCharacterName, Texture[][]>();

function bufToTexture(buf: Uint8ClampedArray): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = SCENE_W; canvas.height = SCENE_H;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(SCENE_W, SCENE_H);
  img.data.set(buf);
  ctx.putImageData(img, 0, 0);
  const tex = Texture.from(canvas);
  tex.source.scaleMode = 'nearest';
  return tex;
}

/**
 * Frame grid CharacterSprite expects: 3 rows (down, up, right) × 7 frames
 * [walk1, walk2, walk3, type1, type2, read1, read2]. We provide a front view
 * (down — and reused for the side row, so left/right walkers still show a face)
 * and a back view (up — agents seated facing their desk show their back). The
 * three walk frames are stand / step-left / step-right.
 */
export async function getCastFrames(name: OfficeCharacterName): Promise<Texture[][]> {
  const cached = frameCache.get(name);
  if (cached) return cached;
  const { front, back } = sceneFrameBufs(name);
  const toRow = (bufs: Uint8ClampedArray[]): Texture[] => {
    const [stand, stepL, stepR] = bufs.map(bufToTexture);
    return [stand, stepL, stepR, stand, stand, stand, stand];
  };
  const frontRow = toRow(front);
  const frames: Texture[][] = [frontRow, toRow(back), frontRow]; // down, up, right
  frameCache.set(name, frames);
  return frames;
}

/**
 * Paint a character's static portrait for cards / the picker.
 */
export async function paintCastPortrait(
  ctx: CanvasRenderingContext2D,
  name: OfficeCharacterName,
  scale = 2,
): Promise<void> {
  paintPortrait(ctx, name, scale);
}
