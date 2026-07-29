import Link from "next/link";
import { FileText, Mail, ShieldCheck, X } from "lucide-react";
import { decideRequest, draftReply } from "@/app/actions";
import { VerdictBadge } from "@/components/verdict-badge";
import {
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/page-header";
import type { ChangeRequest } from "@/lib/types";

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-slate-200 px-4 py-5 md:px-6">
      <h3 className="text-xs font-medium tracking-wide text-slate-500 uppercase">
        {title}
      </h3>
      <div className="mt-2.5 text-sm text-slate-700">{children}</div>
    </section>
  );
}

export function RequestDetail({ request }: { request: ChangeRequest }) {
  const outOfScope = request.verdict === "out_of_scope";
  const decided = request.status !== "pending";

  return (
    <aside className="flex w-full shrink-0 flex-col overflow-y-auto border-slate-200 bg-white md:w-[26rem] md:border-l">
      <header className="flex items-start justify-between gap-4 px-4 py-5 md:px-6">
        <div>
          <p className="text-sm font-semibold">{request.client_name}</p>
          <p className="mt-0.5 text-xs text-slate-500">
            {request.projects?.name ?? "Unassigned project"}
          </p>
        </div>
        <Link
          href="/"
          scroll={false}
          aria-label="Close detail pane"
          className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-charcoal"
        >
          <X className="size-4" />
        </Link>
      </header>

      <Section title="Client Request">
        <p className="whitespace-pre-wrap">{request.body}</p>
      </Section>

      <Section title="Scope Analysis">
        <div className="flex items-center gap-3">
          <VerdictBadge verdict={request.verdict} />
          {request.confidence !== null && (
            <span className="text-xs text-slate-500">
              {Math.round(request.confidence * 100)}% confidence
            </span>
          )}
        </div>

        {request.rationale && (
          <p
            className={`mt-3 rounded-md p-3 text-sm leading-relaxed ${
              outOfScope
                ? "bg-flag/10 text-amber-900 ring-1 ring-flag/30 ring-inset"
                : "bg-slate-50 text-slate-700"
            }`}
          >
            {request.rationale}
          </p>
        )}

        {outOfScope && request.estimated_hours ? (
          <p className="mt-3 text-xs text-slate-500">
            Estimated additional effort:{" "}
            <span className="font-medium text-charcoal">
              {request.estimated_hours} hours
            </span>
          </p>
        ) : null}
      </Section>

      {request.cited_chunks?.length ? (
        <Section title="Cited SOW Clauses">
          <ul className="space-y-2.5">
            {request.cited_chunks.map((chunk, i) => (
              <li
                key={i}
                className="border-l-2 border-slate-200 pl-3 text-xs leading-relaxed text-slate-600 italic"
              >
                <FileText className="mr-1.5 inline size-3 text-slate-400" />
                {chunk}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {decided && (
        <Section title="Client Reply">
          {request.reply_draft ? (
            <>
              <p className="mb-2 text-xs text-slate-500">
                Nothing is sent from Accord. The button opens this in your mail
                client, where you can edit it before sending.
              </p>
              <textarea
                readOnly
                rows={10}
                value={request.reply_draft}
                aria-label="Drafted client reply"
                className="w-full resize-y rounded-lg border border-slate-300 bg-slate-50 p-3 font-mono text-xs leading-relaxed"
              />
              <a
                href={`mailto:${request.projects?.client_email ?? ""}?subject=${encodeURIComponent(
                  `Re: ${request.projects?.name ?? "your request"}`,
                )}&body=${encodeURIComponent(request.reply_draft)}`}
                className={`mt-3 ${primaryButtonClass}`}
              >
                <Mail className="size-4" />
                Open in Mail Client
              </a>
              {!request.projects?.client_email && (
                <p className="mt-2 text-xs text-slate-500">
                  No client email on this project, so the draft opens with an
                  empty recipient. Add one in the SOW Library.
                </p>
              )}
            </>
          ) : (
            <form action={draftReply}>
              <input type="hidden" name="id" value={request.id} />
              <button type="submit" className={secondaryButtonClass}>
                <Mail className="size-4 text-slate-400" />
                Draft Client Reply
              </button>
            </form>
          )}
        </Section>
      )}

      <footer className="mt-auto border-t border-slate-200 px-4 py-5 md:px-6">
        {decided ? (
          <p className="flex items-center gap-2 text-sm font-medium text-slate-600">
            <ShieldCheck className="size-4 text-accord" />
            Request {request.status}
          </p>
        ) : (
          <form action={decideRequest} className="space-y-2">
            <input type="hidden" name="id" value={request.id} />
            <button
              type="submit"
              name="status"
              value="approved"
              className={`w-full ${primaryButtonClass} py-2.5`}
            >
              {outOfScope
                ? "Approve & Generate Addendum"
                : "Approve & Schedule Work"}
            </button>
            <button
              type="submit"
              name="status"
              value="declined"
              className="w-full rounded-lg px-4 py-2 text-sm font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-charcoal"
            >
              Decline
            </button>
          </form>
        )}
      </footer>
    </aside>
  );
}
