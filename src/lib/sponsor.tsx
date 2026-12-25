import React, { Suspense, createContext, lazy, useCallback, useContext, useMemo, useState } from 'react';
import type { SponsorModalTab } from '@/components/library/SponsorModal';

const SponsorModal = lazy(() =>
  import('@/components/library/SponsorModal').then((m) => ({ default: m.SponsorModal }))
);

interface SponsorContextValue {
  isOpen: boolean;
  openSponsor: (initialTab?: SponsorModalTab) => void;
  closeSponsor: () => void;
}

const SponsorContext = createContext<SponsorContextValue | null>(null);

export function SponsorProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [initialTab, setInitialTab] = useState<SponsorModalTab>('tip');

  const openSponsor = useCallback((tab: SponsorModalTab = 'tip') => {
    setInitialTab(tab);
    setIsOpen(true);
  }, []);

  const closeSponsor = useCallback(() => {
    setIsOpen(false);
  }, []);

  const value = useMemo(
    () => ({ isOpen, openSponsor, closeSponsor }),
    [isOpen, openSponsor, closeSponsor]
  );

  return (
    <SponsorContext.Provider value={value}>
      {children}
      {isOpen && (
        <Suspense fallback={null}>
          <SponsorModal initialTab={initialTab} onClose={closeSponsor} />
        </Suspense>
      )}
    </SponsorContext.Provider>
  );
}

export function useSponsor() {
  const ctx = useContext(SponsorContext);
  if (!ctx) throw new Error('useSponsor must be used within SponsorProvider');
  return ctx;
}
