import { baseContracts } from '../baseContracts';
import { type ChainContract } from '../../types';

// Override codeIds here for passage-2-testnet. Leave "" if not deployed.
const overrides: Record<string, string> = {
  'pg721': '10',
  'pg721-minter': '15',
  'marketplace-v2': '5',
  'nft-vault': '34',
  'stake-rewards': '35',
  'vault-factory': '36',
  'auction-english': '1',
  'marketplace-legacy': '',
  'pg721-legacy': '',
  'pg721-metadata-onchain': '',
  'minter-metadata-onchain': '15',
  'royalty-group': '12',
  'whitelist': '13',
  'relationship-follow': '',
  'relationship-friend': '',
};

export const contracts: ChainContract[] = baseContracts.map((c) => ({
  ...c,
  codeId: overrides[c.id] ?? c.codeId ?? '',
}));
