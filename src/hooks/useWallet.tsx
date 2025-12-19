import React, { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import type { WalletData, ValidationResult } from '../types';
import { useChainProfile } from './useChainProfile';
import { validateSeedPhrase, validatePrivateKey, deriveAddressFromSeed, deriveAddressFromPrivateKey } from '../utils/crypto';

interface UseWalletContextValue {
  wallet: WalletData | null;
  importWalletFromSeed: (seedPhrase: string) => Promise<ValidationResult>;
  importWalletFromPrivateKey: (privateKey: string) => Promise<ValidationResult>;
  clearWallet: () => void;
  isValidSeedPhrase: (seedPhrase: string) => ValidationResult;
  isValidPrivateKey: (privateKey: string) => ValidationResult;
}

const WalletContext = createContext<UseWalletContextValue | undefined>(undefined);

interface WalletProviderProps {
  children: ReactNode;
}

export function WalletProvider({ children }: WalletProviderProps) {
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const { activeChain } = useChainProfile();

  const importWalletFromSeed = useCallback(async (seedPhrase: string): Promise<ValidationResult> => {
    const validation = validateSeedPhrase(seedPhrase);
    if (!validation.isValid) {
      return validation;
    }

    try {
      const { address, publicKey } = await deriveAddressFromSeed(seedPhrase, activeChain);

      const newWallet: WalletData = {
        type: 'seed',
        seedPhrase,
        address,
        publicKey,
        chainId: activeChain.id,
      };

      setWallet(newWallet);
      return { isValid: true };
    } catch (error) {
      return {
        isValid: false,
        error: error instanceof Error ? error.message : 'Failed to derive wallet from seed phrase',
      };
    }
  }, [activeChain]);

  const importWalletFromPrivateKey = useCallback(async (privateKey: string): Promise<ValidationResult> => {
    const validation = validatePrivateKey(privateKey);
    if (!validation.isValid) {
      return validation;
    }

    try {
      const { address, publicKey } = await deriveAddressFromPrivateKey(privateKey, activeChain);

      const newWallet: WalletData = {
        type: 'privateKey',
        privateKey,
        address,
        publicKey,
        chainId: activeChain.id,
      };

      setWallet(newWallet);
      return { isValid: true };
    } catch (error) {
      return {
        isValid: false,
        error: error instanceof Error ? error.message : 'Failed to derive wallet from private key',
      };
    }
  }, [activeChain]);

  const clearWallet = useCallback(() => {
    setWallet(null);
  }, []);

  const isValidSeedPhrase = useCallback((seedPhrase: string): ValidationResult => {
    return validateSeedPhrase(seedPhrase);
  }, []);

  const isValidPrivateKey = useCallback((privateKey: string): ValidationResult => {
    return validatePrivateKey(privateKey);
  }, []);

  const value: UseWalletContextValue = {
    wallet,
    importWalletFromSeed,
    importWalletFromPrivateKey,
    clearWallet,
    isValidSeedPhrase,
    isValidPrivateKey,
  };

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet(): UseWalletContextValue {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
}
