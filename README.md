# TrashTalk Studioz

An ERC-721 NFT collection deployed on [Base](https://base.org).

- **Collection**: TrashTalk Studioz (`TTS`)
- **Supply**: 10,000
- **Mint price**: 0.01 ETH (public mint, max 10 per wallet)
- **Royalties**: 5% via ERC-2981

## Structure

- [`contract/`](./contract) — Solidity contract (OpenZeppelin ERC-721 + ERC-2981), Hardhat
  project, tests, and deploy scripts targeting Base Sepolia (testnet) and Base mainnet.
- [`frontend/`](./frontend) — Next.js minting site with wallet connect (wagmi/viem).
- [`metadata/`](./metadata) — Placeholder token metadata scaffold and generator script.

## Quick start

### 1. Contract

```bash
cd contract
npm install
cp .env.example .env   # fill in DEPLOYER_PRIVATE_KEY, etc.
npm test                # run the test suite
npm run deploy:testnet  # deploy to Base Sepolia
```

See the [Contract](#contract) section below, or `contract/hardhat.config.js`
and `contract/scripts/deploy.js`, for details.

### 2. Metadata

Replace the placeholder art and traits before minting for real — see
[`metadata/README.md`](./metadata/README.md).

### 3. Frontend

```bash
cd frontend
npm install
cp .env.local.example .env.local   # set NEXT_PUBLIC_CONTRACT_ADDRESS after deploying
npm run dev
```

## Contract

`contract/contracts/TrashTalkStudioz.sol` is a standard OpenZeppelin-based
ERC-721 with:

- `mint(quantity)` — public payable mint, gated by an owner-controlled
  `mintOpen` flag, capped at `MAX_SUPPLY` (10,000) and `MAX_PER_WALLET` (10).
- `ownerMint(to, quantity)` — free mint for the team allocation, still capped
  at `MAX_SUPPLY`.
- ERC-2981 royalties, defaulting to whatever receiver/fee you pass the
  constructor (5% / 500 bps recommended), adjustable later via
  `setDefaultRoyalty`.
- `setMintOpen`, `setMintPrice`, `setBaseURI`, `withdraw` — owner-only admin
  functions.

Before deploying to mainnet: get the contract audited or at minimum have
another engineer review it, and test the full flow on Base Sepolia first.
