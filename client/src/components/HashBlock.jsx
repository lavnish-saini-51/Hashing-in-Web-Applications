import CopyButton from "./CopyButton";

export default function HashBlock({ label, value, highlight = false }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-300">{label}</p>
        <CopyButton value={value} />
      </div>
      <pre
        className={[
          "hash-chip rounded-2xl border p-4 text-sm leading-6",
          highlight
            ? "border-sky-400/25 bg-slate-950/80 text-sky-100 shadow-glow"
            : "border-slate-700/70 bg-slate-950/70 text-slate-200"
        ].join(" ")}
      >
        {value || "Awaiting hash output..."}
      </pre>
    </div>
  );
}
