import { useState } from "react";

export default function CopyButton({ value }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!value) return;
    await navigator.clipboard.writeText(value);
    setCopied(true);
    window.clearTimeout(handleCopy.timer);
    handleCopy.timer = window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="rounded-full border border-sky-500/30 bg-slate-900/70 px-3 py-1.5 text-xs font-semibold text-sky-100 transition hover:border-sky-400 hover:bg-slate-800"
    >
      {copied ? "Copied" : "Copy Hash"}
    </button>
  );
}
