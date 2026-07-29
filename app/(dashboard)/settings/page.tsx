import Link from "next/link";
import { CircleCheck, X } from "lucide-react";
import {
  PageHeader,
  Card,
  inputClass,
  labelClass,
  primaryButtonClass,
} from "@/components/page-header";
import { saveSettings } from "@/app/actions";
import { getSettings } from "@/lib/queries";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const [{ saved }, settings] = await Promise.all([
    searchParams,
    getSettings(),
  ]);

  return (
    <main className="flex min-w-0 flex-1 flex-col overflow-y-auto">
      <PageHeader
        title="Settings"
        subtitle="Your billing identity. These values appear on every quote and reply Accord prepares."
      />

      <div className="mx-auto w-full max-w-2xl px-4 py-6 md:px-8 md:py-8">
        {saved && (
          <div
            role="status"
            className="mb-5 flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
          >
            <CircleCheck className="mt-px size-4 shrink-0 text-emerald-600" />
            <p className="flex-1 leading-relaxed">
              Settings saved. New quotes and invoices use these values from now
              on.
            </p>
            <Link
              href="/settings"
              aria-label="Dismiss notification"
              className="-m-1 rounded p-1 text-emerald-700 hover:bg-emerald-100"
            >
              <X className="size-4" />
            </Link>
          </div>
        )}

        <Card title="Billing">
          <form action={saveSettings} className="space-y-5">
            <div>
              <label className={labelClass} htmlFor="business_name">
                Business name
              </label>
              <input
                id="business_name"
                name="business_name"
                defaultValue={settings.business_name}
                placeholder="Your practice, LLC"
                className={inputClass}
              />
              <p className="mt-1.5 text-xs text-slate-500">
                Signed at the bottom of every drafted client reply.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="hourly_rate">
                  Hourly rate
                </label>
                <input
                  id="hourly_rate"
                  name="hourly_rate"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  required
                  defaultValue={settings.hourly_rate}
                  className={`${inputClass} tabular-nums`}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="currency">
                  Currency
                </label>
                <input
                  id="currency"
                  name="currency"
                  required
                  maxLength={3}
                  defaultValue={settings.currency}
                  placeholder="USD"
                  className={`${inputClass} uppercase`}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
              <p className="max-w-sm text-xs leading-relaxed text-slate-500">
                Your rate prices every approved out-of-scope request. Changing
                it re-prices work that has not been invoiced yet.
              </p>
              <button
                type="submit"
                className={`${primaryButtonClass} w-full shrink-0 sm:w-auto`}
              >
                Save Settings
              </button>
            </div>
          </form>
        </Card>
      </div>
    </main>
  );
}
