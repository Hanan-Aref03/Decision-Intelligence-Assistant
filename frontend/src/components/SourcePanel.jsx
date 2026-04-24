import { Database, Target } from "lucide-react";
import StatusBadge from "./StatusBadge";

const formatSimilarity = (value) => {
  if (typeof value !== "number") return "N/A";
  const pct = Math.round(value * 100);
  const color =
    pct >= 80 ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" :
    pct >= 60 ? "text-amber-400 bg-amber-500/10 border-amber-500/20" :
    "text-slate-400 bg-white/5 border-white/10";
  return { text: `${pct}% match`, color };
};

export default function SourcePanel({ tickets = [] }) {
  return (
    <section className="glass-card glow-border overflow-hidden animate-fade-in-up h-full">
      <div className="px-5 py-4 bg-gradient-to-r from-accent-cyan/10 to-primary-500/10 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent-cyan/20 to-primary-500/20 border border-accent-cyan/20 flex items-center justify-center">
            <Database className="w-5 h-5 text-accent-cyan" />
          </div>
          <div>
            <h3 className="font-bold text-white text-sm">Retrieved Context</h3>
            <p className="text-[11px] text-slate-400">Similar historical tickets</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-3 max-h-[500px] overflow-y-auto">
        {tickets.length === 0 ? (
          <div className="text-center py-8">
            <Target className="w-8 h-8 text-slate-600 mx-auto mb-3" />
            <p className="text-sm text-slate-500">
              Submit a query to see which tickets were retrieved.
            </p>
          </div>
        ) : (
          tickets.map((ticket, index) => {
            const sim = formatSimilarity(ticket.similarity);
            return (
              <article
                key={`${ticket.priority}-${index}`}
                className="group rounded-xl bg-white/[0.03] border border-white/5 p-4 hover:border-white/10 hover:bg-white/[0.05] transition-all"
              >
                <div className="flex flex-wrap items-center gap-2 mb-2.5">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Ticket {index + 1}
                  </span>
                  <StatusBadge value={ticket.priority} small />
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${sim.color}`}
                  >
                    {sim.text}
                  </span>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {ticket.text}
                </p>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}

