/**
 * Settings → Theme: Classic / Desk / Halloween After Hours gallery.
 * Matches the landing #themes copy and the commercial app's Themes screen
 * shape (card grid + preview), free-first — no Get PRO / zip marketplace.
 */
import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import type { HarnessConfig } from '@/store/config';
import { useSettingsDraft } from './settings/SettingsFrame';
import { settingsKit } from './settings/classicChrome';
import {
  OFFICE_LOOKS,
  officeLookPatch,
  resolveOfficeLook,
  type OfficeLook
} from '@shared/officeLook';

const LOOK_META: Record<OfficeLook, {
  titleKey: string; title: string;
  descKey: string; desc: string;
  preview: CSSProperties;
}> = {
  classic: {
    titleKey: 'settings.theme.classic',
    title: 'Classic',
    descKey: 'settings.theme.classicDesc',
    desc: 'The default floor. Agents at their desks.',
    preview: {
      background: 'linear-gradient(160deg, #f4e9c7 0%, #c9a66b 45%, #3d2e4a 100%)'
    }
  },
  desk: {
    titleKey: 'settings.theme.desk',
    title: 'Desk',
    descKey: 'settings.theme.deskDesc',
    desc: 'A quieter desk layout for focused work.',
    preview: {
      background: 'linear-gradient(160deg, #4a3f5c 0%, #2a2438 50%, #1e2430 100%)'
    }
  },
  halloween: {
    titleKey: 'settings.theme.halloween',
    title: 'Halloween After Hours',
    descKey: 'settings.theme.halloweenDesc',
    desc: 'Dusk, lanterns and bats on the desks.',
    preview: {
      background: 'linear-gradient(160deg, #3d2418 0%, #1a1320 55%, #dcab3c 160%)'
    }
  }
};

export function OfficeLooksSection({ config }: { config: HarnessConfig }) {
  const { t } = useTranslation();
  const draft = useSettingsDraft();
  const { sectionHead } = settingsKit;

  const saved = resolveOfficeLook(config);
  const staged = draft?.value<OfficeLook | undefined>('officeLook', undefined);
  const selected = staged ?? saved;

  const choose = (look: OfficeLook): void => {
    const patch = officeLookPatch(look);
    if (!draft) {
      void window.cth.updateConfig(patch);
      return;
    }
    if (look === saved) {
      draft.unstage(['officeLook', 'seasonalTheme']);
      return;
    }
    draft.stage(patch);
  };

  return (
    <div data-office-looks style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div>
        <div style={sectionHead}>
          {t('settings.theme.heading', 'Office looks')}
        </div>
        <p style={{ margin: '0 0 4px', fontSize: 12, lineHeight: '18px', color: 'var(--cth-ink-500)' }}>
          {t(
            'settings.theme.lede',
            'Switch the floor between Classic, Desk and Halloween After Hours. Names, memory and work stay the same — only the room changes.'
          )}
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
        gap: 12
      }}>
        {OFFICE_LOOKS.map((id) => {
          const meta = LOOK_META[id];
          const on = selected === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => choose(id)}
              aria-pressed={on}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                padding: 0,
                border: 'none',
                cursor: 'pointer',
                textAlign: 'left',
                background: 'var(--cth-paper-100)',
                boxShadow: on
                  ? 'inset 0 0 0 2px var(--cth-ink-900)'
                  : 'inset 0 0 0 1px var(--cth-ink-300)',
                fontFamily: 'var(--cth-font-ui)',
                color: 'var(--cth-ink-900)'
              }}
            >
              <div
                aria-hidden
                style={{
                  height: 96,
                  width: '100%',
                  ...meta.preview,
                  boxShadow: 'inset 0 -1px 0 var(--cth-ink-200)'
                }}
              />
              <div style={{ padding: '0 10px 10px', display: 'flex', flexDirection: 'column', gap: 2 }}>
                <span style={{ fontSize: 13, fontWeight: 600, lineHeight: '18px' }}>
                  {t(meta.titleKey, meta.title)}
                </span>
                <span style={{ fontSize: 11, lineHeight: '16px', color: 'var(--cth-ink-500)' }}>
                  {t(meta.descKey, meta.desc)}
                </span>
                {on && (
                  <span style={{
                    marginTop: 4,
                    fontSize: 10,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    color: 'var(--cth-ink-700)'
                  }}>
                    {t('settings.theme.active', 'Active')}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <p style={{ margin: 0, fontSize: 11, lineHeight: '16px', color: 'var(--cth-ink-500)' }}>
        {t(
          'settings.theme.fine',
          'More simulation looks may ship later. Everything here runs locally — no cloud theme store.'
        )}
      </p>
    </div>
  );
}
