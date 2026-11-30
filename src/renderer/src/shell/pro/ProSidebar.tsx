import type { CSSProperties } from 'react';
import { useStore, type Agent } from '@/store/store';
import { SpritePortrait } from '@/components/SpritePortrait';
import { setProNav, useProNav, type ProNav } from '@/shell/shellMode';
import { modelWord } from '@/store/config';
import { isTempAgentId } from '@shared/tempAgent';

const NAV: Array<{ id: ProNav; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'tasks', label: 'Tasks' },
  { id: 'inbox', label: 'Inbox' },
  { id: 'automations', label: 'Automations' },
  { id: 'memory', label: 'Memory' },
  { id: 'capabilities', label: 'Capabilities' },
  { id: 'integrations', label: 'Integrations' },
  { id: 'stapler', label: 'Stapler' }
];

const rowBase: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  width: '100%',
  border: 'none',
  background: 'transparent',
  cursor: 'pointer',
  textAlign: 'left',
  padding: '8px 12px',
  fontFamily: 'var(--cth-font-ui)',
  fontSize: 13,
  color: 'var(--cth-ink-800)'
};

function AgentRow({ agent, selected, onSelect }: { agent: Agent; selected: boolean; onSelect: () => void }) {
  const word = modelWord(agent.provider, agent.model) ?? agent.model ?? '';
  const crashed = agent.exit?.verdict === 'crashed';
  const status = crashed
    ? `Crashed · exit ${agent.exit?.exitCode ?? '?'}`
    : agent.action || agent.status;
  return (
    <button
      type="button"
      onClick={onSelect}
      style={{
        ...rowBase,
        padding: '10px 12px',
        background: selected ? 'var(--cth-cream-100)' : 'transparent',
        boxShadow: selected ? 'inset 2px 0 0 var(--cth-ink-900)' : undefined
      }}
    >
      <SpritePortrait character={agent.character} size={36} />
      <div style={{ minWidth: 0, flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
          <span style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {agent.name}
          </span>
          {agent.isGod && (
            <span style={{ fontSize: 10, letterSpacing: '0.04em', textTransform: 'uppercase', color: 'var(--cth-ink-500)' }}>
              Orchestrator
            </span>
          )}
        </div>
        <div style={{ fontSize: 11, color: 'var(--cth-ink-500)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {word}{word ? ' · ' : ''}{status}
        </div>
        {crashed && (
          <span style={{
            display: 'inline-block', marginTop: 4, fontSize: 10, padding: '1px 6px',
            background: 'var(--cth-red-light, #f3d0d0)', color: 'var(--cth-red, #8b1a1a)'
          }}>
            Crashed
          </span>
        )}
      </div>
    </button>
  );
}

export function ProSidebar({ onAddAgent }: { onAddAgent: () => void }) {
  const nav = useProNav();
  const agents = useStore((s) => s.agents);
  const selectedId = useStore((s) => s.selectedId);
  const select = useStore((s) => s.select);
  const lasting = agents.filter((a) => !isTempAgentId(a.id));
  const temps = agents.filter((a) => isTempAgentId(a.id));

  return (
    <aside
      style={{
        width: 248,
        flexShrink: 0,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: 'var(--cth-paper-100)',
        borderRight: '1px solid var(--cth-ink-200)',
        minHeight: 0
      }}
    >
      <div style={{ padding: '16px 16px 10px' }}>
        <div style={{
          fontFamily: 'var(--cth-font-display)',
          fontSize: 15,
          fontWeight: 650,
          letterSpacing: '-0.01em',
          color: 'var(--cth-ink-900)'
        }}>
          The Swain Office
        </div>
        <div style={{ fontSize: 11, color: 'var(--cth-ink-500)', marginTop: 3 }}>Local workspace</div>
      </div>

      <nav style={{ padding: '4px 0 10px', borderBottom: '1px solid var(--cth-ink-200)' }}>
        {NAV.map((item) => {
          const on = nav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setProNav(item.id)}
              style={{
                ...rowBase,
                padding: '9px 14px',
                fontWeight: on ? 600 : 400,
                background: on ? 'var(--cth-lemon-light, #f3e4bc)' : 'transparent',
                boxShadow: on ? 'inset 3px 0 0 var(--cth-lemon)' : undefined
              }}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      <div style={{ flex: 1, minHeight: 0, overflow: 'auto', padding: '10px 0' }}>
        <div style={{
          padding: '0 14px 6px',
          fontSize: 10,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'var(--cth-ink-500)'
        }}>
          Main Office
        </div>
        <button
          type="button"
          onClick={onAddAgent}
          style={{
            ...rowBase,
            color: 'var(--cth-ink-700)',
            fontSize: 12
          }}
        >
          + Add an agent
        </button>
        {lasting.map((a) => (
          <AgentRow
            key={a.id}
            agent={a}
            selected={selectedId === a.id}
            onSelect={() => { select(a.id); setProNav('home'); }}
          />
        ))}

        {temps.length > 0 && (
          <>
            <div style={{
              padding: '12px 14px 6px',
              fontSize: 10,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'var(--cth-ink-500)'
            }}>
              Temps
            </div>
            {temps.map((a) => (
              <AgentRow
                key={a.id}
                agent={a}
                selected={selectedId === a.id}
                onSelect={() => { select(a.id); setProNav('home'); }}
              />
            ))}
          </>
        )}
      </div>

      <div style={{ borderTop: '1px solid var(--cth-ink-200)', padding: '8px 0' }}>
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent('cth:open-settings', {
            detail: { section: 'Theme' }
          }))}
          style={rowBase}
        >
          Theme
        </button>
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent('cth:open-settings'))}
          style={rowBase}
        >
          Settings
        </button>
      </div>
    </aside>
  );
}
