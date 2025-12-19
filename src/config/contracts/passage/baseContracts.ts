import { type ChainContract } from '../types';

// Contratos comunes a Passage mainnet/testnet. codeId se deja vacío ("") hasta que se conozca.
export const baseContracts: ChainContract[] = [
  {
    id: 'pg721',
    label: 'PG721 (cw721)',
    codeId: '',
    description: 'NFT base (cw721) con mint/burn/transfer/approvals',
    exec: [
      { name: 'transfer_nft', sample: { transfer_nft: { recipient: '<addr>', token_id: '<token>' } } },
      { name: 'send_nft', sample: { send_nft: { contract: '<addr>', token_id: '<token>', msg: '<base64>' } } },
      { name: 'approve', sample: { approve: { spender: '<addr>', token_id: '<token>', expires: null } } },
      { name: 'revoke', sample: { revoke: { spender: '<addr>', token_id: '<token>' } } },
      { name: 'approve_all', sample: { approve_all: { operator: '<addr>', expires: null } } },
      { name: 'revoke_all', sample: { revoke_all: { operator: '<addr>' } } },
      { name: 'mint', sample: { mint: { token_id: '<token>', owner: '<addr>', token_uri: null, extension: {} } } },
      { name: 'burn', sample: { burn: { token_id: '<token>' } } },
    ],
    query: [
      { name: 'owner_of', sample: { owner_of: { token_id: '<token>', include_expired: false } } },
      { name: 'all_nft_info', sample: { all_nft_info: { token_id: '<token>', include_expired: false } } },
      { name: 'nft_info', sample: { nft_info: { token_id: '<token>' } } },
      { name: 'tokens', sample: { tokens: { owner: '<addr>', start_after: null, limit: 10 } } },
      { name: 'all_tokens', sample: { all_tokens: { start_after: null, limit: 10 } } },
      { name: 'approval', sample: { approval: { token_id: '<token>', spender: '<addr>', include_expired: false } } },
      { name: 'approvals', sample: { approvals: { token_id: '<token>', include_expired: false, start_after: null, limit: 10 } } },
      { name: 'operators', sample: { operators: { owner: '<addr>', include_expired: false, start_after: null, limit: 10 } } },
      { name: 'num_tokens', sample: { num_tokens: {} } },
      { name: 'contract_info', sample: { contract_info: {} } },
      { name: 'collection_info', sample: { collection_info: {} } },
      { name: 'minter', sample: { minter: {} } },
    ],
  },
  {
    id: 'pg721-minter',
    label: 'PG721 Minter',
    codeId: '',
    description: 'Minter para PG721: configura precios, supply y whitelist',
    exec: [
      { name: 'update_config', sample: { update_config: { new_owner: '<addr>' } } },
      { name: 'mint_to', sample: { mint_to: { token_id: '<token>', owner: '<addr>', token_uri: null, extension: {} } } },
    ],
    query: [
      { name: 'config', sample: { config: {} } },
    ],
  },
  {
    id: 'marketplace-v2',
    label: 'Marketplace V2',
    codeId: '',
    description: 'Marketplace para NFTs (subastas/listings)',
    exec: [
      { name: 'list', sample: { list: { collection: '<addr>', token_id: '<token>', price: { denom: '<denom>', amount: '0' } } } },
      { name: 'buy', sample: { buy: { collection: '<addr>', token_id: '<token>', price: { denom: '<denom>', amount: '0' } } } },
      { name: 'cancel', sample: { cancel: { collection: '<addr>', token_id: '<token>' } } },
    ],
    query: [
      { name: 'listing', sample: { listing: { collection: '<addr>', token_id: '<token>' } } },
      { name: 'listings', sample: { listings: { collection: '<addr>', start_after: null, limit: 20 } } },
    ],
  },
  {
    id: 'nft-vault',
    label: 'NFT Vault',
    codeId: '',
    description: 'Custodia de NFTs para staking/locks',
    exec: [
      { name: 'deposit', sample: { deposit: { collection: '<addr>', token_id: '<token>' } } },
      { name: 'withdraw', sample: { withdraw: { collection: '<addr>', token_id: '<token>', recipient: '<addr>' } } },
    ],
    query: [
      { name: 'deposits_by_owner', sample: { deposits_by_owner: { owner: '<addr>', start_after: null, limit: 20 } } },
    ],
  },
  {
    id: 'stake-rewards',
    label: 'Stake Rewards',
    codeId: '',
    description: 'Staking/Rewards sobre NFTs',
    exec: [
      { name: 'stake', sample: { stake: { collection: '<addr>', token_ids: ['<token>'] } } },
      { name: 'unstake', sample: { unstake: { collection: '<addr>', token_ids: ['<token>'] } } },
      { name: 'claim', sample: { claim: { collection: '<addr>' } } },
    ],
    query: [
      { name: 'rewards', sample: { rewards: { owner: '<addr>' } } },
      { name: 'staked', sample: { staked: { owner: '<addr>', collection: '<addr>' } } },
    ],
  },
  {
    id: 'vault-factory',
    label: 'Vault Factory',
    codeId: '',
    description: 'Factory para instanciar vaults',
    exec: [
      { name: 'create_vault', sample: { create_vault: { collection: '<addr>', params: {} } } },
    ],
    query: [
      { name: 'vault_by_collection', sample: { vault_by_collection: { collection: '<addr>' } } },
    ],
  },
];
