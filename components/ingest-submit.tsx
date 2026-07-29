"use client";

import { useFormStatus } from "react-dom";
import { LoaderCircle } from "lucide-react";
import { primaryButtonClass } from "@/components/page-header";

export function IngestSubmit({ disabled }: { disabled?: boolean }) {
  const { pending } = useFormStatus();

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-4">
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            name="replace"
            defaultChecked
            disabled={pending}
            className="size-4 rounded border-slate-300 text-accord focus:ring-accord"
          />
          Replace this project&apos;s existing SOW
        </label>

        <button
          type="submit"
          disabled={disabled || pending}
          className={primaryButtonClass}
        >
          {pending && <LoaderCircle className="size-4 animate-spin" />}
          {pending ? "Indexing" : "Index Contract"}
        </button>
      </div>

      {pending && (
        <div role="status" aria-live="polite" className="space-y-2">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div className="animate-indeterminate h-full w-1/3 rounded-full bg-accord" />
          </div>
          <p className="text-xs leading-relaxed text-slate-500">
            Reading the contract, splitting it into clauses, and building the
            search index. A long SOW can take up to a minute. Leave this page
            open.
          </p>
        </div>
      )}
    </>
  );
}
