const STATUS_STYLES = {
  urgent: {
    dot: "bg-red-500",
    bg: "bg-red-500/10",
    text: "text-red-400",
    border: "border-red-500/20",
    label: "Urgent",
  },
  normal: {
    dot: "bg-emerald-500",
    bg: "bg-emerald-500/10",
    text: "text-emerald-400",
    border: "border-emerald-500/20",
    label: "Normal",
  },
  online: {
    dot: "bg-emerald-500 animate-pulse",
    bg: "bg-emerald-500/10",
    text: "text-emerald-400",
    border: "border-emerald-500/20",
    label: "Online",
  },
  offline: {
    dot: "bg-red-500",
    bg: "bg-red-500/10",
    text: "text-red-400",
    border: "border-red-500/20",
    label: "Offline",
  },
  loading: {
    dot: "bg-primary-400 animate-pulse",
    bg: "bg-primary-500/10",
    text: "text-primary-400",
    border: "border-primary-500/20",
    label: "Loading",
  },
  idle: {
    dot: "bg-slate-500",
    bg: "bg-white/5",
    text: "text-slate-400",
    border: "border-white/10",
    label: "Idle",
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
  const style = STATUS_STYLES[resolvedTone] || STATUS_STYLES.idle;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border ${style.bg} ${style.text} ${style.border} font-semibold ${
        small ? "text-[11px] px-2 py-0.5" : "text-xs px-2.5 py-1"
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot} ${small ? "w-1 h-1" : ""}`} />
      {getLabel(value) || style.label}
    </span>
  );
}

