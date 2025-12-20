import { type ChainContract } from '../types';

// Base contracts for Passage mainnet/testnet. codeId stays empty until known.
export const baseContracts: ChainContract[] = [
  {
    id: 'pg721',
    label: 'PG721 (cw721)',
    codeId: '',
    description: 'NFT base (cw721) with mint/burn/transfer/approvals',
    instantiate: [
      {
        name: 'default',
        sample: {
          name: 'My Collection',
          symbol: 'MYC',
          minter: '<addr>',
        },
      },
    ],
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
    description: 'CW721 minter with pricing/whitelist controls',
    instantiate: [
      {
        name: 'basic',
        sample: {
          cw721_code_id: '<code_id>',
          cw721_instantiate_msg: {
            name: 'My Collection',
            symbol: 'MYC',
            minter: '<addr>',
            collection_info: {
              creator: '<addr>',
              description: 'Collection description',
              image: 'https://...',
              external_link: null,
              royalty_info: null,
            },
          },
          base_token_uri: 'ipfs://CID/',
          num_tokens: 1000,
          per_address_limit: 5,
          start_time: '1700000000',
          unit_price: { denom: '<denom>', amount: '0' },
          whitelist: null,
        },
      },
    ],
    exec: [
      { name: 'mint', needFunding: true, sample: { mint: {} } },
      { name: 'mint_to', needFunding: true, sample: { mint_to: { recipient: '<addr>' } } },
      { name: 'mint_for', needFunding: true, sample: { mint_for: { recipient: '<addr>', token_id: 1 } } },
      { name: 'set_whitelist', sample: { set_whitelist: { whitelist: '<addr>' } } },
      { name: 'update_start_time', sample: { update_start_time: '1700000000' } },
      { name: 'update_per_address_limit', sample: { update_per_address_limit: { per_address_limit: 5 } } },
      { name: 'withdraw', sample: { withdraw: {} } },
    ],
    query: [
      { name: 'config', sample: { config: {} } },
      { name: 'mintable_num_tokens', sample: { mintable_num_tokens: {} } },
      { name: 'start_time', sample: { start_time: {} } },
      { name: 'mint_price', sample: { mint_price: {} } },
      { name: 'mint_count', sample: { mint_count: { address: '<addr>' } } },
    ],
  },
  {
    id: 'marketplace-v2',
    label: 'Marketplace V2',
    codeId: '',
    description: 'NFT marketplace (listings/auctions)',
    instantiate: [
      {
        name: 'default',
        sample: {
          admin: '<addr>',
          params: {},
        },
      },
    ],
    exec: [
      { name: 'list', sample: { list: { collection: '<addr>', token_id: '<token>', price: { denom: '<denom>', amount: '0' } } } },
      { name: 'buy', needFunding: true, sample: { buy: { collection: '<addr>', token_id: '<token>', price: { denom: '<denom>', amount: '0' } } } },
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
    description: 'NFT custody for staking/locks',
    instantiate: [
      {
        name: 'default',
        sample: {
          admin: '<addr>',
          config: {},
        },
      },
    ],
    exec: [
      {
        name: 'update_config',
        sample: {
          update_config: {
            rewards_code_id: '<number>',
            unstaking_duration_sec: '<number>',
          },
        },
      },
      {
        name: 'create_reward_account',
        needFunding: true,
        sample: {
          create_reward_account: {
            label: 'rewards-1',
            reward_asset: { native: 'udenom' },
            period_start: '1700000000',
            duration_sec: 3600,
          },
        },
      },
      {
        name: 'stake',
        sample: {
          stake: {
            nfts: [{ collection: 'nft_collection_addr', token_id: '1' }],
          },
        },
      },
      {
        name: 'unstake',
        sample: {
          unstake: {
            nfts: [{ collection: 'nft_collection_addr', token_id: '1' }],
          },
        },
      },
      { name: 'claim', sample: { claim: { recipient: 'cosmos1...' } } },
      { name: 'claim_rewards', sample: { claim_rewards: { recipient: 'cosmos1...' } } },
    ],
    query: [
      { name: 'deposits_by_owner', sample: { deposits_by_owner: { owner: '<addr>', start_after: null, limit: 20 } } },
    ],
  },
  {
    id: 'stake-rewards',
    label: 'Stake Rewards',
    codeId: '',
    description: 'NFT staking/rewards',
    instantiate: [
      {
        name: 'default',
        sample: {
          admin: '<addr>',
          reward_denom: '<denom>',
          config: {},
        },
      },
    ],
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
    description: 'Factory to instantiate vaults',
    instantiate: [
      {
        name: 'default',
        sample: {
          admin: '<addr>',
        },
      },
    ],
    exec: [
      {
        name: 'create_vault',
        sample: {
          create_vault: {
            vault_label: 'Awesome Vault',
            collections: ['collectionAddress1', 'collectionAddress2'],
            unstaking_duration_sec: 180,
          },
        },
      },
    ],
    query: [{ name: 'vault_by_collection', sample: { vault_by_collection: { collections: '<addr>' } } }],
  },
  {
    id: 'auction-english',
    label: 'Auction English',
    codeId: '',
    description: 'English auction for NFTs (placeholder schema)',
    instantiate: [
      {
        name: 'default',
        sample: {
          admin: '<addr>',
          config: {},
        },
      },
    ],
    exec: [
      {
        name: 'create_listing',
        sample: {
          create_listing: {
            collection: '<addr>',
            token_id: '<token>',
            start_price: { denom: '<denom>', amount: '0' },
          },
        },
      },
      { name: 'bid', needFunding: true, sample: { bid: { collection: '<addr>', token_id: '<token>', bid: { denom: '<denom>', amount: '0' } } } },
      { name: 'finalize', sample: { finalize: { collection: '<addr>', token_id: '<token>' } } },
    ],
    query: [{ name: 'listing', sample: { listing: { collection: '<addr>', token_id: '<token>' } } }],
  },
  {
    id: 'marketplace-legacy',
    label: 'Marketplace Legacy',
    codeId: '',
    description: 'Legacy NFT marketplace (placeholder schema)',
    instantiate: [{ name: 'default', sample: { admin: '<addr>', config: {} } }],
    exec: [
      { name: 'list', sample: { list: { collection: '<addr>', token_id: '<token>', price: { denom: '<denom>', amount: '0' } } } },
      { name: 'buy', needFunding: true, sample: { buy: { collection: '<addr>', token_id: '<token>', price: { denom: '<denom>', amount: '0' } } } },
      { name: 'cancel', sample: { cancel: { collection: '<addr>', token_id: '<token>' } } },
    ],
    query: [{ name: 'listing', sample: { listing: { collection: '<addr>', token_id: '<token>' } } }],
  },
  {
    id: 'pg721-legacy',
    label: 'PG721 Legacy',
    codeId: '',
    description: 'Legacy cw721 variant (placeholder schema)',
    instantiate: [{ name: 'default', sample: { name: 'Legacy Collection', symbol: 'LEG', minter: '<addr>' } }],
    exec: [
      { name: 'transfer_nft', sample: { transfer_nft: { recipient: '<addr>', token_id: '<token>' } } },
      { name: 'mint', sample: { mint: { token_id: '<token>', owner: '<addr>', token_uri: null, extension: {} } } },
    ],
    query: [{ name: 'owner_of', sample: { owner_of: { token_id: '<token>', include_expired: false } } }],
  },
  {
    id: 'pg721-metadata-onchain',
    label: 'PG721 Metadata On-Chain',
    codeId: '',
    description: 'cw721 with on-chain metadata (placeholder schema)',
    instantiate: [{ name: 'default', sample: { name: 'Metadata Collection', symbol: 'MDT', minter: '<addr>' } }],
    exec: [
      { name: 'mint', sample: { mint: { token_id: '<token>', owner: '<addr>', token_uri: null, extension: { metadata: {} } } } },
    ],
    query: [{ name: 'nft_info', sample: { nft_info: { token_id: '<token>' } } }],
  },
  {
    id: 'minter-metadata-onchain',
    label: 'Minter Metadata On-Chain',
    codeId: '',
    description: 'Minter for on-chain metadata NFTs',
    instantiate: [
      {
        name: 'basic',
        sample: {
          cw721_code_id: '<code_id>',
          cw721_address: null,
          cw721_instantiate_msg: {
            name: 'Metadata Collection',
            symbol: 'MDT',
            minter: '<addr>',
            collection_info: {
              creator: '<addr>',
              description: 'Collection description',
              image: 'https://...',
              external_link: null,
              royalty_info: null,
            },
          },
          max_num_tokens: 1000,
          per_address_limit: 5,
          start_time: '1700000000',
          unit_price: { denom: '<denom>', amount: '0' },
          whitelist: null,
        },
      },
    ],
    exec: [
      { name: 'upsert_token_metadatas', sample: { upsert_token_metadatas: { token_metadatas: [{ token_id: 1, metadata: { name: 'Token #1', image: 'https://...' } }] } } },
      { name: 'mint', needFunding: true, sample: { mint: {} } },
      { name: 'mint_to', needFunding: true, sample: { mint_to: { recipient: '<addr>' } } },
      { name: 'mint_for', needFunding: true, sample: { mint_for: { recipient: '<addr>', token_id: 1 } } },
      { name: 'set_admin', sample: { set_admin: { admin: '<addr>' } } },
      { name: 'set_whitelist', sample: { set_whitelist: { whitelist: '<addr>' } } },
      { name: 'update_start_time', sample: { update_start_time: '1700000000' } },
      { name: 'update_per_address_limit', sample: { update_per_address_limit: { per_address_limit: 5 } } },
      { name: 'update_unit_price', sample: { update_unit_price: { unit_price: { denom: '<denom>', amount: '0' } } } },
      { name: 'withdraw', sample: { withdraw: { recipient: '<addr>' } } },
    ],
    query: [
      { name: 'config', sample: { config: {} } },
      { name: 'num_minted', sample: { num_minted: {} } },
      { name: 'num_remaining', sample: { num_remaining: {} } },
      { name: 'start_time', sample: { start_time: {} } },
      { name: 'mint_price', sample: { mint_price: {} } },
      { name: 'mint_count', sample: { mint_count: { address: '<addr>' } } },
      { name: 'token_mint', sample: { token_mint: { token_id: 1 } } },
      { name: 'token_mints', sample: { token_mints: { start_after: null, limit: 20, filter_minted: true, descending: true } } },
    ],
  },
  {
    id: 'royalty-group',
    label: 'Royalty Group',
    codeId: '',
    description: 'Royalty distribution group (placeholder schema)',
    instantiate: [{ name: 'default', sample: { admin: '<addr>', members: [] } }],
    exec: [
      { name: 'add_member', sample: { add_member: { address: '<addr>', share: '0.0' } } },
      { name: 'remove_member', sample: { remove_member: { address: '<addr>' } } },
      { name: 'payout', needFunding: true, sample: { payout: { amount: { denom: '<denom>', amount: '0' } } } },
    ],
    query: [{ name: 'members', sample: { members: {} } }],
  },
  {
    id: 'whitelist',
    label: 'Whitelist',
    codeId: '',
    description: 'Simple whitelist contract (placeholder schema)',
    instantiate: [{ name: 'default', sample: { admin: '<addr>', addresses: [] } }],
    exec: [
      { name: 'add', sample: { add: { address: '<addr>' } } },
      { name: 'remove', sample: { remove: { address: '<addr>' } } },
    ],
    query: [
      { name: 'is_allowed', sample: { is_allowed: { address: '<addr>' } } },
      { name: 'list', sample: { list: { start_after: null, limit: 20 } } },
    ],
  },
  {
    id: 'relationship-follow',
    label: 'Relationship - Follow',
    codeId: '',
    description: 'Follow graph with hooks',
    instantiate: [{ name: 'default', sample: {} }],
    exec: [
      { name: 'add_follow_hook', sample: { add_follow_hook: { hook: '<addr>' } } },
      { name: 'remove_follow_hook', sample: { remove_follow_hook: { hook: '<addr>' } } },
      { name: 'add_unfollow_hook', sample: { add_unfollow_hook: { hook: '<addr>' } } },
      { name: 'remove_unfollow_hook', sample: { remove_unfollow_hook: { hook: '<addr>' } } },
      { name: 'add_follow', sample: { add_follow: { target: '<addr>' } } },
      { name: 'remove_follow', sample: { remove_follow: { target: '<addr>' } } },
    ],
    query: [
      { name: 'follow_hooks', sample: { follow_hooks: { target: '<addr>' } } },
      { name: 'unfollow_hooks', sample: { unfollow_hooks: { target: '<addr>' } } },
      {
        name: 'follows',
        sample: { follows: { origin: '<addr>', query_options: { start_after: null, limit: 20, descending: false } } },
      },
      {
        name: 'followers',
        sample: { followers: { target: '<addr>', query_options: { start_after: null, limit: 20, descending: false } } },
      },
      { name: 'is_follow', sample: { is_follow: { origin: '<addr>', target: '<addr>' } } },
    ],
  },
  {
    id: 'relationship-friend',
    label: 'Relationship - Friend',
    codeId: '',
    description: 'Friend graph with requests and hooks',
    instantiate: [{ name: 'default', sample: {} }],
    exec: [
      { name: 'add_friend_hook', sample: { add_friend_hook: { hook: '<addr>' } } },
      { name: 'remove_friend_hook', sample: { remove_friend_hook: { hook: '<addr>' } } },
      { name: 'add_unfriend_hook', sample: { add_unfriend_hook: { hook: '<addr>' } } },
      { name: 'remove_unfriend_hook', sample: { remove_unfriend_hook: { hook: '<addr>' } } },
      { name: 'add_friend', sample: { add_friend: { target: '<addr>' } } },
      { name: 'accept_friend_request', sample: { accept_friend_request: { origin: '<addr>' } } },
      { name: 'remove_friend', sample: { remove_friend: { friend_addr: '<addr>' } } },
    ],
    query: [
      { name: 'friend_hooks', sample: { friend_hooks: { target: '<addr>' } } },
      { name: 'unfriend_hooks', sample: { unfriend_hooks: { target: '<addr>' } } },
      {
        name: 'friends',
        sample: { friends: { user: '<addr>', query_options: { start_after: null, limit: 20, descending: false } } },
      },
      {
        name: 'sent_friend_requests',
        sample: { sent_friend_requests: { user: '<addr>', query_options: { start_after: null, limit: 20, descending: false } } },
      },
      {
        name: 'received_friend_requests',
        sample: { received_friend_requests: { user: '<addr>', query_options: { start_after: null, limit: 20, descending: false } } },
      },
      { name: 'is_friend', sample: { is_friend: { origin: '<addr>', target: '<addr>' } } },
    ],
  },
];
