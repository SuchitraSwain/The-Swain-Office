import type { HarnessConfig } from '@/store/config';
import { TasksKanban } from '@/components/TasksKanban';
import { AskMeTab } from '@/components/AskMeTab';
import { TriggersTab } from '@/components/triggers/TriggersTab';
import { MemoryPanel } from '@/components/MemoryPanel';
import { SkillsTab } from '@/components/SkillsTab';
import { McpDefaultsSettings } from '@/components/McpDefaultsSettings';
import { AgentMcpGrants } from '@/components/AgentMcpGrants';
import { IntegrationsScreen } from '@/components/integrations/IntegrationsScreen';
import { useStore, selectedAgent } from '@/store/store';

function ScreenFrame({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{
      flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column',
      background: 'var(--cth-cream-50)', overflow: 'hidden'
    }}>
      <div style={{
        padding: '14px 18px 10px',
        borderBottom: '1px solid var(--cth-ink-200)',
        fontFamily: 'var(--cth-font-display)',
        fontSize: 18,
        fontWeight: 650,
        letterSpacing: '-0.02em',
        color: 'var(--cth-ink-900)'
      }}>
        {title}
      </div>
      <div style={{ flex: 1, minHeight: 0, overflow: 'auto', padding: 16 }}>
        {children}
      </div>
    </div>
  );
}

export function TasksScreen() {
  return (
    <ScreenFrame title="Tasks">
      <TasksKanban />
    </ScreenFrame>
  );
}

export function InboxScreen() {
  return (
    <ScreenFrame title="Inbox">
      <AskMeTab />
    </ScreenFrame>
  );
}

export function AutomationsScreen() {
  return (
    <ScreenFrame title="Automations">
      <TriggersTab />
    </ScreenFrame>
  );
}

export function MemoryScreen() {
  return (
    <ScreenFrame title="Memory">
      <MemoryPanel embedded />
    </ScreenFrame>
  );
}

export function CapabilitiesScreen({ config }: { config: HarnessConfig | null }) {
  const agent = useStore(selectedAgent);
  return (
    <ScreenFrame title="Capabilities">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <section>
          <h3 style={{ margin: '0 0 8px', fontSize: 13, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--cth-ink-500)' }}>
            Skills {agent ? `· ${agent.name}` : ''}
          </h3>
          <SkillsTab agentCwd={agent?.cwd} />
        </section>
        {config && (
          <section>
            <h3 style={{ margin: '0 0 8px', fontSize: 13, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--cth-ink-500)' }}>
              MCP defaults
            </h3>
            <McpDefaultsSettings config={config} />
          </section>
        )}
        {config && (
          <section>
            <h3 style={{ margin: '0 0 8px', fontSize: 13, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--cth-ink-500)' }}>
              Per-agent MCP
            </h3>
            <AgentMcpGrants config={config} />
          </section>
        )}
      </div>
    </ScreenFrame>
  );
}

export function IntegrationsScreenWrap({ config }: { config: HarnessConfig | null }) {
  return (
    <ScreenFrame title="Integrations">
      <IntegrationsScreen config={config} />
    </ScreenFrame>
  );
}

export function StaplerPlaceholder() {
  return (
    <ScreenFrame title="Stapler">
      <div style={{
        maxWidth: 420,
        padding: 20,
        boxShadow: 'inset 0 0 0 1px var(--cth-ink-300)',
        background: 'var(--cth-cream-100)',
        fontFamily: 'var(--cth-font-ui)',
        fontSize: 14,
        lineHeight: 1.5,
        color: 'var(--cth-ink-800)'
      }}>
        <p style={{ margin: '0 0 8px' }}>Floating helper — next.</p>
        <p style={{ margin: 0, color: 'var(--cth-ink-500)', fontSize: 13 }}>
          Screenshots, quick messages, and a ring over other apps land in a later cut. This screen keeps the nav slot without shipping a stub that pretends to work.
        </p>
      </div>
    </ScreenFrame>
  );
}
