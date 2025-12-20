# WASM UI Tool (Passage)
React + Vite control panel to upload WASM artifacts, instantiate contracts, and execute/query them on Passage mainnet/testnet. Includes a chain-aware contract registry with per-environment code IDs stored in TypeScript manifests (no `.env`).

## Features
- Chain profiles for Passage mainnet/testnet with REST/RPC overrides and live connection status.
- Wallets: seed/private-key import and browser extensions (Keplr/Leap/Cosmostation); signing via interchainjs.
- WASM artifact upload with code ID capture, status tracking, and local persistence of uploaded metadata.
- Contracts: instantiate/execute using on-chain code IDs and contract discovery (by creator or by code ID); registry templates (instantiate/exec/query) that also flag methods needing funds.
- Local cache of instantiated contracts plus on-chain discovery of contracts by creator.

## Project Layout
- `src/config/chains.ts`: chain profiles and endpoints.
- `src/config/contracts/`: contract registry by chain (`passage/passage-2*`) built from shared `baseContracts`, with per-chain manifest overrides (edit the manifest files to set code IDs).
- `src/hooks/useNodeClient.ts`: RPC/REST client with signing and tx broadcast for upload/instantiate/execute.
- `src/components/ContractsScreen.tsx`: contract UX (registry templates, on-chain code IDs, executes).
- `src/store/wasmArtifacts.tsx` / `src/store/contracts.tsx`: artifact and contract state (with localStorage persistence where applicable).

## Setup
1) Install deps
```bash
npm install
```
2) Configure env
```bash
cp .env.example .env
```
Adjust `VITE_RPC_PROXY_TARGET` / `VITE_REST_PROXY_TARGET` if you want to proxy to a different node; change `VITE_DEV_PORT` if needed.
3) Run dev server
```bash
npm run dev
```
Open http://localhost:5173 (or your configured port).

## Using the Contract Registry
- Base definitions live in `src/config/contracts/passage/baseContracts.ts` (pg721, pg721-minter, minter-metadata-onchain, marketplace-v2/legacy, auction-english, pg721-legacy, pg721-metadata-onchain, royalty-group, whitelist, relationship follow/friend, nft-vault, stake-rewards, vault-factory).
- Per-chain manifests:
  - `src/config/contracts/passage/passage-2-testnet/manifest.ts`
  - `src/config/contracts/passage/passage-2/manifest.ts`
- Set `codeId` directly in each manifest (mainnet/testnet). Leave the string empty if not deployed on that network—both manifests share the same contract list for consistency.
- The Contracts screen lets you pick a registry contract to prefill the code ID (when present), fetch contracts by code ID from the chain, and choose exec templates (with funding hints) to prefill JSON bodies.

## Typical Flow
1) Select chain (header) and ensure node status is connected.
2) Connect/import a wallet (Wallet tab). On-chain actions require a funded address.
3) Upload WASM (Artifacts tab) to get a code ID (or use an existing on-chain code ID).
4) Instantiate (Contracts tab): choose code ID (registry or on-chain list), set init JSON, send tx.
5) Execute: pick a contract (on-chain by creator) or use the cached list; optionally prefill an exec template from the registry; send tx.

## Notes
- Wallet/contract data is mostly in-memory; some metadata persists in localStorage (artifacts and contracts cache).
- Fees/gas defaults are fixed; adjust in `useNodeClient` if your chain requires different values.
- Proxies (`/api/rpc`, `/api/rest`) are configured in `vite.config.ts` and can be overridden via `.env`.

Author: Adrian (Nodefleet)
