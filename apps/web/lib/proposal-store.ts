/**
 * Proposal store — in-memory for development, swap for a real DB in production.
 * In production, use Vercel KV, Upstash Redis, or Supabase.
 */

import type { MultisigProposal } from "@stellar-multisig/sdk";

// In-memory store (replace with KV in production)
const proposals = new Map<string, MultisigProposal>();

export function storeProposal(proposal: MultisigProposal): void {
  proposals.set(proposal.id, proposal);
}

export function getProposal(id: string): MultisigProposal | undefined {
  return proposals.get(id);
}

export function updateProposal(proposal: MultisigProposal): void {
  proposals.set(proposal.id, proposal);
}

export function listProposalsByAccount(account: string): MultisigProposal[] {
  return Array.from(proposals.values()).filter(
    (p) => p.sourceAccount === account
  );
}

export function listAllProposals(): MultisigProposal[] {
  return Array.from(proposals.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}
