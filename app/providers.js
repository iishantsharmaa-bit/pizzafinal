'use client';

import { LanguageProvider } from '@/context/LanguageContext';
import SeasonProvider from './components/christmas/SeasonProvider';
import OrderClosedGuard from './components/christmas/OrderClosedGuard';

// Simple language provider for multi-language support
// External ordering system (GloriaFood) handles all ordering
export function Providers({ christmasPhase, children }) {
  return (
    <LanguageProvider>
      <SeasonProvider initialPhase={christmasPhase}>
        {children}
        <OrderClosedGuard />
      </SeasonProvider>
    </LanguageProvider>
  );
}
