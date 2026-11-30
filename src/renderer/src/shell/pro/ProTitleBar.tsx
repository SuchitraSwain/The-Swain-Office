import type { CSSProperties } from 'react';
import brandLogo from '@brand/logo.png?url';
import { UpdateBadge } from '@/components/UpdateBadge';
import { LimitsChip } from '@/components/limits/LimitsChip';
import { WindowMenuButton } from '@/components/WindowMenuButton';
import { useAppTheme, toggleAppTheme } from '@/design/theme';
import { OWN_FRAME, windowBarRef } from '@/design/windowChrome';
import { notifyThemeChangeAll } from '@/components/terminalPool';
import { setShellMode, useShellMode, type ShellMode } from '@/shell/shellMode';

const TOP_BUTTON: CSSProperties = {
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
  width: 28, height: 28, padding: 0,
  background: 'var(--cth-paper-100)',
  boxShadow: 'inset 0 0 0 1px var(--cth-ink-300)',
  border: 'none', cursor: 'pointer',
  color: 'var(--cth-ink-900)'
};

function ShellToggle({ mode }: { mode: ShellMode }) {
  return (
    <div
      role="group"
      aria-label="Workspace layout"
      className="cth-titlebar-nodrag"
      style={{
        display: 'inline-flex',
        height: 28,
        boxShadow: 'inset 0 0 0 1px var(--cth-ink-300)',
        background: 'var(--cth-paper-50)'
      }}
    >
      {(['classic', 'pro'] as const).map((key) => {
        const on = mode === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => setShellMode(key)}
            aria-pressed={on}
            style={{
              border: 'none',
              cursor: 'pointer',
              padding: '0 10px',
              fontFamily: 'var(--cth-font-ui)',
              fontSize: 11,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              background: on ? 'var(--cth-ink-900)' : 'transparent',
              color: on ? 'var(--cth-cream-50)' : 'var(--cth-ink-600)'
            }}
          >
            {key === 'pro' ? 'Pro' : 'Classic'}
          </button>
        );
      })}
    </div>
  );
}

export function ProTitleBar({ autoMode }: { autoMode?: boolean }) {
  const mode = useShellMode();
  const appThemeNow = useAppTheme();
  const flipTheme = () => {
    const next = toggleAppTheme();
    notifyThemeChangeAll(next === 'dark' ? 'dark' : 'light');
    void window.cth.updateConfig({ terminalTheme: next });
  };

  return (
    <div
      ref={windowBarRef}
      className="cth-titlebar-drag cth-window-bar cth-window-bar-flat"
      data-window-bar-color="var(--cth-cream-200)"
      style={{
        height: 36, minHeight: 36,
        background: 'linear-gradient(180deg, var(--cth-cream-100) 0%, var(--cth-cream-200) 100%)',
        borderBottom: '1px solid var(--cth-ink-300)',
        display: 'flex',
        alignItems: 'center',
        paddingLeft: 96,
        paddingRight: 12,
        gap: 10,
        userSelect: 'none'
      }}
    >
      <WindowMenuButton />
      {!OWN_FRAME && (
        <img src={brandLogo} alt="The Swain Office" style={{ height: 20, width: 'auto', display: 'block' }} />
      )}
      <UpdateBadge />
      <span style={{ fontFamily: 'var(--cth-font-ui)', fontSize: 12, color: 'var(--cth-ink-500)' }}>
        {autoMode ? 'auto mode on' : 'auto mode off'}
      </span>
      <div style={{ flex: 1 }} />
      <LimitsChip />
      <ShellToggle mode={mode} />
      <span
        className="cth-titlebar-nodrag"
        title="Free-first local workspace"
        style={{
          fontFamily: 'var(--cth-font-ui)',
          fontSize: 10,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          padding: '4px 8px',
          color: 'var(--cth-ink-700)',
          boxShadow: 'inset 0 0 0 1px var(--cth-ink-300)',
          background: 'var(--cth-paper-100)'
        }}
      >
        Local
      </span>
      <button
        className="cth-titlebar-nodrag cth-tip"
        onClick={flipTheme}
        data-tip={appThemeNow === 'dark' ? 'Light theme' : 'Dark theme'}
        aria-label="Toggle dark mode"
        style={{ ...TOP_BUTTON, fontSize: 13, lineHeight: 1 }}
      >
        {appThemeNow === 'dark' ? '☀' : '☾'}
      </button>
      <button
        className="cth-titlebar-nodrag cth-settings-btn cth-tip"
        onClick={() => window.dispatchEvent(new CustomEvent('cth:open-settings'))}
        data-tip="Settings"
        aria-label="Settings"
        style={TOP_BUTTON}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false">
          <path d="M15.5 3.5a5 5 0 0 0-6.1 6.1l-5.6 5.6a2.3 2.3 0 1 0 3.2 3.2l5.6-5.6a5 5 0 0 0 6.1-6.1l-3 3-2.2-.6-.6-2.2z" />
        </svg>
      </button>
    </div>
  );
}

/** Classic title bar also needs the shell toggle — shared control. */
export function ClassicShellToggle(): JSX.Element {
  const mode = useShellMode();
  return <ShellToggle mode={mode} />;
}
