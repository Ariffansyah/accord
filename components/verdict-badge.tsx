import { CircleCheck, Clock, TriangleAlert } from "lucide-react";
import type { Verdict } from "@/lib/types";

const STYLES = {
  in_scope: {
    label: "In Scope",
    icon: CircleCheck,
    className: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  },
  out_of_scope: {
    label: "Out of Scope",
    icon: TriangleAlert,
    className: "bg-flag/10 text-amber-700 ring-flag/40",
  },
  pending: {
    label: "Awaiting Review",
    icon: Clock,
    className: "bg-slate-100 text-slate-600 ring-slate-500/20",
  },
} as const;

export function VerdictBadge({ verdict }: { verdict: Verdict | null }) {
  const { label, icon: Icon, className } = STYLES[verdict ?? "pending"];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${className}`}
    >
      <Icon className="size-3.5" strokeWidth={2.25} />
      {label}
    </span>
  );
}
