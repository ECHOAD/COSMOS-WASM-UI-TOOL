import { baseContracts } from '../baseContracts';
import { type ChainContract } from '../../types';

// Override codeIds here for passage-2-testnet. Leave "" if not deployed.
const overrides: Record<string, string> = {
  pg721: '10',
  pg721_minter: '15',
  marketplace_v2: '5',
  "nft-vault": '34',
  "stake-rewards": '35',
  "vault-factory": '36',
};

export const contracts: ChainContract[] = baseContracts.map((c) => ({
  ...c,
  codeId: overrides[c.id] ?? c.codeId ?? '',
}));
