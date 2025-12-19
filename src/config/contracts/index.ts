import { type ChainContractsRegistry } from './types';
import { contracts as passageTestnet } from './passage/passage-2-testnet/manifest';
import { contracts as passageMainnet } from './passage/passage-2/manifest';

export const contractsRegistry: ChainContractsRegistry = {
  'passage-2-testnet': passageTestnet,
  'passage-2': passageMainnet,
};

export { getContractsForChain } from './types';
export type { ChainContract } from './types';
