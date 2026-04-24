import StatusBadge from "./StatusBadge";
import { Database, FileSearch } from "lucide-react";

const formatSimilarity = (value) =>
  typeof value === "number" ? `${Math.round(value * 100)}%` : "N/A";

export default function SourcePanel({ tickets = [] }) {
  return (
    <div className="card h-full flex flex-col">
      <div className="px-5 py-4 border-b border-slate-100">
        <div className="flex items-center gap-2 mb-1">
          <Database className="w-4 h-4 text-primary-600" />
          <h3 className="font-semibold text-slate-800 text-sm">
            Retrieved Context
          </h3>
        </div>
        <p className="text-xs text-slate-500">
          Top similar tickets from the vector store.
        </p>
      </div>

      <div className="p-4 flex-1">
        {tickets.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-8 text-slate-400">
            <FileSearch className="w-8 h-8 mb-2 text-slate-300" />
            <p className="text-sm">No tickets retrieved yet.</p>
            <p className="text-xs mt-0.5">Submit a query to see results.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {tickets.map((ticket, index) => (
              <div
                key={`${ticket.priority}-${index}`}
                className="bg-slate-50 rounded-lg border border-slate-100 p-3.5 transition-all hover:border-primary-200 hover:shadow-sm"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-bold text-slate-500">
                    #{index + 1}
                  </span>
                  <StatusBadge value={ticket.priority} small />
                  <span className="ml-auto text-[11px] font-semibold text-primary-600 bg-primary-50 px-2 py-0.5 rounded-full">
                    {formatSimilarity(ticket.similarity)} match
                  </span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {ticket.text}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

