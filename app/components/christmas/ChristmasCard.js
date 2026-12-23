'use client';

import { useChristmasPhase } from './SeasonProvider';

// Snø som ligger på overkanten av boksen
function SnowEdge() {
  return (
    <svg viewBox="0 0 560 34" preserveAspectRatio="none" aria-hidden="true" className="xmas-snow">
      <defs>
        <linearGradient id="xmas-snow-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.35" stopColor="#ffffff" />
          <stop offset="1" stopColor="#c4d8ee" />
        </linearGradient>
      </defs>
      <path
        d="M4 18 Q8 7 34 8 Q90 1 160 6 Q240 0 320 5 Q410 0 470 6 Q520 3 540 9 Q556 9 556 19 Q554 27 542 23 Q526 17 512 20 Q500 32 486 21 Q460 15 432 18 Q416 20 406 27 Q394 32 384 20 Q340 14 290 17 Q262 17 250 23 Q238 28 226 19 Q190 14 158 18 Q146 32 130 22 Q112 15 84 19 Q70 21 60 28 Q48 32 40 21 Q26 18 16 25 Q4 28 4 18 Z"
        fill="url(#xmas-snow-fill)"
      />
    </svg>
  );
}

// Julehilsen i midten av hero-seksjonen
export default function ChristmasCard() {
  if (useChristmasPhase() === 'off') return null;

  return (
    <div className="xmas-card mx-auto mb-5 max-w-[35rem] px-3.5 pb-4 pt-6 text-white sm:mb-7 sm:px-9 sm:pb-5 sm:pt-7" role="status">
      <SnowEdge />
      <h2 className="font-['Playfair_Display'] font-bold leading-tight">
        <span className="xmas-gold block text-[2rem] sm:text-5xl">God jul</span>
        <span className="block whitespace-nowrap text-[clamp(13px,4.5vw,17px)] sm:mt-1 sm:text-xl">fra Pizza Mamma Mia Hosle! ❤️🍕</span>
      </h2>
      <div className="xmas-divider" aria-hidden="true">❄</div>
      <p className="text-balance text-sm font-semibold leading-snug sm:text-[17px]">
        Vi holder stengt 24. og 25. desember, og åpner igjen 26. desember med vanlige åpningstider. 🎅
      </p>
      <p className="mt-1.5 text-balance text-xs leading-snug text-[#ffe9c2] sm:text-[15px]">
        Vi ønsker alle våre fantastiske kunder en riktig GOD JUL! ❤️✨
      </p>
    </div>
  );
}
