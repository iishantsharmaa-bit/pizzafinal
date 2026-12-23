'use client';

import { useEffect, useRef } from 'react';
import { useChristmasPhase } from './season';

// Vinterstemning bak innholdet i hero-seksjonen. 3D-koden lastes først etter
// at siden er klar, og aldri når juleperioden er over.
export default function WinterScene() {
  const show = useChristmasPhase() !== 'off';
  const ref = useRef(null);

  useEffect(() => {
    if (!show) return;
    let dispose;
    let cancelled = false;
    import('./winter3d')
      .then(({ mountWinter }) => {
        if (cancelled) return;
        dispose = mountWinter(ref.current);
        ref.current.style.opacity = 1;
      })
      .catch((err) => console.warn('Vinterscenen kunne ikke vises', err)); // f.eks. uten WebGL
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, [show]);

  if (!show) return null;

  return (
    <div className="xmas-scene absolute inset-0 pointer-events-none" aria-hidden="true">
      <div className="xmas-frost absolute inset-0" />
      <canvas ref={ref} className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-1000" />
    </div>
  );
}
