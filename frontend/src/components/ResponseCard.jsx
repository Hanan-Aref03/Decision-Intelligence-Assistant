import {
  Brain,
  FileText,
  Clock,
  DollarSign,
  Hash,
  Sparkles,
} from "lucide-react";

const variants = {
  primary: {
    icon: <Brain className="w-5 h-5" />,
    gradient: "from-primary-500/20 to-primary-600/5",
    border: "border-primary-500/20",
    iconBg: "bg-primary-500/15 text-primary-400",
    accent: "text-primary-400",
  },
  secondary: {
    icon: <Sparkles className="w-5 h-5" />,
    gradient: "from-accent-purple/20 to-accent-purple/5",
    border: "border-accent-purple/20",
    iconBg: "bg-accent-purple/15 text-accent-purple",
    accent: "text-accent-purple",
  },
};

const AnswerCard = ({
  title,
  subtitle,
  answer,
  latency,
  tokens,
  cost,
  variant = "primary",
}) => {
  const v = variants[variant];

  return (
    <div
      className={`glass-card border ${v.border} overflow-hidden animate-fade-in-up glow-border`}
    >
      {/* Header */}
      <div
        className={`px-5 py-4 bg-gradient-to-r ${v.gradient} border-b ${v.border}`}
      >
        <div className="flex items-center gap-2.5">
          <div className={`w-9 h-9 rounded-xl ${v.iconBg} flex items-center justify-center`}>
            {v.icon}
          </div>
          <div>
            <h3 className="font-bold text-white text-sm">{title}</h3>
            <p className="text-[11px] text-slate-400">{subtitle}</p>
          </div>
        </div>
      </div>

      {/* Metrics */}
      <div className="px-5 py-3 flex flex-wrap gap-3 border-b border-white/5 text-xs">
        <Metric value={latency?.toFixed(0) || "—"} unit="ms" icon={<Clock className={`w-3 h-3 ${v.accent}`} />} />
        <Metric value={tokens?.toLocaleString() || "—"} unit="tokens" icon={<Hash className={`w-3 h-3 ${v.accent}`} />} />
        <Metric value={`$${cost?.toFixed(6) || "0"}`} unit="cost" icon={<DollarSign className={`w-3 h-3 ${v.accent}`} />} />
      </div>

      {/* Answer */}
      <div className="p-5 text-sm text-slate-300 leading-relaxed whitespace-pre-wrap min-h-[120px]">
        <p className={answer ? "" : "text-slate-600 italic"}>
          {answer || "No answer generated."}
        </p>
      </div>
    </div>
  );
};

function Metric({ value, unit, icon }) {
  return (
    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/5 text-slate-400">
      {icon}
      <span className="text-slate-300 font-medium">{value}</span>
      <span className="text-slate-600">{unit}</span>
    </div>
  );
}

export default AnswerCard;

