"use client";

import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";

interface Props {
  proposalId: string;
}

export function ShareLink({ proposalId }: Props) {
  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);

  const url =
    typeof window !== "undefined"
      ? `${window.location.origin}/proposal/${proposalId}`
      : `/proposal/${proposalId}`;

  const copy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-3">
      <span className="label">Share with co-signers</span>
      <div className="flex gap-2">
        <input
          readOnly
          value={url}
          className="input font-mono text-xs text-stellar-muted"
        />
        <button onClick={copy} className="btn-secondary text-sm px-4 shrink-0">
          {copied ? "Copied!" : "Copy"}
        </button>
        <button
          onClick={() => setShowQr(!showQr)}
          className="btn-ghost text-sm px-3 shrink-0"
        >
          QR
        </button>
      </div>

      {showQr && (
        <div className="flex justify-center p-4 bg-white rounded-xl">
          <QRCodeSVG value={url} size={180} />
        </div>
      )}
    </div>
  );
}
