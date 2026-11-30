import { useEffect, useLayoutEffect } from 'react';
import { useStore } from '@/store/store';
import { claimForShell, noteSplashFact } from './bootSplash';

export function BootSplashGate() {
  useLayoutEffect(claimForShell, []);
  const godStatus = useStore((s) => s.godStatus);
  const agentCount = useStore((s) => s.agents.length);
  useEffect(() => {
    if (godStatus !== 'booting') noteSplashFact('orchestrator');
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