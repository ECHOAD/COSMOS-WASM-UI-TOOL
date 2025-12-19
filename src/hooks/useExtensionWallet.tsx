import React, { useState, useEffect, useCallback, createContext, useContext, type ReactNode } from 'react';
import type { ExtensionWallet, WalletConnection, ExtensionWalletState } from '../types/extension';
import { useChainProfile } from './useChainProfile';
import { useToast } from './useToast';

// Available wallet extensions
const SUPPORTED_WALLETS: ExtensionWallet[] = [
  {
    name: 'Keplr',
    id: 'keplr',
    icon: '🦘',
    isInstalled: () => !!window.keplr,
    connect: async (chainId: string) => {
      if (!window.keplr) {
        throw new Error('Keplr extension not found');
      }
      
      // Suggest chain to Keplr
      await window.keplr.experimentalSuggestChain({
        chainId: chainId,
        chainName: chainId,
        rpc: '', // Will be set based on active chain
        restUrl: '', // Will be set based on active chain
        stakeCurrency: {
          coinDenom: '', // Will be set based on active chain
          coinMinimalDenom: '', // Will be set based on active chain
        },
        bip44: {
          coinType: 118,
        },
        bech32Config: {
          bech32PrefixAccAddr: '', // Will be set based on active chain
        },
        currencies: [
          {
            coinDenom: '', // Will be set based on active chain
            coinMinimalDenom: '', // Will be set based on active chain
          },
        ],
      });
      
      // Enable the chain
      await window.keplr.enable(chainId);
      
      // Get the offline signer
      const offlineSigner = window.keplr.getOfflineSigner(chainId);
      const accounts = await offlineSigner.getAccounts();
      
      if (accounts.length === 0) {
        throw new Error('No accounts found');
      }
      
      const account = accounts[0];
      return {
        address: account.address,
        publicKey: account.pubkey,
        signingScheme: 'secp256k1', // Keplr uses secp256k1
        chainId,
        provider: window.keplr,
      };
    },
  },
  {
    name: 'Leap',
    id: 'leap',
    icon: '🐸',
    isInstalled: () => !!window.leap,
    connect: async (chainId: string) => {
      if (!window.leap) {
        throw new Error('Leap extension not found');
      }
      
      // Similar connection logic for Leap
      await window.leap.enable(chainId);
      const key = await window.leap.getKey(chainId);
      
      return {
        address: key.bech32Address,
        publicKey: key.pubKey,
        signingScheme: 'secp256k1',
        chainId,
        provider: window.leap,
      };
    },
  },
  {
    name: 'Cosmostation',
    id: 'cosmostation',
    icon: '🚀',
    isInstalled: () => !!window.cosmostation,
    connect: async (chainId: string) => {
      if (!window.cosmostation) {
        throw new Error('Cosmostation extension not found');
      }
      
      // Similar connection logic for Cosmostation
      await window.cosmostation.enable(chainId);
      const key = await window.cosmostation.getKey(chainId);
      
      return {
        address: key.bech32Address,
        publicKey: key.pubKey,
        signingScheme: 'secp256k1',
        chainId,
        provider: window.cosmostation,
      };
    },
  },
];

interface ExtensionWalletContextValue {
  walletState: ExtensionWalletState;
  selectedWallet: ExtensionWallet | null;
  availableWallets: ExtensionWallet[];
  connectWallet: (wallet: ExtensionWallet) => Promise<void>;
  disconnectWallet: () => void;
  hasWallets: boolean;
  isConnected: boolean;
  address: string | null;
  publicKey: string | null;
}

const ExtensionWalletContext = createContext<ExtensionWalletContextValue | undefined>(undefined);

interface ExtensionWalletProviderProps {
  children: ReactNode;
}

export const ExtensionWalletProvider = ({ children }: ExtensionWalletProviderProps) => {
  const { activeChain } = useChainProfile();
  const { addToast } = useToast();
  
  const [walletState, setWalletState] = useState<ExtensionWalletState>({
    isConnected: false,
    connection: null,
    isConnecting: false,
    error: null,
  });

  const [selectedWallet, setSelectedWallet] = useState<ExtensionWallet | null>(null);

  const availableWallets = SUPPORTED_WALLETS.filter(wallet => wallet.isInstalled());

  // Connect to wallet
  const connectWallet = useCallback(async (wallet: ExtensionWallet) => {
    setWalletState(prev => ({ ...prev, isConnecting: true, error: null }));
    
    try {
      // Create chain configuration for the wallet
      const chainConfig = {
        chainId: activeChain.id,
        chainName: activeChain.displayName,
        rpc: activeChain.rpcUrl,
        restUrl: activeChain.restUrl,
        stakeCurrency: {
          coinDenom: activeChain.coinDenom || 'TOKEN',
          coinMinimalDenom: activeChain.coinDenom || 'token',
        },
        bip44: {
          coinType: 118,
        },
        bech32Config: {
          bech32PrefixAccAddr: activeChain.bech32Prefix || 'cosmos',
        },
        currencies: [
          {
            coinDenom: activeChain.coinDenom || 'TOKEN',
            coinMinimalDenom: activeChain.coinDenom || 'token',
          },
        ],
      };

      // Connect using the wallet's connect method
      const connection = await wallet.connect(activeChain.id);
      
      setWalletState({
        isConnected: true,
        connection,
        isConnecting: false,
        error: null,
      });
      
      setSelectedWallet(wallet);
      
      addToast('success', 'Wallet Connected', `Connected to ${wallet.name} with address ${connection.address.substring(0, 10)}...`);
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      setWalletState(prev => ({ 
        ...prev, 
        isConnecting: false, 
        error: errorMessage 
      }));
      
      addToast('error', 'Connection Failed', errorMessage);
    }
  }, [activeChain, addToast]);

  // Disconnect wallet
  const disconnectWallet = useCallback(() => {
    setWalletState({
      isConnected: false,
      connection: null,
      isConnecting: false,
      error: null,
    });
    setSelectedWallet(null);
    addToast('info', 'Wallet Disconnected', 'Wallet has been disconnected');
  }, [addToast]);

  // Auto-connect on component mount if a wallet was previously connected
  useEffect(() => {
    // This could be enhanced to remember the connected wallet
    // For now, we'll just check if any wallet is available
    if (availableWallets.length > 0 && !walletState.isConnected) {
      // Optionally auto-connect to the first available wallet
      // connectWallet(availableWallets[0]);
    }
  }, [availableWallets, walletState.isConnected]);

  const value: ExtensionWalletContextValue = {
    walletState,
    selectedWallet,
    availableWallets,
    connectWallet,
    disconnectWallet,
    hasWallets: availableWallets.length > 0,
    isConnected: walletState.isConnected,
    address: walletState.connection?.address || null,
    publicKey: walletState.connection?.publicKey || null,
  };

  return (
    <ExtensionWalletContext.Provider value={value}>
      {children}
    </ExtensionWalletContext.Provider>
  );
};

export const useExtensionWallet = () => {
  const context = useContext(ExtensionWalletContext);
  if (context === undefined) {
    throw new Error('useExtensionWallet must be used within an ExtensionWalletProvider');
  }
  return context;
};
