const STATUS_STYLES = {
  urgent: "status-badge status-badge-urgent",
  normal: "status-badge status-badge-normal",
  loading: "status-badge status-badge-loading",
  online: "status-badge status-badge-online",
  offline: "status-badge status-badge-offline",
  idle: "status-badge status-badge-idle",
};

const getLabel = (value) => {
  if (!value) {
    return "Unknown";
  }

  return String(value)
    .replaceAll("_", " ")
    .replace(/\b\w/g, (match) => match.toUpperCase());
};

export default function StatusBadge({ value, tone, small = false }) {
  const resolvedTone = tone || String(value || "").toLowerCase();
  const className = STATUS_STYLES[resolvedTone] || STATUS_STYLES.idle;

  return (
    <span className={`${className}${small ? " status-badge-small" : ""}`}>
      {getLabel(value || resolvedTone)}
    </span>
  );
}
