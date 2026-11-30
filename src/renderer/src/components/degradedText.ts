/** Words for an agent's needs-a-fix notice (main's hive:degraded). Known reasons use i18n
 *  with English fallbacks; any other reason shows main's text as it came. */
type T = (key: string, opts?: { defaultValue?: string }) => string;

const TELEMETRY_OFF = 'It was stopped because its token count is switched off. Remove CLAUDE_CODE_ENABLE_TELEMETRY and any OTEL_ settings from the env block of ~/.claude/settings.json and from the command that starts it, then start it again. If your organization manages your Claude Code settings, ask your administrator.';
const ENGINE_NOT_COUNTED = 'On the free plan this engine cannot start yet, because the app cannot count its tokens. Claude, Codex, Antigravity, Grok, Qwen and Crush work, and Pro or Max unlocks every engine.';

export function degradedText(t: T, reason: string | undefined, message: string): string {
  if (reason === 'telemetry-off') return t('usageNotice.telemetryOff', { defaultValue: TELEMETRY_OFF });
  if (reason === 'engine-not-counted') return t('usageNotice.engineNotCounted', { defaultValue: ENGINE_NOT_COUNTED });
  return message;
}