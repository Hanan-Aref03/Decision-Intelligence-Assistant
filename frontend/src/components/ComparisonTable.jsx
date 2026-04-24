import React from "react";
import {
  BarChart3,
  TrendingUp,
  Clock,
  DollarSign,
  Bot,
  BrainCircuit,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

const ComparisonTable = ({ mlPrediction, llmZeroShot }) => {
  const mlLabel = mlPrediction?.label?.toLowerCase?.() || "unknown";
  const llmLabel = llmZeroShot?.label?.toLowerCase?.() || "unknown";

  const rows = [
    {
      metric: "Prediction",
      icon: <TrendingUp className="w-4 h-4 text-primary-500" />,
      ml: {
        text: mlLabel === "urgent" ? "Urgent" : "Normal",
        badge:
          mlLabel === "urgent"
            ? "bg-red-50 text-red-700 border-red-200"
            : "bg-emerald-50 text-emerald-700 border-emerald-200",
        icon:
          mlLabel === "urgent" ? (
            <AlertTriangle className="w-3.5 h-3.5" />
          ) : (
            <CheckCircle2 className="w-3.5 h-3.5" />
          ),
      },
      llm: {
        text: llmLabel === "urgent" ? "Urgent" : "Normal",
        badge:
          llmLabel === "urgent"
            ? "bg-red-50 text-red-700 border-red-200"
            : "bg-emerald-50 text-emerald-700 border-emerald-200",
        icon:
          llmLabel === "urgent" ? (
            <AlertTriangle className="w-3.5 h-3.5" />
          ) : (
            <CheckCircle2 className="w-3.5 h-3.5" />
          ),
      },
    },
    {
      metric: "Confidence",
      icon: <BrainCircuit className="w-4 h-4 text-primary-500" />,
      ml: {
        text: `${Math.round((mlPrediction?.confidence || 0) * 100)}%`,
        badge: "bg-slate-50 text-slate-700 border-slate-200",
      },
      llm: {
        text: llmZeroShot?.reasoning || "—",
        badge: "bg-slate-50 text-slate-700 border-slate-200",
      },
    },
    {
      metric: "Latency",
      icon: <Clock className="w-4 h-4 text-primary-500" />,
      ml: {
        text: `${mlPrediction?.latency_ms?.toFixed(1) || "—"} ms`,
        badge: "bg-slate-50 text-slate-700 border-slate-200",
      },
      llm: {
        text: `${llmZeroShot?.latency_ms?.toFixed(1) || "—"} ms`,
        badge: "bg-slate-50 text-slate-700 border-slate-200",
      },
    },
    {
      metric: "Cost",
      icon: <DollarSign className="w-4 h-4 text-primary-500" />,
      ml: {
        text: `$${(mlPrediction?.cost || 0).toFixed(6)}`,
        badge: "bg-slate-50 text-slate-700 border-slate-200",
      },
      llm: {
        text: `$${(llmZeroShot?.cost || 0).toFixed(6)}`,
        badge: "bg-slate-50 text-slate-700 border-slate-200",
      },
    },
  ];

  return (
    <div className="card overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
        <BarChart3 className="w-4 h-4 text-primary-600" />
        <h3 className="font-semibold text-slate-800 text-sm">
          ML vs LLM Priority Comparison
        </h3>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider w-36">
                Metric
              </th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <span className="inline-flex items-center gap-1.5">
                  <Bot className="w-3.5 h-3.5" />
                  ML Random Forest
                </span>
              </th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <span className="inline-flex items-center gap-1.5">
                  <BrainCircuit className="w-3.5 h-3.5" />
                  LLM Zero-Shot
                </span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row, idx) => (
              <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-5 py-3.5">
                  <span className="inline-flex items-center gap-2 font-medium text-slate-700">
                    {row.icon}
                    {row.metric}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${row.ml.badge}`}
                  >
                    {row.ml.icon && <span>{row.ml.icon}</span>}
                    {row.ml.text}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${row.llm.badge}`}
                  >
                    {row.llm.icon && <span>{row.llm.icon}</span>}
                    {row.llm.text}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ComparisonTable;

