const STATUS_CONFIG = {
  urgent: {
    classes: "bg-red-50 text-red-700 border-red-200",
    dot: "bg-red-500",
  },
  normal: {
    classes: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
  },
  loading: {
    classes: "bg-primary-50 text-primary-700 border-primary-200",
    dot: "bg-primary-500 animate-pulse",
  },
  online: {
    classes: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
  },
  offline: {
    classes: "bg-red-50 text-red-700 border-red-200",
    dot: "bg-red-500",
  },
  idle: {
    classes: "bg-slate-100 text-slate-600 border-slate-200",
    dot: "bg-slate-400",
  },
};

const getLabel = (value) => {
  if (!value) return "Unknown";
  return String(value)
    .replaceAll("_", " ")
    .replace(/\b\w/g, (m) => m.toUpperCase());
};

export default function StatusBadge({ value, tone, small = false }) {
  const resolvedTone = tone || String(value || "").toLowerCase();
  const config = STATUS_CONFIG[resolvedTone] || STATUS_CONFIG.idle;

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold border rounded-full ${config.classes} ${
        small ? "text-[11px] px-2 py-0.5" : "text-xs px-2.5 py-1"
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {getLabel(value || resolvedTone)}
    </span>
  );
}

