import type { ChainProfile } from '../types';

// Helper to determine if we should use proxy URLs (development mode)
const isDevelopment = import.meta.env.DEV;

// Helper to get proxied URL for RPC
const getRpcUrl = (url: string): string => {
  return isDevelopment ? '/api/rpc' : url;
};

// Helper to get proxied URL for REST
const getRestUrl = (url: string): string => {
  return isDevelopment ? '/api/rest' : url;
};

// Chain profiles configuration - white-label multi-chain support
// To add a new chain, simply add a new ChainProfile entry to this array
export const chainProfiles: ChainProfile[] = [
  {
    id: 'passage-2-testnet',
    chainName: "passage-testnet",
    displayName: 'Passage Testnet',
    logoUrl: 'https://raw.githubusercontent.com/chainapsis/keplr-chain-registry/main/images/passage-2-testnet/chain.png', // Replace with actual Passage logo
    primaryColor: '#ed9c1d', // Indigo color for Passage branding
    bech32Prefix: 'pasg',
    coinDenom: 'PASG',
    rpcUrl: getRpcUrl('https://tendermint-pasg.testnet.us.nodefleet.net'),
    restUrl: getRestUrl('https://rest-pasg.testnet.us.nodefleet.net'),
    wasmEndpoints: {
      uploadCode: '/cosmwasm/wasm/v1/code',
      instantiate: '/cosmwasm/wasm/v1/instantiate',
      execute: '/cosmwasm/wasm/v1/execute',
    },
    signingScheme: 'secp256k1',
  },
  {
    id: 'passage-2',
    chainName: "passage",
    displayName: 'Passage Mainnet',
    logoUrl: 'https://raw.githubusercontent.com/chainapsis/keplr-chain-registry/main/images/passage-2-testnet/chain.png', // Replace with actual testnet logo
    primaryColor: '#10B981', // Green color for testnet
    bech32Prefix: 'pasg',
    coinDenom: 'PASG',
    rpcUrl: 'https://passage-rpc.publicnode.com:443', // Replace with actual testnet RPC URL
    restUrl: 'https://passage-rest.publicnode.com', // Replace with actual testnet REST URL
    wasmEndpoints: {
      uploadCode: '/cosmwasm/wasm/v1/code',
      instantiate: '/cosmwasm/wasm/v1/instantiate',
      execute: '/cosmwasm/wasm/v1/execute',
    },
    signingScheme: 'secp256k1',
    gasPrice:{
        low: 12.5,
        average: 12.5,
        high: 12.5
    }
  }
];

// Helper function to get chain profile by ID
export const getChainProfile = (id: string): ChainProfile | undefined => {
  return chainProfiles.find(profile => profile.id === id);
};

// Helper function to get default chain profile
export const getDefaultChainProfile = (): ChainProfile => {
  return chainProfiles[0]; // Default to first chain in the list
};

// Helper function to validate chain profile
export const validateChainProfile = (profile: ChainProfile): boolean => {
  return !!(
    profile.id &&
    profile.displayName &&
    profile.rpcUrl &&
    profile.restUrl &&
    profile.wasmEndpoints.uploadCode &&
    profile.wasmEndpoints.instantiate &&
    profile.wasmEndpoints.execute &&
    profile.signingScheme
  );
};