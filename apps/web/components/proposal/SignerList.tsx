import type { SignerEntry } from "@stellar-multisig/sdk";
import clsx from "clsx";

function truncate(key: string) {
  return `${key.slice(0, 8)}...${key.slice(-6)}`;
}

interface Props {
  signers: SignerEntry[];
  threshold: number;
  currentWeight: number;
}

export function SignerList({ signers, threshold, currentWeight }: Props) {
  const progress = Math.min((currentWeight / threshold) * 100, 100);

  return (
    <div className="space-y-4">
      {/* Weight progress */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <span className="label">Signature weight</span>
          <span className="font-mono text-xs text-stellar-muted">
            {currentWeight} / {threshold} required
          </span>
        </div>
        <div className="h-1.5 bg-stellar-dark rounded-full overflow-hidden">
          <div
            className="h-full bg-stellar-accent transition-all duration-500 rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Signer rows */}
      <div className="space-y-2">
        {signers.map((signer) => (
          <div
            key={signer.publicKey}
            className={clsx(
              "flex items-center justify-between p-3 rounded-lg border transition-colors",
              signer.hasSigned
                ? "bg-green-500/5 border-green-500/20"
                : "bg-stellar-dark border-stellar-border"
            )}
          >
            <div className="flex items-center gap-3">
              <div
                className={clsx(
                  "w-2 h-2 rounded-full shrink-0",
                  signer.hasSigned ? "bg-green-400" : "bg-stellar-muted"
                )}
              />
              <div>
                <div className="font-mono text-xs text-stellar-text">
                  {truncate(signer.publicKey)}
                </div>
                {signer.hasSigned && signer.signedAt && (
                  <div className="text-xs text-stellar-muted mt-0.5">
                    Signed {new Date(signer.signedAt).toLocaleString()}
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-stellar-muted">
                w:{signer.weight}
              </span>
              {signer.hasSigned ? (
                <span className="text-green-400 text-xs">✓</span>
              ) : (
                <span className="text-stellar-muted text-xs">○</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
