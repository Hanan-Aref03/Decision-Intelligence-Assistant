import React from "react";
import { Brain, FileText, Clock, DollarSign } from "lucide-react";

const AnswerCard = ({ title, answer, latency, tokens, cost, icon }) => {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {icon === "rag" ? (
            <Brain className="w-5 h-5 text-primary-600" />
          ) : (
            <FileText className="w-5 h-5 text-gray-500" />
          )}
          <h3 className="font-semibold text-gray-800">{title}</h3>
        </div>
        <div className="flex gap-3 text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {latency?.toFixed(0) || "?"} ms
          </span>
          <span className="flex items-center gap-1">
            <DollarSign className="w-3 h-3" />
            ${cost?.toFixed(5) || "0.00000"}
          </span>
          <span>{tokens || 0} tokens</span>
        </div>
      </div>
      <div className="p-5 text-gray-700 leading-relaxed whitespace-pre-wrap">
        {answer || "No answer generated."}
      </div>
    </div>
  );
};

export default AnswerCard;