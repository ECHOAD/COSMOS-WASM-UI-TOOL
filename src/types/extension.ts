// Extension wallet types for browser wallet connections
export interface ExtensionWallet {
  name: string;
  id: string;
  icon?: string;
  isInstalled: () => boolean;
  connect: (chainId: string) => Promise<WalletConnection>;
}

export interface WalletConnection {
  address: string;
  publicKey: string;
  signingScheme: 'secp256k1' | 'ethsecp256k1' | 'ed25519' | 'other';
  chainId: string;
  provider: any; // The actual provider instance (keplr, leap, etc.)
}

export interface ExtensionWalletState {
  isConnected: boolean;
  connection: WalletConnection | null;
  isConnecting: boolean;
  error: string | null;
}

// Keplr extension interface
declare global {
  interface Window {
    keplr?: any;
    leap?: any;
    cosmostation?: any;
  }
}