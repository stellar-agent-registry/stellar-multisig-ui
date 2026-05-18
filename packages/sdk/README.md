# @stellar-multisig/sdk

TypeScript SDK for coordinating multi-signature transactions on Stellar, implementing the coordination layer described in [SEP-0021](https://github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0021.md).

## Installation

```bash
npm install @stellar-multisig/sdk
# or
pnpm add @stellar-multisig/sdk
```

## Quick Start

```ts
import { MultisigSDK } from '@stellar-multisig/sdk';
import { TransactionBuilder, Networks, Operation, Asset } from '@stellar/stellar-sdk';

const multisig = new MultisigSDK({
  apiUrl: 'https://your-app.vercel.app/api',
  network: 'testnet',
});

// 1. Build your transaction as usual
const account = await server.loadAccount(sourcePublicKey);
const tx = new TransactionBuilder(account, {
  fee: '100',
  networkPassphrase: Networks.TESTNET,
})
  .addOperation(Operation.payment({ destination, asset: Asset.native(), amount: '500' }))
  .setTimeout(0)
  .build();

// 2. Propose it — returns a shareable link
const proposal = await multisig.propose({
  transactionXdr: tx.toXDR(),
  description: 'Pay 500 XLM to contractor for Q1 work',
});

console.log(`Share this link: https://your-app.vercel.app/proposal/${proposal.id}`);

// 3. Each signer connects Freighter and signs (handled by the UI)
// 4. Collect signatures as they come in
const updated = await multisig.collectSignature({
  proposalId: proposal.id,
  signerPublicKey: 'GABC...',
  signedTransactionXdr: signedXdr,
});

// 5. Check readiness and submit
if (multisig.isReady(updated)) {
  const result = await multisig.submit(updated);
  console.log('Submitted!', result.txHash);
}
```

## API Reference

### `new MultisigSDK(config)`

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `apiUrl` | `string` | — | Base URL of your deployed app API |
| `network` | `'mainnet' \| 'testnet' \| 'futurenet'` | `'testnet'` | Default Stellar network |
| `horizonUrl` | `string` | Auto | Override Horizon endpoint |
| `sorobanRpcUrl` | `string` | — | Soroban RPC for on-chain mode |

### `multisig.propose(options)` → `Promise<MultisigProposal>`

Creates a new multi-sig proposal. Fetches account signers and threshold from Horizon automatically.

### `multisig.collectSignature(options)` → `Promise<MultisigProposal>`

Adds a co-signer's signature to an existing proposal.

### `multisig.isReady(proposal)` → `boolean`

Returns `true` when accumulated signer weight meets or exceeds the account threshold.

### `multisig.submit(proposal)` → `Promise<SubmitResult>`

Merges all partial signatures and submits to Stellar Horizon.

### `multisig.getProposal(id)` → `Promise<MultisigProposal>`

Fetches current state of a proposal from the API.

### `multisig.listProposals(sourceAccount)` → `Promise<MultisigProposal[]>`

Lists all proposals for a given Stellar account.

## License

MIT
