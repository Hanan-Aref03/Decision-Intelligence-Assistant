import {
  BarChart3,
  Zap,
  Clock,
  DollarSign,
  Bot,
  TrendingUp,
  Trophy,
} from "lucide-react";
import StatusBadge from "./StatusBadge";

const ComparisonTable = ({ mlPrediction, llmZeroShot }) => {
  const rows = [
    {
      metric: "Prediction",
      ml: <StatusBadge value={mlPrediction?.label} />,
      llm: <StatusBadge value={llmZeroShot?.label} />,
      icon: <TrendingUp size={15} className="text-accent-cyan" />,
    },
    {
      metric: "Confidence / Reasoning",
      ml: (
        <span className="text-white font-semibold">
          {Math.round((mlPrediction?.confidence || 0) * 100)}%
        </span>
      ),
      llm: (
        <span className="text-slate-300 text-xs leading-relaxed">
          {llmZeroShot?.reasoning || "—"}
        </span>
      ),
      icon: <Bot size={15} className="text-accent-purple" />,
    },
    {
      metric: "Latency",
      ml: (
        <span className="text-white font-semibold">
          {mlPrediction?.latency_ms?.toFixed(2) || "—"} ms
        </span>
      ),
      llm: (
        <span className="text-white font-semibold">
          {llmZeroShot?.latency_ms?.toFixed(2) || "—"} ms
        </span>
      ),
      icon: <Clock size={15} className="text-primary-400" />,
    },
    {
      metric: "Cost",
      ml: (
        <span className="text-accent-emerald font-semibold">
          ${(mlPrediction?.cost || 0).toFixed(6)}
        </span>
      ),
      llm: (
        <span className="text-accent-emerald font-semibold">
          ${(llmZeroShot?.cost || 0).toFixed(6)}
        </span>
      ),
      icon: <DollarSign size={15} className="text-accent-emerald" />,
    },
  ];

  const mlCost = mlPrediction?.cost || 0;
  const llmCost = llmZeroShot?.cost || 0;
  const mlLatency = mlPrediction?.latency_ms || Infinity;
  const llmLatency = llmZeroShot?.latency_ms || Infinity;

  const mlWinsCost = mlCost <= llmCost;
  const mlWinsSpeed = mlLatency <= llmLatency;

  return (
    <section className="glass-card glow-border overflow-hidden animate-fade-in-up">
      <div className="px-5 py-4 bg-gradient-to-r from-primary-500/10 to-accent-purple/10 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500/20 to-accent-purple/20 border border-primary-500/20 flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-primary-400" />
          </div>
          <div>
            <h3 className="font-bold text-white text-sm">Decision Comparison</h3>
            <p className="text-[11px] text-slate-400">ML Random Forest vs LLM Zero-Shot</p>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[500px]">
          <thead>
            <tr className="border-b border-white/5">
              <th className="px-5 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Metric
              </th>
              <th className="px-5 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <div className="flex items-center gap-1.5">
                  <Zap size={12} className="text-primary-400" />
                  ML Random Forest
                  {(mlWinsCost || mlWinsSpeed) && (
                    <Trophy size={12} className="text-amber-400" />
                  )}
                </div>
              </th>
              <th className="px-5 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <div className="flex items-center gap-1.5">
                  <Bot size={12} className="text-accent-purple" />
                  LLM Zero-Shot
                  {(!mlWinsCost || !mlWinsSpeed) && (
                    <Trophy size={12} className="text-amber-400" />
                  )}
                </div>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {rows.map((row, idx) => (
              <tr key={idx} className="hover:bg-white/[0.02] transition-colors">
                <td className="px-5 py-4 text-sm text-slate-300 flex items-center gap-2.5">
                  {row.icon}
                  <span>{row.metric}</span>
                </td>
                <td className="px-5 py-4 text-sm">{row.ml}</td>
                <td className="px-5 py-4 text-sm">{row.llm}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default ComparisonTable;

