import { NextRequest, NextResponse } from "next/server";
import { getProposal } from "@/lib/proposal-store";

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const proposal = getProposal(params.id);

  if (!proposal) {
    return NextResponse.json(
      { error: `Proposal ${params.id} not found` },
      { status: 404 }
    );
  }

  return NextResponse.json(proposal);
}
