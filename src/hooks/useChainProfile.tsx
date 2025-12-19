import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { ChainProfile, ChainOverrides } from '../types';
import { getDefaultChainProfile } from '../config/chains';

interface ChainProfileContextType {
  activeChain: ChainProfile;
  setActiveChain: (chain: ChainProfile) => void;
  overrides: ChainOverrides;
  setOverrides: (overrides: ChainOverrides) => void;
  effectiveRpcUrl: string;
  effectiveRestUrl: string;
}

const ChainProfileContext = createContext<ChainProfileContextType | undefined>(undefined);

interface ChainProfileProviderProps {
  children: ReactNode;
}

export function ChainProfileProvider({ children }: ChainProfileProviderProps) {
  const [activeChain, setActiveChain] = useState<ChainProfile>(getDefaultChainProfile());
  const [overrides, setOverrides] = useState<ChainOverrides>({});

  // Compute effective URLs (with overrides applied)
  const effectiveRpcUrl = overrides.rpcUrl || activeChain.rpcUrl;
  const effectiveRestUrl = overrides.restUrl || activeChain.restUrl;

  // Apply chain-specific CSS variables for theming
  useEffect(() => {
    if (activeChain.primaryColor) {
      // Convert hex to HSL for CSS variables
      const hex = activeChain.primaryColor.replace('#', '');
      const r = parseInt(hex.substring(0, 2), 16) / 255;
      const g = parseInt(hex.substring(2, 4), 16) / 255;
      const b = parseInt(hex.substring(4, 6), 16) / 255;

      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      let h = 0, s = 0, l = (max + min) / 2;

      if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
          case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
          case g: h = ((b - r) / d + 2) / 6; break;
          case b: h = ((r - g) / d + 4) / 6; break;
        }
      }

      const hsl = `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
      document.documentElement.style.setProperty('--primary', hsl);
    }
  }, [activeChain]);

  const value: ChainProfileContextType = {
    activeChain,
    setActiveChain,
    overrides,
    setOverrides,
    effectiveRpcUrl,
    effectiveRestUrl,
  };

  return (
    <ChainProfileContext.Provider value={value}>
      {children}
    </ChainProfileContext.Provider>
  );
}

export function useChainProfile() {
  const context = useContext(ChainProfileContext);
  if (context === undefined) {
    throw new Error('useChainProfile must be used within a ChainProfileProvider');
  }
  return context;
}