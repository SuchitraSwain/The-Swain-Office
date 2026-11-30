/**
 * Office floor looks shipped in the app (landing #themes + Settings → Theme).
 * Classic and Desk share the map; Desk uses a dusk palette. Halloween also
 * turns on seasonalTheme decorations. Unset officeLook falls back to the
 * legacy seasonalTheme flag so older configs keep their After Hours pick.
 */

export type OfficeLook = 'classic' | 'desk' | 'halloween';

export const OFFICE_LOOKS: readonly OfficeLook[] = ['classic', 'desk', 'halloween'];

export const DEFAULT_OFFICE_LOOK: OfficeLook = 'classic';

export function parseOfficeLook(v: unknown): OfficeLook | null {
  return typeof v === 'string' && (OFFICE_LOOKS as readonly string[]).includes(v)
    ? (v as OfficeLook)
    : null;
}

/** Resolve the active look from config fields (officeLook wins; else seasonalTheme). */
export function resolveOfficeLook(config: {
  officeLook?: unknown;
  seasonalTheme?: unknown;
} | null | undefined): OfficeLook {
  const direct = parseOfficeLook(config?.officeLook);
  if (direct) return direct;
  return config?.seasonalTheme === 'halloween' ? 'halloween' : DEFAULT_OFFICE_LOOK;
}

/** Config patch for a look pick: keeps seasonalTheme in sync for older readers. */
export function officeLookPatch(look: OfficeLook): {
  officeLook: OfficeLook;
  seasonalTheme: 'halloween' | 'none';
} {
  return {
    officeLook: look,
    seasonalTheme: look === 'halloween' ? 'halloween' : 'none'
  };
}
