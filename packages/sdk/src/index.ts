/**
 * @stellar-multisig/sdk
 *
 * TypeScript SDK for coordinating multi-signature transactions on Stellar.
 * Implements the coordination layer described in SEP-0021.
 *
 * @example
 * ```ts
 * import { MultisigSDK } from '@stellar-multisig/sdk';
 *
 * const multisig = new MultisigSDK({ apiUrl: 'https://your-app.vercel.app/api' });
 *
 * // Create a proposal
 * const proposal = await multisig.propose({
 *   transactionXdr: tx.toXDR(),
 *   description: 'Pay 500 XLM to contractor',
 * });
 *
 * // After co-signers sign...
 * if (multisig.isReady(proposal)) {
 *   const result = await multisig.submit(proposal);
 * }
 * ```
 */

export { MultisigSDK } from "./sdk";
export type {
  MultisigProposal,
  ProposeOptions,
  CollectSignatureOptions,
  MultisigSDKConfig,
  SubmitResult,
  SignerEntry,
  Network,
  ProposalStatus,
} from "./types";
