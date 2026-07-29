import { CircleCheck, Receipt } from "lucide-react";
import { PageHeader, Card, primaryButtonClass } from "@/components/page-header";
import { markInvoiced } from "@/app/actions";
import { getBillableWork, getSettings } from "@/lib/queries";
import type { ChangeRequest } from "@/lib/types";

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

type Group = {
  projectName: string;
  clientName: string;
  items: ChangeRequest[];
  hours: number;
  outstanding: boolean;
};

function groupByProject(work: ChangeRequest[]): Group[] {
  const groups = new Map<string, Group>();

  for (const item of work) {
    let group = groups.get(item.project_id);
    if (!group) {
      group = {
        projectName: item.projects?.name ?? "Unassigned project",
        clientName: item.client_name,
        items: [],
        hours: 0,
        outstanding: false,
      };
      groups.set(item.project_id, group);
    }
    group.items.push(item);
    group.hours += item.estimated_hours ?? 0;
    if (!item.invoiced_at) group.outstanding = true;
  }

  return [...groups.values()];
}

export default async function InvoicesPage() {
  const [work, settings] = await Promise.all([
    getBillableWork(),
    getSettings(),
  ]);

  const money = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: settings.currency || "USD",
  });

  const groups = groupByProject(work);
  const outstanding = work
    .filter((w) => !w.invoiced_at)
    .reduce((sum, w) => sum + (w.estimated_hours ?? 0), 0);

  return (
    <main className="flex min-w-0 flex-1 flex-col overflow-y-auto">
      <PageHeader
        title="Invoices"
        subtitle="Scope creep you approved, priced at your rate. There is no separate ledger; this is built from your own decisions."
      >
        <div className="shrink-0 text-right">
          <p className="text-xs text-slate-500">Uninvoiced</p>
          <p className="text-lg font-semibold tracking-tight">
            {money.format(outstanding * settings.hourly_rate)}
          </p>
        </div>
      </PageHeader>

      <div className="space-y-6 px-4 py-5 md:px-8 md:py-6">
        {settings.hourly_rate === 0 && (
          <div className="rounded-md bg-flag/10 px-4 py-3 text-sm text-amber-900 ring-1 ring-flag/30 ring-inset">
            Your hourly rate is unset, so every total below reads as zero. Set
            it in Settings.
          </div>
        )}

        {groups.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-lg border border-slate-200 bg-white px-6 py-16 text-center">
            <Receipt className="size-6 text-slate-300" strokeWidth={1.75} />
            <p className="text-sm font-medium">Nothing billable yet</p>
            <p className="text-xs text-slate-500">
              Approve an out-of-scope request and it lands here automatically.
            </p>
          </div>
        ) : (
          groups.map((group) => (
            <Card key={group.projectName + group.clientName}>
              <div className="mb-4 flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-sm font-semibold">{group.projectName}</h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {group.clientName} · {group.items.length} line item
                    {group.items.length === 1 ? "" : "s"}
                  </p>
                </div>

                {group.outstanding ? (
                  <form action={markInvoiced}>
                    <input
                      type="hidden"
                      name="project_id"
                      value={group.items[0].project_id}
                    />
                    <button type="submit" className={primaryButtonClass}>
                      Mark Invoiced
                    </button>
                  </form>
                ) : (
                  <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                    <CircleCheck className="size-4" />
                    Invoiced
                  </span>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
                  <thead className="border-b border-slate-200">
                    <tr className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                      <th scope="col" className="pb-2">
                        Work
                      </th>
                      <th scope="col" className="pb-2 text-right">
                        Hours
                      </th>
                      <th scope="col" className="pb-2 text-right">
                        Amount
                      </th>
                      <th scope="col" className="pb-2 text-right">
                        Approved
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {group.items.map((item) => (
                      <tr key={item.id}>
                        <td className="max-w-lg py-2.5 pr-4">
                          <p className="line-clamp-2 text-slate-700">
                            {item.body}
                          </p>
                          {item.invoiced_at && (
                            <span className="text-xs text-slate-400">
                              Invoiced{" "}
                              {dateFormat.format(new Date(item.invoiced_at))}
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 text-right whitespace-nowrap tabular-nums">
                          {(item.estimated_hours ?? 0).toFixed(2)}
                        </td>
                        <td className="py-2.5 text-right whitespace-nowrap tabular-nums">
                          {money.format(
                            (item.estimated_hours ?? 0) * settings.hourly_rate,
                          )}
                        </td>
                        <td className="py-2.5 text-right whitespace-nowrap text-slate-500">
                          {dateFormat.format(new Date(item.created_at))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-slate-200 font-semibold">
                      <td className="pt-3">
                        Total at {money.format(settings.hourly_rate)}/hr
                      </td>
                      <td className="pt-3 text-right tabular-nums">
                        {group.hours.toFixed(2)}
                      </td>
                      <td className="pt-3 text-right tabular-nums">
                        {money.format(group.hours * settings.hourly_rate)}
                      </td>
                      <td />
                    </tr>
                  </tfoot>
                </table>
              </div>
            </Card>
          ))
        )}
      </div>
    </main>
  );
}
