export function PageHeader({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="sticky top-0 z-10 flex items-center justify-between gap-6 border-b border-slate-200 bg-white/90 px-4 py-4 backdrop-blur md:px-8 md:py-5">
      <div className="min-w-0">
        <h1 className="text-lg font-semibold tracking-tight">{title}</h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-500">
          {subtitle}
        </p>
      </div>
      {children}
    </header>
  );
}

export function Card({
  title,
  children,
}: {
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-xs">
      {title && (
        <h2 className="border-b border-slate-200 px-5 py-3.5 text-sm font-semibold">
          {title}
        </h2>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-xs transition-colors placeholder:text-slate-400 focus:border-accord focus:ring-2 focus:ring-accord/20 focus:outline-none";

export const labelClass = "block text-xs font-medium text-slate-600 mb-1.5";

export const primaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-accord px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-blue-700 focus-visible:ring-2 focus-visible:ring-accord focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50";

export const secondaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium shadow-xs transition-colors hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-accord focus-visible:ring-offset-2 focus-visible:outline-none";
