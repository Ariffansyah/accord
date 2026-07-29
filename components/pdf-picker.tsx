"use client";

import { useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { FileCheck, Upload, X } from "lucide-react";
import { labelClass } from "@/components/page-header";

export function PdfPicker() {
  const [file, setFile] = useState<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { pending } = useFormStatus();

  function clear() {
    if (inputRef.current) inputRef.current.value = "";
    setFile(null);
  }

  return (
    <div>
      <label className={labelClass} htmlFor="pdf">
        Upload the signed PDF
      </label>

      <input
        ref={inputRef}
        id="pdf"
        name="pdf"
        type="file"
        accept="application/pdf,.pdf"
        disabled={pending}
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        className="sr-only"
      />

      {file ? (
        <div className="flex items-center gap-3 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-3.5">
          <FileCheck className="size-5 shrink-0 text-emerald-600" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-emerald-900">
              {file.name}
            </p>
            <p className="mt-0.5 text-xs text-emerald-700">
              {(file.size / 1024 / 1024).toFixed(2)} MB ready to index
            </p>
          </div>
          <button
            type="button"
            onClick={clear}
            disabled={pending}
            aria-label="Remove selected file"
            className="-m-1 rounded p-1 text-emerald-700 hover:bg-emerald-100"
          >
            <X className="size-4" />
          </button>
        </div>
      ) : (
        <label
          htmlFor="pdf"
          className="flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-slate-300 bg-slate-50/60 px-4 py-4 transition-colors hover:border-accord hover:bg-accord/5"
        >
          <Upload className="size-5 shrink-0 text-slate-400" />
          <span className="min-w-0 text-sm">
            <span className="font-medium">Choose a PDF</span>
            <span className="mt-0.5 block text-xs leading-relaxed text-slate-500">
              Accord reads the text and discards the file. Nothing is stored
              except the clauses themselves. 10 MB maximum.
            </span>
          </span>
        </label>
      )}
    </div>
  );
}
