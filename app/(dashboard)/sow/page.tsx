import { FileText, Trash2, Upload } from "lucide-react";
import {
  PageHeader,
  Card,
  inputClass,
  labelClass,
  primaryButtonClass,
} from "@/components/page-header";
import { createProject, deleteProject, ingestSow } from "@/app/actions";
import { supabase } from "@/lib/supabase";
import { getProjects } from "@/lib/queries";

async function getChunkCounts(): Promise<Record<string, number>> {
  const { data, error } = await supabase
    .from("sow_chunks")
    .select("project_id");
  if (error) throw new Error(`Could not count SOW chunks: ${error.message}`);

  const counts: Record<string, number> = {};
  for (const { project_id } of data ?? []) {
    counts[project_id] = (counts[project_id] ?? 0) + 1;
  }
  return counts;
}

export default async function SowLibraryPage() {
  const [projects, counts] = await Promise.all([
    getProjects(),
    getChunkCounts(),
  ]);

  const indexed = projects.filter((p) => counts[p.id]).length;

  return (
    <main className="flex min-w-0 flex-1 flex-col overflow-y-auto">
      <PageHeader
        title="SOW Library"
        subtitle="The contracts Accord judges against. A request is scored only on what lives here."
      >
        <div className="shrink-0 text-right">
          <p className="text-xs text-slate-500">Contracts indexed</p>
          <p className="text-lg font-semibold tracking-tight tabular-nums">
            {indexed} of {projects.length}
          </p>
        </div>
      </PageHeader>

      <div className="grid gap-6 px-4 py-5 md:px-8 md:py-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Card title="Add a Statement of Work">
            <form action={ingestSow} className="space-y-5">
              <div>
                <label className={labelClass} htmlFor="project_id">
                  Project
                </label>
                <select
                  id="project_id"
                  name="project_id"
                  required
                  disabled={!projects.length}
                  className={inputClass}
                >
                  {projects.length ? (
                    projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.client_name})
                      </option>
                    ))
                  ) : (
                    <option value="">Create a project first</option>
                  )}
                </select>
              </div>

              <div>
                <label className={labelClass} htmlFor="pdf">
                  Upload the signed PDF
                </label>
                <label
                  htmlFor="pdf"
                  className="flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-slate-300 bg-slate-50/60 px-4 py-4 transition-colors hover:border-accord hover:bg-accord/5"
                >
                  <Upload className="size-5 shrink-0 text-slate-400" />
                  <span className="min-w-0 text-sm">
                    <span className="font-medium">Choose a PDF</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-slate-500">
                      Accord reads the text and discards the file. Nothing is
                      stored except the clauses themselves. 10 MB maximum.
                    </span>
                  </span>
                  <input
                    id="pdf"
                    name="pdf"
                    type="file"
                    accept="application/pdf"
                    className="sr-only"
                  />
                </label>
              </div>

              <div className="flex items-center gap-3">
                <span className="h-px flex-1 bg-slate-200" />
                <span className="text-xs font-medium text-slate-400 uppercase">
                  or paste it
                </span>
                <span className="h-px flex-1 bg-slate-200" />
              </div>

              <div>
                <label className={labelClass} htmlFor="body">
                  SOW text
                </label>
                <textarea
                  id="body"
                  name="body"
                  rows={10}
                  placeholder="Paste the full signed scope of work. Leave a blank line between clauses. Accord splits on those breaks and quotes them back to you word for word."
                  className={`${inputClass} resize-y font-mono text-xs leading-relaxed`}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-4">
                <label className="flex items-center gap-2 text-sm text-slate-600">
                  <input
                    type="checkbox"
                    name="replace"
                    defaultChecked
                    className="size-4 rounded border-slate-300 text-accord focus:ring-accord"
                  />
                  Replace this project&apos;s existing SOW
                </label>
                <button
                  type="submit"
                  disabled={!projects.length}
                  className={primaryButtonClass}
                >
                  Index Contract
                </button>
              </div>
            </form>
          </Card>

          <Card title="Indexed Projects">
            {projects.length ? (
              <ul className="divide-y divide-slate-100">
                {projects.map((p) => {
                  const count = counts[p.id] ?? 0;
                  return (
                    <li
                      key={p.id}
                      className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{p.name}</p>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {p.client_name}
                          {p.client_email ? ` · ${p.client_email}` : ""}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${
                            count
                              ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
                              : "bg-flag/10 text-amber-700 ring-flag/40"
                          }`}
                        >
                          <FileText className="size-3.5" />
                          {count ? `${count} clauses` : "No SOW"}
                        </span>

                        <form action={deleteProject}>
                          <input type="hidden" name="id" value={p.id} />
                          <button
                            type="submit"
                            aria-label={`Delete ${p.name}`}
                            className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </form>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-sm text-slate-500">
                No projects yet. Create one to start indexing contracts.
              </p>
            )}
          </Card>
        </div>

        <Card title="New Project">
          <form action={createProject} className="space-y-4">
            <div>
              <label className={labelClass} htmlFor="name">
                Project name
              </label>
              <input
                id="name"
                name="name"
                required
                placeholder="Website Redesign"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="client_name">
                Client
              </label>
              <input
                id="client_name"
                name="client_name"
                required
                placeholder="Whitfield &amp; Co."
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="client_email">
                Client email
              </label>
              <input
                id="client_email"
                name="client_email"
                type="email"
                placeholder="dana@whitfield.co"
                className={inputClass}
              />
            </div>

            <button type="submit" className={`${primaryButtonClass} w-full`}>
              Create Project
            </button>
          </form>

          <p className="mt-5 border-t border-slate-200 pt-4 text-xs leading-relaxed text-slate-500">
            Deleting a project also removes its SOW clauses and every change
            request filed against it.
          </p>
        </Card>
      </div>
    </main>
  );
}
