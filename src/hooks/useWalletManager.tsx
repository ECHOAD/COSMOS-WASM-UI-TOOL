import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { WalletManager } from '@interchain-kit/core';
import { keplrWallet } from '@interchain-kit/keplr-extension';
import type { WalletData } from '../types';
import { useChainProfile } from './useChainProfile';

interface WalletManagerContextType {
  walletManager: WalletManager | null;
  address: string | null;
  wallet: WalletData | null;
  isConnected: boolean;
  isConnecting: boolean;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  error: string | null;
}

const WalletManagerContext = createContext<WalletManagerContextType | undefined>(undefined);

interface WalletManagerProviderProps {
  children: ReactNode;
}

export function WalletManagerProvider({ children }: WalletManagerProviderProps) {
  const [walletManager, setWalletManager] = useState<WalletManager | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { activeChain } = useChainProfile();

  // Initialize wallet manager
  useEffect(() => {
    const initWalletManager = async () => {
      try {
        // Create chain config from active chain
        const chainConfig = {
          chain_name: activeChain.chainName,
          chain_id: activeChain.id,
          chain_type: 'cosmos' as const,
          pretty_name: activeChain.displayName,
          bech32_prefix: activeChain.bech32Prefix || 'pasg',
          slip44: 118,
          fees: {
            fee_tokens: [
              {
                denom: activeChain.coinDenom?.toLowerCase() || 'upasg',
                fixed_min_gas_price: 0,
                low_gas_price: activeChain.gasPrice?.low ?? 0,
                average_gas_price: activeChain.gasPrice?.average ??  0.025,
                high_gas_price: activeChain.gasPrice?.high ?? 0.04,
              },
            ],
          },
          staking: {
            staking_tokens: [
              {
                denom: activeChain.coinDenom?.toLowerCase() || 'upasg',
              },
            ],
          },
        };

        // Create asset list
        const assetList = {
          chain_name: activeChain.chainName,
          assets: [
            {
              description: `Native token of ${activeChain.displayName}`,
              denom_units: [
                {
                  denom: activeChain.coinDenom?.toLowerCase() || 'upasg',
                  exponent: 0,
                },
                {
                  denom: activeChain.coinDenom || 'PASG',
                  exponent: 6,
                },
              ],
              base: activeChain.coinDenom?.toLowerCase() || 'upasg',
              name: activeChain.displayName,
              display: activeChain.coinDenom || 'PASG',
              symbol: activeChain.coinDenom || 'PASG',
            },
          ],
        };

        const manager = await WalletManager.create(
          [chainConfig as any],
          [assetList as any],
          [keplrWallet],
          {},
          {
            endpoints: {
              [activeChain.chainName]: {
                rpc: [activeChain.rpcUrl],
                rest: [activeChain.restUrl],
              },
            },
          }
        );

        setWalletManager(manager);
      } catch (err) {
        console.error('Failed to initialize wallet manager:', err);
        setError('Failed to initialize wallet manager');
      }
    };

    initWalletManager();
  }, [activeChain]);

  const connectWallet = useCallback(async () => {
    if (!walletManager) {
      setError('Wallet manager not initialized');
      return;
    }

    setIsConnecting(true);
    setError(null);

    try {
      // Check if Keplr is available
      if (!window.keplr) {
        throw new Error('Keplr extension not found. Please install Keplr wallet.');
      }

      // Connect to Keplr wallet using the wallet name and chain name
      await walletManager.connect(keplrWallet.info?.name as string, activeChain.chainName);

      // Get the account using the correct API
      const account = await walletManager.getAccount(
        keplrWallet.info?.name as string,
        activeChain.chainName
      );

      if (account && account.address) {
        setAddress(account.address);
        setWallet({
          type: 'extension',
          address: account.address,
          publicKey: account.pubkey ? Buffer.from(account.pubkey).toString('hex') : '',
          chainId: activeChain.id,
          walletName: 'keplr',
        });
      } else {
        throw new Error('Failed to get account from wallet');
      }
    } catch (err) {
      console.error('Failed to connect wallet:', err);
      setError(err instanceof Error ? err.message : 'Failed to connect wallet');
      throw err;
    } finally {
      setIsConnecting(false);
    }
  }, [walletManager, activeChain]);

  const disconnectWallet = useCallback(() => {
    if (walletManager) {
      try {
        walletManager.disconnect(activeChain.id);
      } catch (err) {
        console.error('Error disconnecting wallet:', err);
      }
    }

    setAddress(null);
    setWallet(null);
    setError(null);
  }, [walletManager, activeChain]);

  const value: WalletManagerContextType = {
    walletManager,
    address,
    wallet,
    isConnected: !!address,
    isConnecting,
    connectWallet,
    disconnectWallet,
    error,
  };

  return (
    <WalletManagerContext.Provider value={value}>
      {children}
    </WalletManagerContext.Provider>
  );
}

export function useWalletManager() {
  const context = useContext(WalletManagerContext);
  if (context === undefined) {
    throw new Error('useWalletManager must be used within a WalletManagerProvider');
  }
  return context;
}