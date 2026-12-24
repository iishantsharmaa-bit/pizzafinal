'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { getPhase } from './season';

// Alle lenker til bestillingssystemet, unntatt de merket data-allow-closed (View Deals / View Menu)
const ORDER_LINK_SELECTOR = 'a[href*="foodbooking.com"]:not([data-allow-closed])';

export default function OrderClosedGuard() {
  const [open, setOpen] = useState(false);
  const closeBtnRef = useRef(null);
  const lastFocusRef = useRef(null);

  const close = useCallback(() => setOpen(false), []);

  // Sperr bestillingslenker (header, hero, footer osv.) kun mens det er stengt
  useEffect(() => {
    const onClick = (e) => {
      const link = e.target.closest?.(ORDER_LINK_SELECTOR);
      if (!link || getPhase() !== 'closed') return;
      e.preventDefault();
      e.stopPropagation();
      lastFocusRef.current = document.activeElement;
      setOpen(true);
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  // Esc lukker, Tab holdes i dialogen, lås scrolling, fokus på knappen
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') {
        e.preventDefault();
        closeBtnRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      lastFocusRef.current?.focus?.();
    };
  }, [open, close]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-5" role="presentation">
      <div className="absolute inset-0 animate-fade-in bg-[#07162b]/75 backdrop-blur-sm" onClick={close} aria-hidden="true" />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="closed-title"
        aria-describedby="closed-desc"
        className="xmas-pop relative w-full max-w-xs rounded-2xl bg-white px-6 py-6 text-center text-gray-800 shadow-2xl"
      >
        <h2 id="closed-title" className="font-['Playfair_Display'] text-2xl font-bold text-red-800">
          Vi har julestengt 🎅
        </h2>
        <p id="closed-desc" className="mt-2 text-sm font-medium leading-relaxed">
          Vi holder stengt 24. og 25. desember, og åpner igjen 26. desember med vanlige åpningstider. God jul! ❤️
        </p>
        <button
          ref={closeBtnRef}
          type="button"
          onClick={close}
          className="mt-5 w-full rounded-full bg-red-700 py-2.5 text-base font-bold text-white transition hover:bg-red-800 active:scale-[0.98] focus:outline-none focus-visible:ring-4 focus-visible:ring-yellow-300"
        >
          OK, skjønner
        </button>
      </div>
    </div>
  );
}
