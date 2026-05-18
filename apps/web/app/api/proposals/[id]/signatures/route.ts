import { NextRequest, NextResponse } from "next/server";
import { getProposal, updateProposal } from "@/lib/proposal-store";
import type { MultisigProposal } from "@stellar-multisig/sdk";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const proposal = getProposal(params.id);

  if (!proposal) {
    return NextResponse.json(
      { error: `Proposal ${params.id} not found` },
      { status: 404 }
    );
  }

  if (proposal.status === "submitted" || proposal.status === "expired") {
    return NextResponse.json(
      { error: `Proposal is ${proposal.status} and cannot accept new signatures` },
      { status: 409 }
    );
  }

  const { signerPublicKey, signedTransactionXdr } = await request.json();

  if (!signerPublicKey || !signedTransactionXdr) {
    return NextResponse.json(
      { error: "Missing signerPublicKey or signedTransactionXdr" },
      { status: 400 }
    );
  }

  const signerIndex = proposal.signers.findIndex(
    (s) => s.publicKey === signerPublicKey
  );

  if (signerIndex === -1) {
    return NextResponse.json(
      { error: `${signerPublicKey} is not a registered signer for this proposal` },
      { status: 403 }
    );
  }

  if (proposal.signers[signerIndex].hasSigned) {
    return NextResponse.json(
      { error: "This signer has already signed" },
      { status: 409 }
    );
  }

  // Update the signer entry
  const updatedSigners = [...proposal.signers];
  updatedSigners[signerIndex] = {
    ...updatedSigners[signerIndex],
    hasSigned: true,
    signedAt: new Date().toISOString(),
    signedTransactionXdr,
  };

  const currentWeight = updatedSigners
    .filter((s) => s.hasSigned)
    .reduce((acc, s) => acc + s.weight, 0);

  const isReady = currentWeight >= proposal.threshold;

  const updated: MultisigProposal = {
    ...proposal,
    signers: updatedSigners,
    currentWeight,
    status: isReady ? "ready" : "collecting",
  };

  updateProposal(updated);

  return NextResponse.json(updated);
}
