import { NextRequest, NextResponse } from "next/server";
import type { MultisigProposal } from "@stellar-multisig/sdk";
import {
  storeProposal,
  listProposalsByAccount,
  listAllProposals,
} from "@/lib/proposal-store";

export async function POST(request: NextRequest) {
  try {
    const proposal: MultisigProposal = await request.json();

    if (!proposal.id || !proposal.transactionXdr || !proposal.sourceAccount) {
      return NextResponse.json(
        { error: "Missing required fields: id, transactionXdr, sourceAccount" },
        { status: 400 }
      );
    }

    storeProposal(proposal);

    return NextResponse.json(proposal, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 }
    );
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const account = searchParams.get("account");

  const proposals = account
    ? listProposalsByAccount(account)
    : listAllProposals();

  return NextResponse.json(proposals);
}
