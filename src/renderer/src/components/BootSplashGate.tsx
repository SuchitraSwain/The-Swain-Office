import { useEffect, useLayoutEffect } from 'react';
import { useStore } from '@/store/store';
import { claimForShell, noteSplashFact } from './bootSplash';

export function BootSplashGate() {
  useLayoutEffect(claimForShell, []);
  const godStatus = useStore((s) => s.godStatus);
  const agentCount = useStore((s) => s.agents.length);
  useEffect(() => {
    if (godStatus !== 'booting') {
      noteSplashFact('orchestrator');
      // Empty office is a valid roster answer — do not wait for agents.length > 0
      // or the splash hangs until the 10s ceiling.
      noteSplashFact('roster');
    }
  }, [godStatus]);
  useEffect(() => {
    if (agentCount > 0) noteSplashFact('roster');
  }, [agentCount]);
  useEffect(() => {
    noteSplashFact('board');
    noteSplashFact('screen');
  }, []);
  return null;
}