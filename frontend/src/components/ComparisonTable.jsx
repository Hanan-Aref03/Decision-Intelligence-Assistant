import React from "react";
import { BarChart3, Zap, Clock, DollarSign, Bot, TrendingUp } from "lucide-react";

const ComparisonTable = ({ mlPrediction, llmZeroShot }) => {
  const rows = [
    {
      metric: "Prediction",
      ml: mlPrediction?.label === "urgent" ? "🚨 Urgent" : "✓ Normal",
      llm: llmZeroShot?.label === "urgent" ? "🚨 Urgent" : "✓ Normal",
      icon: <TrendingUp size={16} />,
    },
    {
      metric: "Confidence / Reasoning",
      ml: `${Math.round((mlPrediction?.confidence || 0) * 100)}%`,
      llm: llmZeroShot?.reasoning || "—",
      icon: <Bot size={16} />,
    },
    {
      metric: "Latency",
      ml: `${mlPrediction?.latency_ms?.toFixed(2) || "—"} ms`,
      llm: `${llmZeroShot?.latency_ms?.toFixed(2) || "—"} ms`,
      icon: <Clock size={16} />,
    },
    {
      metric: "Cost",
      ml: `$${(mlPrediction?.cost || 0).toFixed(6)}`,
      llm: `$${(llmZeroShot?.cost || 0).toFixed(6)}`,
      icon: <DollarSign size={16} />,
    },
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
      <div className="px-5 py-4 bg-gray-50 border-b border-gray-200">
        <h3 className="font-semibold text-gray-800 flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-primary-600" />
          Decision comparison: ML vs LLM zero-shot
        </h3>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-gray-50 text-xs text-gray-500">
            <tr>
              <th className="px-5 py-3 text-left">Metric</th>
              <th className="px-5 py-3 text-left">ML Random Forest</th>
              <th className="px-5 py-3 text-left">LLM zero-shot</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.map((row, idx) => (
              <tr key={idx} className="hover:bg-gray-50">
                <td className="px-5 py-3 text-sm font-medium text-gray-700 flex items-center gap-2">
                  {row.icon}
                  {row.metric}
                </td>
                <td className="px-5 py-3 text-sm text-gray-600">{row.ml}</td>
                <td className="px-5 py-3 text-sm text-gray-600">{row.llm}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ComparisonTable;