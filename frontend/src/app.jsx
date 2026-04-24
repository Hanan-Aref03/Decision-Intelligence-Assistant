import React, { useState } from "react";
import { queryAssistant } from "./services/api";
import QueryInput from "./components/QueryInput";
import AnswerCard from "./components/ResponseCard";
import SourcePanel from "./components/SourcePanel";
import ComparisonTable from "./components/ComparisonTable";
import StatusBadge from "./components/StatusBadge";
import {
  AlertCircle,
  Sparkles,
  Zap,
  BarChart3,
  MessageSquare,
} from "lucide-react";

function App() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleQuery = async (query) => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await queryAssistant(query);
      setResult(data);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.detail ||
          "Failed to get response from the assistant. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="bg-primary-600 rounded-lg p-2 shadow-glow-blue">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-900 tracking-tight">
                  Decision Intelligence
                </h1>
                <p className="text-xs text-slate-500 -mt-0.5">
                  RAG · ML · LLM Comparison
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <StatusBadge value="online" tone="online" small />
              <span className="text-xs text-slate-400 hidden sm:inline">
                Powered by Gemini & Random Forest
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* Hero intro */}
          {!result && !loading && !error && (
            <div className="text-center py-10 animate-fade-in-up">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary-50 mb-5 shadow-glow-blue">
                <MessageSquare className="w-7 h-7 text-primary-600" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2 tracking-tight">
                Customer Support Intelligence
              </h2>
              <p className="text-slate-500 max-w-lg mx-auto text-sm sm:text-base">
                Submit a support ticket query and compare RAG-powered answers
                against ML and LLM priority predictions side by side.
              </p>
            </div>
          )}

          {/* Query input */}
          <QueryInput onSubmit={handleQuery} isLoading={loading} />

          {/* Loading state */}
          {loading && (
            <div className="card p-8 text-center animate-fade-in-up">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary-50 mb-4">
                <Zap className="w-6 h-6 text-primary-600 animate-pulse" />
              </div>
              <h3 className="text-lg font-semibold text-slate-800 mb-1">
                Analyzing your query...
              </h3>
              <p className="text-sm text-slate-500">
                Retrieving tickets, generating answers, and running predictions.
              </p>
              <div className="mt-5 flex justify-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-primary-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                <div className="w-2 h-2 rounded-full bg-primary-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                <div className="w-2 h-2 rounded-full bg-primary-400 animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          )}

          {/* Error display */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3 text-red-700 animate-fade-in-up">
              <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" />
              <div className="text-sm">{error}</div>
            </div>
          )}

          {/* Results section */}
          {result && !loading && (
            <div className="space-y-6 animate-fade-in-up">
              {/* Stats bar */}
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100">
                  <BarChart3 className="w-3.5 h-3.5 text-primary-600" />
                  Total latency: <strong className="text-slate-700">{result.total_latency_ms?.toFixed(0)} ms</strong>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100">
                  Retrieved tickets: <strong className="text-slate-700">{result.retrieved_tickets?.length || 0}</strong>
                </span>
              </div>

              {/* Two answers side by side */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <AnswerCard
                  title="RAG Answer"
                  subtitle="Grounded with retrieved context"
                  answer={result.rag_answer?.answer}
                  latency={result.rag_answer?.latency_ms}
                  tokens={result.rag_answer?.tokens}
                  cost={result.rag_answer?.cost}
                  variant="primary"
                />
                <AnswerCard
                  title="LLM Answer"
                  subtitle="General knowledge, no retrieval"
                  answer={result.non_rag_answer?.answer}
                  latency={result.non_rag_answer?.latency_ms}
                  tokens={result.non_rag_answer?.tokens}
                  cost={result.non_rag_answer?.cost}
                  variant="secondary"
                />
              </div>

              {/* Source panel and comparison table */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <div className="lg:col-span-1">
                  <SourcePanel tickets={result.retrieved_tickets} />
                </div>
                <div className="lg:col-span-2">
                  <ComparisonTable
                    mlPrediction={result.ml_prediction}
                    llmZeroShot={result.llm_zero_shot}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="border-t border-slate-200/80 bg-white mt-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 text-center text-xs text-slate-400">
          Decision Intelligence Assistant — real-time comparison of RAG, ML,
          and LLM for customer support.
        </div>
      </footer>
    </div>
  );
}

export default App;

