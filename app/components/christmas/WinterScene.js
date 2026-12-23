'use client';

import { useEffect, useRef } from 'react';
import { useChristmasPhase } from './SeasonProvider';

// Stillbilder av første 3D-bilde: [filbredde, vises opp til skjermbredde]
const POSTERS = [[390, 639], [768, 1023], [1280, 1360], [1536, 1720]];

// Vinterstemning bak innholdet i hero-seksjonen. Stillbildet ligger i HTML-en
// og vises straks; den levende 3D-scenen overtar når den er lastet.
export default function WinterScene() {
  const show = useChristmasPhase() !== 'off';
  const canvasRef = useRef(null);
  const posterRef = useRef(null);

  useEffect(() => {
    if (!show) return;
    let dispose;
    let cancelled = false;
    import('./winter3d')
      .then(({ mountWinter }) => {
        if (cancelled) return;
        dispose = mountWinter(canvasRef.current);
        canvasRef.current.style.opacity = 1;
        posterRef.current.style.opacity = 0;
      })
      .catch((err) => console.warn('3D-scenen kunne ikke vises', err)); // stillbildet blir stående
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, [show]);

  if (!show) return null;

  return (
    <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
      <div className="xmas-frost absolute inset-0" />
      <picture>
        {POSTERS.map(([w, max]) => (
          <source key={w} media={`(max-width: ${max}px)`} srcSet={`/images/christmas/winter-${w}.webp`} />
        ))}
        <img
          ref={posterRef}
          src="/images/christmas/winter-1920.webp"
          alt=""
          fetchPriority="high"
          className="absolute inset-x-0 top-0 h-auto w-full max-w-none transition-opacity duration-200"
        />
      </picture>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-200" />
    </div>
  );
}
