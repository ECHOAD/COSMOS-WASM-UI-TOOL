// Chain profile configuration for white-label multi-chain support
export type ChainProfile = {
  id: string;               // e.g. 'passage-mainnet'
  chainName: string;       // optional chain name for display purposes
  displayName: string;      // e.g. 'Passage'
  logoUrl?: string;         // optional logo for branding
  primaryColor?: string;    // optional theme accent
  bech32Prefix?: string;    // e.g. 'pasg'
  coinDenom?: string;       // e.g. 'PASG'
  rpcUrl: string;
  restUrl: string;
  wasmEndpoints: {
    uploadCode: string;     // e.g. '/cosmwasm/wasm/v1/code'
    instantiate: string;    // e.g. '/cosmwasm/wasm/v1/instantiate'
    execute: string;        // e.g. '/cosmwasm/wasm/v1/execute'
  };
  signingScheme: 'secp256k1' | 'ethsecp256k1' | 'ed25519' | 'other';
  gasPrice?: {
      low?: number;
      average?: number;
      high?: number;
  }
};

// Wallet types
export type WalletData = {
  type: 'seed' | 'privateKey' | 'extension';
  seedPhrase?: string;
  privateKey?: string;
  address: string;
  publicKey: string;
  chainId: string; // The chain this wallet is derived for
  walletName?: string; // e.g. 'keplr', 'leap', 'cosmostation'
};

// WASM Artifact types
export type WasmArtifact = {
  id: string; // Generated UUID
  name: string;
  file?: File; // File is optional when hydrating from persisted metadata
  size?: number;
  hash?: string; // SHA-256 hash
  uploadStatus: 'pending' | 'uploading' | 'uploaded' | 'error';
  codeId?: string; // Returned by node after successful upload
  chainId: string; // Which chain this artifact belongs to
  uploadedAt?: Date;
  error?: string;
};

// Contract instance types
export type ContractInstance = {
  id: string; // Generated UUID
  address: string;
  codeId: string;
  chainId: string;
  instantiatedAt: Date;
  initMessage: string; // JSON string of init message
  instantiateTxHash?: string;
};

// Transaction events
export type TxEventAttribute = {
  key: string;
  value: string;
  index?: boolean;
};

export type TxEvent = {
  type: string;
  attributes: TxEventAttribute[];
};

export type TxLogEntry = {
  msg_index: number;
  log: string;
  events: Array<{
    event_type: string;
    attributes: Array<{
      key: string;
      value: string;
    }>;
  }>;
};

// API Response types
export type UploadCodeResponse = {
  code_id: string;
  checksum: string;
  txHash?: string;
  height?: number;
};

export type InstantiateResponse = {
  contract_address: string;
  data: string;
  txHash?: string;
  height?: number;
  events?: TxEvent[];
  logs?: TxLogEntry[] | TxEvent[];
};

export type ExecuteResponse = {
  data: string;
  txHash?: string;
  height?: number;
  events?: TxEvent[];
  logs?: TxLogEntry[] | TxEvent[];
};

// Node connection status
export type ConnectionStatus = 'connected' | 'disconnected' | 'connecting' | 'error';

// UI State types
export type NavigationTab = 'wallet' | 'artifacts' | 'contracts' | 'settings';

// Toast notification types
export type ToastType = 'success' | 'error' | 'info' | 'warning';

export type ToastMessage = {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
};

// Chain override configuration (in-memory only)
export type ChainOverrides = {
  rpcUrl?: string;
  restUrl?: string;
};

// Validation types
export type ValidationResult = {
  isValid: boolean;
  error?: string;
};
