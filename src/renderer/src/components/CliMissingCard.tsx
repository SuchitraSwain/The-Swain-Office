import type { CSSProperties } from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { CliMissingState } from '@shared/cliMissing';
import { cliMissingAction } from '@shared/cliMissing';
import { installMissingCli } from './terminalPool';
import { PixelButton } from './PixelButton';

const codeBox: CSSProperties = {
  fontFamily: 'var(--cth-font-mono, monospace)',
  padding: '8px 10px',
  background: 'var(--cth-paper-200)',
  boxShadow: 'inset 0 0 0 1px var(--cth-ink-300)',
  wordBreak: 'break-word',
  overflow: 'auto',
  maxHeight: 220
};

const overlay: CSSProperties = {
  position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
  padding: 16, background: 'var(--cth-paper-100)', fontFamily: 'var(--cth-font-ui)', color: 'var(--cth-ink-700)',
  pointerEvents: 'auto', cursor: 'default', zIndex: 20
};
const box: CSSProperties = {
  maxWidth: 520, width: '100%', display: 'flex', flexDirection: 'column', gap: 10, padding: 16,
  boxShadow: 'inset 0 0 0 1px var(--cth-ink-300)', background: 'var(--cth-cream-50)'
};

export function CliMissingCard({ ptyId, state }: { ptyId: string; state: CliMissingState }) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);
  const [refused, setRefused] = useState<string | null>(null);
  const action = cliMissingAction(state);
  const custom = state.provider === 'custom';

  const press = async () => {
    if (busy) return;
    setBusy(true); setRefused(null);
    try {
      const r = await installMissingCli(ptyId);
      if (!r.ok) setRefused(r.error ?? 'refused');
    } finally { setBusy(false); }
  };

  let what: string;
  if (custom) what = t('terminal.cliMissing.customWhat');
  else if (state.rung === 'npm') what = t('terminal.cliMissing.npmWhat');
  else if (state.rung === 'node-then-npm') what = t('terminal.cliMissing.nodeWhat', { version: state.nodeVersion ?? 'Node.js' });
  else if (state.rung === 'native') what = t('terminal.cliMissing.nativeWhat', { label: state.label });
  else if (state.nodeMissing) what = t('terminal.cliMissing.manualNodeWhat');
  else what = t('terminal.cliMissing.manualWhat', { label: state.label });
  const shown = state.command ?? state.manualCommand;

  return (
    <div style={overlay} data-cli-missing={state.provider} data-cli-missing-rung={state.rung} data-cli-missing-failed={state.failed ? 'true' : undefined}>
      <div style={box} role="status">
        <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--cth-ink-900)' }}>
          {custom ? t('terminal.cliMissing.customTitle', { bin: state.bin }) : t('terminal.cliMissing.title', { label: state.label })}
        </span>
        <span style={{ fontSize: 12.5, lineHeight: 1.45 }}>{what}</span>
        {shown && <pre data-cli-missing-command="true" style={{ ...codeBox, fontSize: 12 }}>{shown}</pre>}
        {state.failed && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={{ fontSize: 12 }}>{t('terminal.cliMissing.failed', { code: state.failed.exitCode })}</span>
            {state.failed.tail && <pre data-cli-missing-tail="true" style={{ ...codeBox, fontSize: 12, maxHeight: 140 }}>{state.failed.tail}</pre>}
          </div>
        )}
        {refused && <span style={{ fontSize: 12 }}>{t('terminal.cliMissing.refused', { error: refused })}</span>}
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <PixelButton variant="primary" size="sm" disabled={busy} onClick={() => { void press(); }}>
            {busy ? t('terminal.cliMissing.working')
              : action === 'install' ? t('terminal.cliMissing.install')
              : action === 'retry' ? t('terminal.cliMissing.retry')
              : t('terminal.cliMissing.check')}
          </PixelButton>
          {state.docsUrl && (
            <PixelButton variant="ghost" size="sm" onClick={() => { void window.cth.openExternal(state.docsUrl as string); }}>{t('terminal.cliMissing.docs')}</PixelButton>
          )}
        </div>
      </div>
    </div>
  );
}