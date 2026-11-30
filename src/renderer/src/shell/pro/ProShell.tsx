import type { HarnessConfig } from '@/store/config';
import { useProNav } from '@/shell/shellMode';
import { ProTitleBar } from './ProTitleBar';
import { ProSidebar } from './ProSidebar';
import { ProHome } from './ProHome';
import {
  TasksScreen,
  InboxScreen,
  AutomationsScreen,
  MemoryScreen,
  CapabilitiesScreen,
  IntegrationsScreenWrap,
  StaplerPlaceholder
} from './screens';
import { GlyphSprite } from '@/components/RoleGlyph';

export function ProShell({
  config,
  onAddAgent
}: {
  config: HarnessConfig;
  onAddAgent: () => void;
}) {
  const nav = useProNav();

  let main: React.ReactNode;
  switch (nav) {
    case 'home':
      main = <ProHome onAddAgent={onAddAgent} />;
      break;
    case 'tasks':
      main = <TasksScreen />;
      break;
    case 'inbox':
      main = <InboxScreen />;
      break;
    case 'automations':
      main = <AutomationsScreen />;
      break;
    case 'memory':
      main = <MemoryScreen />;
      break;
    case 'capabilities':
      main = <CapabilitiesScreen config={config} />;
      break;
    case 'integrations':
      main = <IntegrationsScreenWrap config={config} />;
      break;
    case 'stapler':
      main = <StaplerPlaceholder />;
      break;
    default:
      main = <ProHome onAddAgent={onAddAgent} />;
  }

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      width: '100vw',
      height: '100vh',
      overflow: 'hidden',
      background: 'var(--cth-cream-100)'
    }}>
      <ProTitleBar autoMode={config.autoMode} />
      <GlyphSprite />
      <div style={{ flex: 1, minHeight: 0, display: 'flex' }}>
        <ProSidebar onAddAgent={onAddAgent} />
        <div style={{ flex: 1, minHeight: 0, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          {main}
        </div>
      </div>
    </div>
  );
}
