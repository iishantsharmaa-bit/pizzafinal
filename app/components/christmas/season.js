'use client';

import { useEffect, useState } from 'react';

// ───────────────────────────────────────────────────────────
// Julestengt – norsk tid (+01:00).
// Før CLOSED_FROM:  julehilsen vises, bestilling fungerer som normalt.
// CLOSED_FROM → REOPENS: julehilsen vises, bestillingslenker er sperret.
// Fra REOPENS:      alt juleinnhold forsvinner automatisk.
// ───────────────────────────────────────────────────────────
const CLOSED_FROM = Date.parse('2026-12-24T00:00:00+01:00');
const REOPENS = Date.parse('2026-12-26T00:00:00+01:00');

export function getPhase(now = Date.now()) {
  if (now >= REOPENS) return 'off';
  return now >= CLOSED_FROM ? 'closed' : 'greeting';
}

// Starter som 'off' slik at server- og klient-HTML alltid er like
export function useChristmasPhase() {
  const [phase, setPhase] = useState('off');

  useEffect(() => {
    const update = () => setPhase(getPhase());
    update();
    const id = setInterval(update, 30000);
    return () => clearInterval(id);
  }, []);

  return phase;
}
