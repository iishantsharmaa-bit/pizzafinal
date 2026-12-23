'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { getPhase } from './season';

const PhaseContext = createContext('off');
export const useChristmasPhase = () => useContext(PhaseContext);

// initialPhase kommer fra serveren, slik at julehilsenen ligger i HTML-en og
// vises med en gang – uten å vente på JavaScript.
export default function SeasonProvider({ initialPhase, children }) {
  const [phase, setPhase] = useState(initialPhase);

  useEffect(() => {
    const update = () => setPhase(getPhase());
    update();
    const id = setInterval(update, 30000);
    return () => clearInterval(id);
  }, []);

  return <PhaseContext.Provider value={phase}>{children}</PhaseContext.Provider>;
}
