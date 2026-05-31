export default function StatusPill({ success, children }) {
  return (
    <div
      className={[
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold",
        success
          ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-200"
          : "border-rose-400/30 bg-rose-500/10 text-rose-200"
      ].join(" ")}
    >
      <span
        className={[
          "h-2 w-2 rounded-full",
          success ? "bg-emerald-300" : "bg-rose-300"
        ].join(" ")}
      />
      {children}
    </div>
  );
}
