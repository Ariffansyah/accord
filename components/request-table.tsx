import Link from "next/link";
import { ChevronRight, Inbox } from "lucide-react";
import { VerdictBadge } from "@/components/verdict-badge";
import type { ChangeRequest } from "@/lib/types";

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

export function RequestTable({
  requests,
  selectedId,
}: {
  requests: ChangeRequest[];
  selectedId?: string;
}) {
  if (!requests.length) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-20 text-center">
        <Inbox className="size-7 text-slate-300" strokeWidth={1.5} />
        <p className="mt-1 text-sm font-medium">No client requests yet</p>
        <p className="max-w-sm text-xs leading-relaxed text-slate-500">
          Log one above, or post it to{" "}
          <code className="rounded bg-slate-100 px-1 py-0.5 font-mono">
            /api/evaluate-scope
          </code>{" "}
          from your inbox automation.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
      <table className="w-full min-w-[44rem] border-collapse text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50/80">
          <tr className="text-xs font-medium tracking-wide text-slate-500 uppercase">
            <th scope="col" className="px-5 py-3">
              Client
            </th>
            <th scope="col" className="px-5 py-3">
              Request
            </th>
            <th scope="col" className="px-5 py-3">
              Assessment
            </th>
            <th scope="col" className="px-5 py-3 text-right">
              Received
            </th>
            <th scope="col" className="w-10 px-5 py-3">
              <span className="sr-only">Open</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {requests.map((r) => {
            const selected = r.id === selectedId;
            return (
              <tr
                key={r.id}
                className={
                  selected
                    ? "bg-accord/[0.05] ring-1 ring-accord/20 ring-inset"
                    : "transition-colors hover:bg-slate-50"
                }
              >
                <td className="px-5 py-3.5 align-top">
                  <Link
                    href={`/?request=${r.id}`}
                    scroll={false}
                    className="font-medium hover:text-accord hover:underline"
                  >
                    {r.client_name}
                  </Link>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {r.projects?.name ?? "No project"}
                  </p>
                </td>
                <td className="max-w-md px-5 py-3.5 align-top">
                  <p className="line-clamp-2 leading-relaxed text-slate-600">
                    {r.body}
                  </p>
                </td>
                <td className="px-5 py-3.5 align-top">
                  <VerdictBadge verdict={r.verdict} />
                  {r.status !== "pending" && (
                    <p className="mt-1 text-xs text-slate-400 capitalize">
                      {r.status}
                    </p>
                  )}
                </td>
                <td className="px-5 py-3.5 text-right align-top whitespace-nowrap text-slate-500">
                  {dateFormat.format(new Date(r.created_at))}
                </td>
                <td className="px-5 py-3.5 align-top">
                  <Link
                    href={`/?request=${r.id}`}
                    scroll={false}
                    aria-label={`Open request from ${r.client_name}`}
                    className="block rounded-md p-1 text-slate-300 hover:bg-slate-100 hover:text-charcoal"
                  >
                    <ChevronRight className="size-4" />
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
