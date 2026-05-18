/**
 * @stellar-multisig/sdk — Type Definitions
 * Implements SEP-0021 coordination layer for Stellar multi-signature transactions
 */

export type Network = "mainnet" | "testnet" | "futurenet";

export type ProposalStatus =
  | "pending"
  | "collecting"
  | "ready"
  | "submitted"
  | "failed"
  | "expired";

export interface SignerEntry {
  /** Stellar public key (G...) */
  publicKey: string;
  /** Signer weight as configured on the source account */
  weight: number;
  /** Whether this signer has already signed */
  hasSigned: boolean;
  /** ISO timestamp of when they signed */
  signedAt?: string;
  /** The raw XDR signature (base64) */
  signatureXdr?: string;
}

export interface MultisigProposal {
  /** Unique proposal ID (uuid-v4) */
  id: string;
  /** Base64-encoded XDR of the unsigned transaction envelope */
  transactionXdr: string;
  /** Network this proposal lives on */
  network: Network;
  /** Source account (the multisig account) */
  sourceAccount: string;
  /** Human-readable description of what this transaction does */
  description: string;
  /** Minimum total weight needed to authorise the transaction */
  threshold: number;
  /** All required signers */
  signers: SignerEntry[];
  /** Current accumulated weight of collected signatures */
  currentWeight: number;
  /** Derived status */
  status: ProposalStatus;
  /** ISO timestamp */
  createdAt: string;
  /** ISO timestamp — null means no expiry */
  expiresAt: string | null;
  /** Soroban contract address if using on-chain storage */
  sorobanContractId?: string;
  /** Stellar transaction hash after submission */
  txHash?: string;
  /** Error message if submission failed */
  error?: string;
}

export interface ProposeOptions {
  /** Base64 XDR of the transaction envelope (unsigned or partially signed) */
  transactionXdr: string;
  /** Network to post to */
  network?: Network;
  /** Human-readable purpose of this transaction */
  description: string;
  /** Required signers. If omitted, the SDK fetches them from the network. */
  signers?: Pick<SignerEntry, "publicKey" | "weight">[];
  /** Expiry in seconds from now. Default: 7 days */
  expiresIn?: number;
  /** Use Soroban on-chain coordination instead of API */
  useSoroban?: boolean;
}

export interface CollectSignatureOptions {
  proposalId: string;
  /** Public key of the signer */
  signerPublicKey: string;
  /** Base64 XDR of the fully-signed transaction envelope from this signer */
  signedTransactionXdr: string;
}

export interface MultisigSDKConfig {
  /** Your backend API base URL (for off-chain mode) */
  apiUrl?: string;
  /** Soroban RPC URL (for on-chain mode) */
  sorobanRpcUrl?: string;
  /** Horizon URL override */
  horizonUrl?: string;
  /** Default network */
  network?: Network;
}

export interface SubmitResult {
  success: boolean;
  txHash?: string;
  resultXdr?: string;
  error?: string;
}
