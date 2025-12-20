import { baseContracts } from '../baseContracts';
import { type ChainContract } from '../../types';

// Override codeIds here for passage-2 (mainnet). Leave "" if not deployed.
const overrides: Record<string, string> = {
  'pg721': '',
  'pg721-minter': '',
  'marketplace-v2': '',
  'nft-vault': '',
  'stake-rewards': '',
  'vault-factory': '',
  'auction-english': '',
  'marketplace-legacy': '',
  'pg721-legacy': '',
  'pg721-metadata-onchain': '',
  'minter-metadata-onchain': '',
  'royalty-group': '',
  'whitelist': '',
  'relationship-follow': '',
  'relationship-friend': '',
};

export const contracts: ChainContract[] = baseContracts.map((c) => ({
  ...c,
  codeId: overrides[c.id] ?? c.codeId ?? '',
}));
