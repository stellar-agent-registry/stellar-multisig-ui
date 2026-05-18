import type { ProposalStatus } from "@stellar-multisig/sdk";
import clsx from "clsx";

const STATUS_CONFIG: Record<
  ProposalStatus,
  { label: string; dot: string; badge: string }
> = {
  pending: {
    label: "Pending",
    dot: "bg-stellar-muted",
    badge: "badge-pending",
  },
  collecting: {
    label: "Collecting",
    dot: "bg-yellow-400 animate-pulse",
    badge: "badge-collecting",
  },
  ready: {
    label: "Ready",
    dot: "bg-green-400 animate-pulse",
    badge: "badge-ready",
  },
  submitted: {
    label: "Submitted",
    dot: "bg-stellar-accent",
    badge: "badge-submitted",
  },
  failed: {
    label: "Failed",
    dot: "bg-red-400",
    badge: "badge-failed",
  },
  expired: {
    label: "Expired",
    dot: "bg-stellar-muted",
    badge: "badge-expired",
  },
};

interface Props {
  status: ProposalStatus;
  className?: string;
}

export function StatusBadge({ status, className }: Props) {
  const config = STATUS_CONFIG[status];
  return (
    <span className={clsx(config.badge, className)}>
      <span className={clsx("w-1.5 h-1.5 rounded-full", config.dot)} />
      {config.label}
    </span>
  );
}
