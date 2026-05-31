export default function FeatureCard({ title, description, active, icon, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "group relative overflow-hidden rounded-3xl border p-5 text-left transition duration-300",
        active
          ? "border-sky-400/40 bg-sky-500/10 shadow-glow"
          : "border-slate-800/80 bg-slate-950/65 hover:-translate-y-1 hover:border-slate-700 hover:bg-slate-900/70"
      ].join(" ")}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-sky-500/0 via-transparent to-cyan-400/10 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      <div className="relative flex items-start gap-4">
        <div
          className={[
            "flex h-12 w-12 items-center justify-center rounded-2xl border",
            active ? "border-sky-400/30 bg-sky-500/20 text-sky-100" : "border-slate-700 bg-slate-900 text-slate-300"
          ].join(" ")}
        >
          {icon}
        </div>
        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-slate-50">{title}</h3>
          <p className="text-sm leading-6 text-slate-400">{description}</p>
        </div>
      </div>
    </button>
  );
}
