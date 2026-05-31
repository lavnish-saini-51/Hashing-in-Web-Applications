export default function DemoFlow({ steps }) {
  return (
    <div className="flex flex-col gap-3 rounded-3xl border border-slate-800/80 bg-slate-950/60 p-5 md:flex-row md:items-center md:justify-between">
      {steps.map((step, index) => (
        <div key={step} className="flex flex-1 items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-sky-400/20 bg-sky-500/10 text-sm font-bold text-sky-200">
            {index + 1}
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-slate-100">{step}</p>
          </div>
          {index < steps.length - 1 ? (
            <div className="hidden h-px w-8 bg-gradient-to-r from-sky-400/60 to-transparent md:block" />
          ) : null}
        </div>
      ))}
    </div>
  );
}
