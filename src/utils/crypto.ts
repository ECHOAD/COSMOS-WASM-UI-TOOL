import * as bip39 from 'bip39';
import { Buffer } from 'buffer';
import { Secp256k1HDWallet } from '@interchainjs/cosmos';
import { HDPath } from '@interchainjs/types';
import { PrivateKey } from '@interchainjs/auth';
import type { ValidationResult } from '../types';

const DEFAULT_HD_PATH = HDPath.cosmos().toString();

const getPrefix = (bech32Prefix?: string) => bech32Prefix || 'cosmos';

export function validateSeedPhrase(seedPhrase: string): ValidationResult {
  if (!seedPhrase || seedPhrase.trim().length === 0) {
    return { isValid: false, error: 'Seed phrase is required' };
  }

  const words = seedPhrase.trim().split(/\s+/);
  const wordCount = words.length;

  if (wordCount !== 12 && wordCount !== 24) {
    return { 
      isValid: false, 
      error: 'Seed phrase must be either 12 or 24 words' 
    };
  }

  if (!bip39.validateMnemonic(seedPhrase.trim())) {
    return { isValid: false, error: 'Seed phrase is not a valid BIP39 mnemonic' };
  }

  return { isValid: true };
}

export function validatePrivateKey(privateKey: string): ValidationResult {
  if (!privateKey || privateKey.trim().length === 0) {
    return { isValid: false, error: 'Private key is required' };
  }

  const trimmedKey = privateKey.trim().toLowerCase();

  if (!/^[0-9a-f]+$/.test(trimmedKey)) {
    return { 
      isValid: false, 
      error: 'Private key must be a valid hexadecimal string' 
    };
  }

  if (trimmedKey.length !== 64) {
    return { 
      isValid: false, 
      error: 'Private key must be 64 hexadecimal characters (32 bytes)' 
    };
  }

  return { isValid: true };
}

export async function deriveAddressFromSeed(
  seedPhrase: string, 
  chain: { bech32Prefix?: string; signingScheme: string }
): Promise<{ address: string; publicKey: string }> {
  const prefix = getPrefix(chain.bech32Prefix);
  const wallet = await Secp256k1HDWallet.fromMnemonic(seedPhrase, {
    derivations: [{ hdPath: DEFAULT_HD_PATH, prefix }],
    message: { hash: 'sha256' },
  });

  const accounts = await wallet.getAccountsData();
  const account = accounts[0];

  return {
    address: account.address,
    publicKey: Buffer.from(account.pubkey).toString('hex'),
  };
}

export async function deriveAddressFromPrivateKey(
  privateKey: string, 
  chain: { bech32Prefix?: string; signingScheme: string }
): Promise<{ address: string; publicKey: string }> {
  const prefix = getPrefix(chain.bech32Prefix);
  const hdPath = HDPath.fromString(DEFAULT_HD_PATH);
  const privKey = PrivateKey.fromHex(privateKey.trim(), { algo: 'secp256k1' }, hdPath);

  const wallet = new Secp256k1HDWallet([privKey], {
    derivations: [{ hdPath: DEFAULT_HD_PATH, prefix }],
    message: { hash: 'sha256' },
  });

  const accounts = await wallet.getAccountsData();
  const account = accounts[0];

  return {
    address: account.address,
    publicKey: Buffer.from(account.pubkey).toString('hex'),
  };
}

// Utility function to create a short fingerprint of a public key
export function createPublicKeyFingerprint(publicKey: string): string {
  const cleanKey = publicKey.startsWith('0x') ? publicKey.substring(2) : publicKey;
  return cleanKey.substring(0, 8);
}
