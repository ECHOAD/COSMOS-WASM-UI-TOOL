import React, { useState, useCallback } from 'react';
import { DirectSigner, CosmosClientFactory, Secp256k1HDWallet } from '@interchainjs/cosmos';
import { PrivateKey } from '@interchainjs/auth';
import { HDPath } from '@interchainjs/types';
import { storeCode, instantiateContract, executeContract } from 'interchainjs/cosmwasm/wasm/v1/tx.rpc.func';
import { MsgStoreCode, MsgInstantiateContract, MsgExecuteContract } from 'interchainjs/cosmwasm/wasm/v1/tx';
import type { 
  UploadCodeResponse, 
  InstantiateResponse, 
  ExecuteResponse, 
  ConnectionStatus 
} from '../types';
import { useChainProfile } from './useChainProfile';
import { useWallet } from './useWallet.tsx';
import { useExtensionWallet } from './useExtensionWallet.tsx';

interface UseNodeClientReturn {
  uploadCode: (wasmBinary: ArrayBuffer, senderAddress: string) => Promise<UploadCodeResponse>;
  listCodes: () => Promise<Array<{ codeId: string; creator?: string }>>;
  listContractsByCreator: (creatorAddress: string) => Promise<Array<{ address: string }>>;
  listContractsByCode: (codeId: string) => Promise<Array<{ address: string }>>;
  instantiate: (
    codeId: string, 
    initMsg: string, 
    senderAddress: string, 
    label?: string
  ) => Promise<InstantiateResponse>;
  execute: (
    contractAddress: string, 
    executeMsg: string, 
    senderAddress: string,
    funds?: { denom: string; amount: string }[]
  ) => Promise<ExecuteResponse>;
  checkConnection: () => Promise<ConnectionStatus>;
  connectionStatus: ConnectionStatus;
}

const DEFAULT_HD_PATH = HDPath.cosmos().toString();

const buildFeeDenom = (coinDenom?: string) => {
  if (!coinDenom) return 'ucosm';
  if (coinDenom.startsWith('u')) return coinDenom;
  return `u${coinDenom.toLowerCase()}`;
};

const estimateStoreCodeGas = (wasmByteLength: number): string => {
  // Base cost for MsgStoreCode + per-byte cost with 1.5x safety margin
  const base = 1_500_000;
  const perByte = 6;
  const estimated = base + wasmByteLength * perByte;
  const withMargin = Math.ceil(estimated * 1.5);
  return String(Math.max(5_000_000, withMargin));
};

const calculateFeeAmount = (gasLimit: string, gasPrice: number): string => {
  return String(Math.ceil(Number(gasLimit) * gasPrice));
};

const encodeJsonMessage = (msg: any) => new TextEncoder().encode(JSON.stringify(msg));

const extractEventAttribute = (events: any[] | undefined, keys: string[]): string | undefined => {
  if (!events) return undefined;
  for (const evt of events) {
    for (const attr of evt.attributes ?? []) {
      if (keys.includes(attr.key) || keys.includes(attr.key?.replace(/^_/, ''))) {
        return attr.value;
      }
    }
  }
  return undefined;
};

const sha256Hex = async (data: ArrayBuffer): Promise<string> => {
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
};

export function useNodeClient(): UseNodeClientReturn {
  const { effectiveRpcUrl, effectiveRestUrl, activeChain } = useChainProfile();
  const { wallet } = useWallet();
  const { walletState, isConnected: isExtensionConnected } = useExtensionWallet();
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('disconnected');

  const feeDenom = buildFeeDenom(activeChain.coinDenom);
  const chainGasPrice = activeChain.gasPrice?.average ?? 0.025;

  const buildSigner = useCallback(async () => {
    const queryClient = await CosmosClientFactory.createQueryClient(effectiveRpcUrl);
    const prefix = activeChain.bech32Prefix || 'cosmos';
    const signerConfig = {
      chainId: activeChain.id,
      addressPrefix: prefix,
      queryClient,
      gasPrice: String(chainGasPrice),
    };

    if (isExtensionConnected) {
      const provider =
        walletState.connection?.provider ||
        (window as any)?.keplr ||
        (window as any)?.leap ||
        (window as any)?.cosmostation;

      if (provider?.getOfflineSigner) {
        const offlineSigner = provider.getOfflineSigner(activeChain.id);
        return new DirectSigner(offlineSigner, signerConfig);
      }

      throw new Error('Connected wallet extension does not expose an offline signer');
    }

    if (wallet?.type === 'seed' && wallet.seedPhrase) {
      const hdWallet = await Secp256k1HDWallet.fromMnemonic(wallet.seedPhrase, {
        derivations: [{ hdPath: DEFAULT_HD_PATH, prefix }],
        message: { hash: 'sha256' },
      });
      const offlineSigner = await hdWallet.toOfflineDirectSigner();
      return new DirectSigner(offlineSigner, signerConfig);
    }

    if (wallet?.type === 'privateKey' && wallet.privateKey) {
      const privateKey = PrivateKey.fromHex(
        wallet.privateKey.trim(), 
        { algo: 'secp256k1' }, 
        HDPath.fromString(DEFAULT_HD_PATH)
      );

      const hdWallet = new Secp256k1HDWallet([privateKey], {
        derivations: [{ hdPath: DEFAULT_HD_PATH, prefix }],
        message: { hash: 'sha256' },
      });
      const offlineSigner = await hdWallet.toOfflineDirectSigner();
      return new DirectSigner(offlineSigner, signerConfig);
    }

    throw new Error('No signer available. Connect a wallet extension or import a wallet.');
  }, [activeChain, effectiveRpcUrl, isExtensionConnected, wallet, walletState]);

  const checkConnection = useCallback(async (): Promise<ConnectionStatus> => {
    setConnectionStatus('connecting');
    try {
      const client = await CosmosClientFactory.createQueryClient(effectiveRpcUrl);
      await client.getStatus();
      setConnectionStatus('connected');
      return 'connected';
    } catch (error) {
      setConnectionStatus('error');
      return 'error';
    }
  }, [effectiveRestUrl, effectiveRpcUrl]);

  const listCodes = useCallback(async (): Promise<Array<{ codeId: string; creator?: string }>> => {
    const base = effectiveRestUrl || effectiveRpcUrl;
    const url = `${base.replace(/\/$/, '')}/cosmwasm/wasm/v1/code?pagination.limit=200`;
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Failed to fetch code IDs: ${response.status} ${text}`);
    }

    const data = await response.json();
    const codes = Array.isArray(data.code_infos)
      ? data.code_infos.map((info: any) => ({
          codeId: info.code_id ?? info.codeId ?? '',
          creator: info.creator,
        }))
      : [];

    return codes.filter(c => !!c.codeId);
  }, [effectiveRestUrl, effectiveRpcUrl]);

  const listContractsByCreator = useCallback(async (creatorAddress: string): Promise<Array<{ address: string }>> => {
    const base = effectiveRestUrl || effectiveRpcUrl;
    const url = `${base.replace(/\/$/, '')}/cosmwasm/wasm/v1/contracts/by_creator/${creatorAddress}?pagination.limit=200`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Failed to fetch contracts: ${response.status} ${text}`);
    }

    const data = await response.json();
    const addresses: string[] = data.contract_addresses || data.contractAddresses || [];
    return addresses.filter(Boolean).map((address) => ({ address }));
  }, [effectiveRestUrl, effectiveRpcUrl]);

  const listContractsByCode = useCallback(async (codeId: string): Promise<Array<{ address: string }>> => {
    const base = effectiveRestUrl || effectiveRpcUrl;
    const url = `${base.replace(/\/$/, '')}/cosmwasm/wasm/v1/code/${codeId}/contracts?pagination.limit=200`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Failed to fetch contracts by code: ${response.status} ${text}`);
    }

    const data = await response.json();
    const addresses: string[] = data.contracts || data.contract_addresses || [];
    return addresses.filter(Boolean).map((address) => ({ address }));
  }, [effectiveRestUrl, effectiveRpcUrl]);

  const uploadCode = useCallback(async (
    wasmBinary: ArrayBuffer,
    senderAddress: string
  ): Promise<UploadCodeResponse> => {
    const signer = await buildSigner();
    const msg = MsgStoreCode.fromPartial({
      sender: senderAddress,
      wasmByteCode: new Uint8Array(wasmBinary),
    });

    const gasLimit = estimateStoreCodeGas(wasmBinary.byteLength);
    const feeAmount = calculateFeeAmount(gasLimit, chainGasPrice);

    const fee = {
      amount: [{ denom: feeDenom, amount: feeAmount }],
      gas: gasLimit,
    };

    const tx = await storeCode(signer, senderAddress, msg, fee, '');
    const txResult = await tx.wait();

    const events = (txResult as any)?.events;
    const codeId = extractEventAttribute(events, ['code_id']);
    const checksum = await sha256Hex(wasmBinary);

    if (!codeId) {
      throw new Error(
        'Upload succeeded but code_id was not found in transaction events. ' +
        'Check the transaction on a block explorer: ' + (tx.transactionHash || 'unknown tx')
      );
    }

    return {
      code_id: codeId,
      checksum,
      txHash: tx.transactionHash,
      height: (txResult as any)?.height ? Number((txResult as any).height) : undefined,
    };
  }, [buildSigner, feeDenom, chainGasPrice]);

  const instantiate = useCallback(async (
    codeId: string, 
    initMsg: string, 
    senderAddress: string, 
    label?: string
  ): Promise<InstantiateResponse> => {
    const signer = await buildSigner();

    let parsedInitMsg;
    try {
      parsedInitMsg = JSON.parse(initMsg);
    } catch (error) {
      throw new Error('Invalid JSON in init message');
    }

    const msg = MsgInstantiateContract.fromPartial({
      sender: senderAddress,
      admin: senderAddress,
      codeId: BigInt(codeId),
      label: label || `contract-${Date.now()}`,
      msg: encodeJsonMessage(parsedInitMsg),
      funds: [],
    });

    const gasLimit = '350000';
    const feeAmount = calculateFeeAmount(gasLimit, chainGasPrice);

    const fee = {
      amount: [{ denom: feeDenom, amount: feeAmount }],
      gas: gasLimit,
    };

    const tx = await instantiateContract(signer, senderAddress, msg, fee, '');
    const txResult = await tx.wait();

    const events = (txResult as any)?.events;
    const contractAddress = extractEventAttribute(events, ['_contract_address', 'contract_address']);

    return {
      contract_address: contractAddress || '',
      data: (txResult as any)?.rawLog || '',
      logs: events || [],
      txHash: tx.transactionHash,
      height: (txResult as any)?.height ? Number((txResult as any).height) : undefined,
    };
  }, [buildSigner, feeDenom, chainGasPrice]);

  const execute = useCallback(async (
    contractAddress: string, 
    executeMsg: string, 
    senderAddress: string,
    funds?: { denom: string; amount: string }[]
  ): Promise<ExecuteResponse> => {
    const signer = await buildSigner();

    let parsedExecuteMsg;
    try {
      parsedExecuteMsg = JSON.parse(executeMsg);
    } catch (error) {
      throw new Error('Invalid JSON in execute message');
    }

    const msg = MsgExecuteContract.fromPartial({
      sender: senderAddress,
      contract: contractAddress,
      msg: encodeJsonMessage(parsedExecuteMsg),
      funds: (funds || []).map((c) => ({
        denom: c.denom,
        amount: c.amount,
      })),
    });

    const gasLimit = '250000';
    const feeAmount = calculateFeeAmount(gasLimit, chainGasPrice);

    const fee = {
      amount: [{ denom: feeDenom, amount: feeAmount }],
      gas: gasLimit,
    };

    const tx = await executeContract(signer, senderAddress, msg, fee, '');
    const txResult = await tx.wait();

    return {
      data: (txResult as any)?.rawLog || '',
      logs: (txResult as any)?.events || [],
      txHash: tx.transactionHash,
      height: (txResult as any)?.height ? Number((txResult as any).height) : undefined,
    };
  }, [buildSigner, feeDenom, chainGasPrice]);

  return {
    uploadCode,
    listCodes,
    listContractsByCreator,
    listContractsByCode,
    instantiate,
    execute,
    checkConnection,
    connectionStatus,
  };
}
