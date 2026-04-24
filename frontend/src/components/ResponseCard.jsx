import React from "react";
import { Brain, FileText, Clock, DollarSign, Hash } from "lucide-react";

const VARIANTS = {
  primary: {
    badge: "bg-primary-50 text-primary-700 border-primary-200",
    iconBg: "bg-primary-100",
    iconColor: "text-primary-600",
  },
  secondary: {
    badge: "bg-slate-50 text-slate-700 border-slate-200",
    iconBg: "bg-slate-100",
    iconColor: "text-slate-600",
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
  const v = VARIANTS[variant] || VARIANTS.primary;

  return (
    <div className="card overflow-hidden flex flex-col h-full">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-100">
        <div className="flex items-center gap-2 mb-1">
          <div className={`w-8 h-8 rounded-lg ${v.iconBg} flex items-center justify-center`}>
            {variant === "primary" ? (
              <Brain className={`w-4 h-4 ${v.iconColor}`} />
            ) : (
              <FileText className={`w-4 h-4 ${v.iconColor}`} />
            )}
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 text-sm">{title}</h3>
            {subtitle && (
              <p className="text-xs text-slate-400">{subtitle}</p>
            )}
          </div>
        </div>
        {/* Metrics */}
        <div className="flex flex-wrap gap-2 mt-3">
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full border ${v.badge}`}
          >
            <Clock className="w-3 h-3" />
            {latency?.toFixed(0) ?? "—"} ms
          </span>
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full border ${v.badge}`}
          >
            <DollarSign className="w-3 h-3" />
            ${(cost ?? 0).toFixed(5)}
          </span>
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full border ${v.badge}`}
          >
            <Hash className="w-3 h-3" />
            {tokens ?? 0} tok
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-1">
        <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
          {answer || (
            <span className="text-slate-400 italic">No answer generated.</span>
          )}
        </p>
      </div>
    </div>
  );
};

export default AnswerCard;

