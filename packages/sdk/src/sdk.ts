/**
 * @stellar-multisig/sdk — Core SDK
 * Coordinates multi-signature transactions per SEP-0021
 */

import {
  Networks,
  TransactionBuilder,
  Transaction,
  FeeBumpTransaction,
  Keypair,
  Horizon,
} from "@stellar/stellar-sdk";

import type {
  MultisigProposal,
  ProposeOptions,
  CollectSignatureOptions,
  MultisigSDKConfig,
  SubmitResult,
  Network,
  SignerEntry,
} from "./types";

const HORIZON_URLS: Record<Network, string> = {
  mainnet: "https://horizon.stellar.org",
  testnet: "https://horizon-testnet.stellar.org",
  futurenet: "https://horizon-futurenet.stellar.org",
};

const PASSPHRASE: Record<Network, string> = {
  mainnet: Networks.PUBLIC,
  testnet: Networks.TESTNET,
  futurenet: Networks.FUTURENET,
};

function generateId(): string {
  // crypto.randomUUID available in Node 19+ and all modern browsers
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Fallback
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

function deriveStatus(proposal: Omit<MultisigProposal, "status">): MultisigProposal["status"] {
  if (proposal.txHash) return "submitted";
  if (proposal.error) return "failed";
  if (proposal.expiresAt && new Date(proposal.expiresAt) < new Date()) return "expired";
  if (proposal.currentWeight >= proposal.threshold) return "ready";
  if (proposal.signers.some((s) => s.hasSigned)) return "collecting";
  return "pending";
}

async function fetchSigners(
  sourceAccount: string,
  network: Network,
  horizonUrl?: string
): Promise<Pick<SignerEntry, "publicKey" | "weight">[]> {
  const url = horizonUrl ?? HORIZON_URLS[network];
  const server = new Horizon.Server(url);
  const account = await server.loadAccount(sourceAccount);
  return account.signers.map((s) => ({
    publicKey: s.key,
    weight: s.weight,
  }));
}

export class MultisigSDK {
  private config: MultisigSDKConfig;

  constructor(config: MultisigSDKConfig = {}) {
    this.config = {
      network: "testnet",
      ...config,
    };
  }

  /**
   * Create a new multi-sig proposal.
   * Stores the proposal via the API (off-chain) or Soroban (on-chain).
   *
   * @example
   * const proposal = await multisig.propose({
   *   transactionXdr: tx.toXDR(),
   *   description: "Q1 treasury distribution — 10,000 USDC to ops wallet",
   * });
   */
  async propose(options: ProposeOptions): Promise<MultisigProposal> {
    const network = options.network ?? this.config.network ?? "testnet";

    // Parse the XDR to extract the source account
    const tx = TransactionBuilder.fromXDR(
      options.transactionXdr,
      PASSPHRASE[network]
    );

    const sourceAccount =
      tx instanceof FeeBumpTransaction
        ? tx.feeSource
        : tx.source;

    // Fetch signers from Horizon if not provided
    const rawSigners =
      options.signers ??
      (await fetchSigners(sourceAccount, network, this.config.horizonUrl));

    // Determine the signing threshold from the account if not custom-provided
    const horizonUrl = this.config.horizonUrl ?? HORIZON_URLS[network];
    const server = new Horizon.Server(horizonUrl);
    const accountData = await server.loadAccount(sourceAccount);
    const threshold =
      accountData.thresholds.med_threshold ?? rawSigners.length;

    const signers: SignerEntry[] = rawSigners.map((s) => ({
      ...s,
      hasSigned: false,
    }));

    const now = new Date();
    const expiresAt = options.expiresIn
      ? new Date(now.getTime() + options.expiresIn * 1000).toISOString()
      : new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();

    const partial: Omit<MultisigProposal, "status"> = {
      id: generateId(),
      transactionXdr: options.transactionXdr,
      network,
      sourceAccount,
      description: options.description,
      threshold,
      signers,
      currentWeight: 0,
      createdAt: now.toISOString(),
      expiresAt,
    };

    const proposal: MultisigProposal = {
      ...partial,
      status: deriveStatus(partial),
    };

    // Persist via API
    if (this.config.apiUrl) {
      const res = await fetch(`${this.config.apiUrl}/proposals`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(proposal),
      });
      if (!res.ok) {
        throw new Error(`API error: ${res.status} ${await res.text()}`);
      }
      return res.json();
    }

    return proposal;
  }

  /**
   * Add a signature from a co-signer to a proposal.
   *
   * @example
   * const updated = await multisig.collectSignature({
   *   proposalId: proposal.id,
   *   signerPublicKey: freighterPublicKey,
   *   signedTransactionXdr: signedXdr,
   * });
   */
  async collectSignature(
    options: CollectSignatureOptions
  ): Promise<MultisigProposal> {
    if (!this.config.apiUrl) {
      throw new Error(
        "apiUrl must be configured to collect signatures remotely"
      );
    }

    const res = await fetch(
      `${this.config.apiUrl}/proposals/${options.proposalId}/signatures`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          signerPublicKey: options.signerPublicKey,
          signedTransactionXdr: options.signedTransactionXdr,
        }),
      }
    );

    if (!res.ok) {
      throw new Error(`API error: ${res.status} ${await res.text()}`);
    }

    return res.json();
  }

  /**
   * Check whether a proposal has collected enough weight to submit.
   *
   * @example
   * if (multisig.isReady(proposal)) {
   *   await multisig.submit(proposal);
   * }
   */
  isReady(proposal: MultisigProposal): boolean {
    return proposal.currentWeight >= proposal.threshold;
  }

  /**
   * Merge collected signatures and submit the transaction to Stellar.
   * Automatically merges all partial signatures into one envelope.
   *
   * @example
   * const result = await multisig.submit(proposal);
   * console.log(result.txHash);
   */
  async submit(proposal: MultisigProposal): Promise<SubmitResult> {
    if (!this.isReady(proposal)) {
      throw new Error(
        `Proposal ${proposal.id} is not ready — ` +
          `current weight ${proposal.currentWeight} < threshold ${proposal.threshold}`
      );
    }

    const network = proposal.network;
    const horizonUrl = this.config.horizonUrl ?? HORIZON_URLS[network];
    const server = new Horizon.Server(horizonUrl);

    // Merge all partial XDR signatures into the base transaction
    let tx = TransactionBuilder.fromXDR(
      proposal.transactionXdr,
      PASSPHRASE[network]
    ) as Transaction;

    for (const signer of proposal.signers) {
      if (signer.hasSigned && signer.signedTransactionXdr) {
        const signed = TransactionBuilder.fromXDR(
          signer.signedTransactionXdr,
          PASSPHRASE[network]
        ) as Transaction;
        for (const sig of signed.signatures) {
          tx.signatures.push(sig);
        }
      }
    }

    try {
      const result = await server.submitTransaction(tx);
      return {
        success: true,
        txHash: result.hash,
        resultXdr: result.result_xdr,
      };
    } catch (err: unknown) {
      const error = err instanceof Error ? err.message : String(err);
      return { success: false, error };
    }
  }

  /**
   * Fetch a proposal by ID from the API.
   */
  async getProposal(proposalId: string): Promise<MultisigProposal> {
    if (!this.config.apiUrl) {
      throw new Error("apiUrl must be configured to fetch proposals");
    }
    const res = await fetch(
      `${this.config.apiUrl}/proposals/${proposalId}`
    );
    if (!res.ok) {
      throw new Error(`Proposal not found: ${proposalId}`);
    }
    return res.json();
  }

  /**
   * List all proposals for a given source account.
   */
  async listProposals(sourceAccount: string): Promise<MultisigProposal[]> {
    if (!this.config.apiUrl) {
      throw new Error("apiUrl must be configured to list proposals");
    }
    const res = await fetch(
      `${this.config.apiUrl}/proposals?account=${sourceAccount}`
    );
    if (!res.ok) {
      throw new Error(`Failed to list proposals: ${res.status}`);
    }
    return res.json();
  }
}
