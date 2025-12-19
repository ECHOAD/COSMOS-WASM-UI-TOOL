import { baseContracts } from '../baseContracts';
import { type ChainContract } from '../../types';

// Override codeIds here for passage-2 (mainnet). Leave "" if not deployed.
const overrides: Record<string, string> = {
  pg721: '',
  pg721_minter: '',
  marketplace_v2: '',
  nft_vault: '',
  stake_rewards: '',
  vault_factory: '',
};

export const contracts: ChainContract[] = baseContracts.map((c) => ({
  ...c,
  codeId: overrides[c.id] ?? c.codeId ?? '',
}));
