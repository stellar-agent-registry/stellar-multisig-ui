# Contributing to stellar-multisig-ui

Thank you for contributing to the first open-source Stellar multi-sig coordinator.

## Development Setup

```bash
# Prerequisites: Node.js 18+, pnpm 8+
git clone https://github.com/stellar-multisig-ui/stellar-multisig-ui
cd stellar-multisig-ui
pnpm install
pnpm dev
```

The web app runs at http://localhost:3000.

## Project Structure

- `apps/web` — Next.js 14 web application
- `packages/sdk` — `@stellar-multisig/sdk` TypeScript SDK

## Pull Request Guidelines

1. Fork the repo and create your branch from `main`
2. If you've added code that should be tested, add tests
3. Ensure `pnpm lint` and `pnpm build` pass
4. Open a pull request against `main`

## Issue Labels

- `good first issue` — great for newcomers
- `help wanted` — community contributions welcome
- `sdk` — relates to the TypeScript SDK
- `ui` — relates to the web app
- `soroban` — Soroban/on-chain coordination
- `bug` — something is broken
- `enhancement` — new feature

## Code Style

- TypeScript strict mode — no `any`
- Functional components in React
- Named exports (not default for components)
- Descriptive variable names over comments

## Commit Convention

```
feat: add Soroban on-chain coordination
fix: signature merge failing with FeeBump transactions
docs: update SDK README with listProposals example
chore: bump stellar-sdk to 12.1
```

## Community

Discuss on the [Stellar Dev Discord](https://discord.gg/stellar) in `#multisig-ui`.
