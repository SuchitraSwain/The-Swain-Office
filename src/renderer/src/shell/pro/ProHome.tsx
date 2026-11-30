import { lazy, Suspense } from 'react';
import { useStore, selectedAgent } from '@/store/store';
import { MessageQueueComposer } from '@/components/MessageQueueComposer';
import { MichaelBooting } from '@/components/MichaelBooting';
import { useOfficeLook } from '@/design/officeLook';

const OfficeFloor = lazy(async () => ({
  default: (await import('@/scene/office/OfficeFloor')).OfficeFloor
}));

export function ProHome({ onAddAgent }: { onAddAgent: () => void }) {
  const agent = useStore(selectedAgent);
  const agentCount = useStore((s) => s.agents.length);
  const godStatus = useStore((s) => s.godStatus);
  const officeLook = useOfficeLook();

  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', background: 'var(--cth-cream-100)' }}>
      <div style={{ flex: 1, minHeight: 0, position: 'relative' }}>
        <Suspense fallback={<div style={{ width: '100%', height: '100%', background: 'var(--cth-cream-50)' }} />}>
          <OfficeFloor key={officeLook} />
        </Suspense>
        {agentCount === 0 && godStatus === 'booting' && <MichaelBooting />}
        {agentCount === 0 && godStatus !== 'booting' && (
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            pointerEvents: 'none'
          }}>
            <button
              type="button"
              onClick={onAddAgent}
              style={{
                pointerEvents: 'auto',
                padding: '12px 16px',
                border: 'none',
                cursor: 'pointer',
                background: 'var(--cth-ink-900)',
                color: 'var(--cth-cream-50)',
                fontFamily: 'var(--cth-font-ui)',
                fontSize: 13
              }}
            >
              Add an agent
            </button>
          </div>
        )}
      </div>

      {agent && (
        <div style={{
          borderTop: '1px solid var(--cth-ink-300)',
          background: 'var(--cth-cream-50)',
          padding: '10px 14px 12px',
          flexShrink: 0
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'baseline',
            gap: 8,
            marginBottom: 8,
            fontFamily: 'var(--cth-font-ui)',
            fontSize: 12,
            color: 'var(--cth-ink-600)'
          }}>
            <span>To:</span>
            <strong style={{ color: 'var(--cth-ink-900)', fontSize: 13 }}>{agent.name}</strong>
            {agent.isGod && <span>Orchestrator</span>}
            {agent.exit?.verdict === 'crashed' && (
              <span style={{ color: 'var(--cth-red, #8b1a1a)' }}>Crashed</span>
            )}
            {agent.description && (
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                — {agent.description}
              </span>
            )}
          </div>
          <MessageQueueComposer agent={agent} />
        </div>
      )}
    </div>
  );
}
