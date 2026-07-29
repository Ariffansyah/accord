import { Plus, TriangleAlert } from "lucide-react";
import { RequestTable } from "@/components/request-table";
import { RequestDetail } from "@/components/request-detail";
import {
  PageHeader,
  inputClass,
  labelClass,
  primaryButtonClass,
} from "@/components/page-header";
import { submitRequest } from "@/app/actions";
import { getProjects, getRecentRequests } from "@/lib/queries";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ request?: string }>;
}) {
  const [{ request: selectedId }, requests, projects] = await Promise.all([
    searchParams,
    getRecentRequests(),
    getProjects(),
  ]);

  const selected = requests.find((r) => r.id === selectedId);
  const flagged = requests.filter(
    (r) => r.verdict === "out_of_scope" && r.status === "pending",
  ).length;

  return (
    <>
      <main
        className={`min-w-0 flex-1 flex-col overflow-y-auto ${
          selected ? "hidden md:flex" : "flex"
        }`}
      >
        <PageHeader
          title="Recent Client Requests"
          subtitle="Every request is checked against the signed Statement of Work before it reaches your calendar."
        >
          {flagged > 0 && (
            <div className="flex shrink-0 items-center gap-2.5 rounded-lg bg-flag/10 px-3.5 py-2.5 ring-1 ring-flag/30 ring-inset">
              <TriangleAlert className="size-4 text-flag" strokeWidth={2.25} />
              <div className="text-right">
                <p className="text-sm leading-none font-semibold text-amber-900 tabular-nums">
                  {flagged}
                </p>
                <p className="mt-1 text-xs leading-none text-amber-800">
                  awaiting your decision
                </p>
              </div>
            </div>
          )}
        </PageHeader>

        <div className="space-y-6 px-4 py-5 md:px-8 md:py-6">
          {projects.length > 0 && (
            <details className="group rounded-xl border border-slate-200 bg-white shadow-xs">
              <summary className="flex cursor-pointer items-center gap-2 px-5 py-3.5 text-sm font-semibold select-none">
                <Plus className="size-4 text-slate-400 transition-transform group-open:rotate-45" />
                Log a request manually
              </summary>
              <form
                action={submitRequest}
                className="grid gap-4 border-t border-slate-200 p-5 md:grid-cols-[1fr_1fr]"
              >
                <div>
                  <label className={labelClass} htmlFor="project_id">
                    Project
                  </label>
                  <select
                    id="project_id"
                    name="project_id"
                    required
                    className={inputClass}
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.client_name})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass} htmlFor="client_name">
                    Requested by
                  </label>
                  <input
                    id="client_name"
                    name="client_name"
                    required
                    placeholder="Dana Whitfield"
                    className={inputClass}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className={labelClass} htmlFor="body">
                    Request
                  </label>
                  <textarea
                    id="body"
                    name="body"
                    required
                    rows={4}
                    placeholder="Paste the client's message verbatim…"
                    className={inputClass}
                  />
                </div>

                <div className="md:col-span-2">
                  <button type="submit" className={primaryButtonClass}>
                    Evaluate Against SOW
                  </button>
                </div>
              </form>
            </details>
          )}

          <RequestTable requests={requests} selectedId={selectedId} />
        </div>
      </main>

      {selected && <RequestDetail request={selected} />}
    </>
  );
}
