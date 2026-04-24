import React, { useState } from "react";
import { queryAssistant } from "./services/api";
import AnimatedBackground from "./components/AnimatedBackground";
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
  Cpu,
  BrainCircuit,
  ArrowRight,
  Activity,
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
          err.message ||
          "Failed to connect to backend. Make sure it's running on port 8000."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative">
      <AnimatedBackground />

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-white/5 bg-slate-950/60 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="bg-gradient-to-br from-primary-500 to-accent-purple rounded-xl p-2 shadow-glow animate-pulse-glow">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
              </div>
              <div>
                <h1 className="text-lg font-bold text-white tracking-tight">
                  Decision{" "}
                  <span className="gradient-text">Intelligence</span>
                </h1>
                <p className="text-[11px] text-slate-400 -mt-0.5 tracking-wide">
                  RAG · ML · LLM Comparison Engine
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <StatusBadge value="online" tone="online" small />
              <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500 bg-white/5 px-3 py-1.5 rounded-full border border-white/5">
                <Cpu className="w-3 h-3 text-primary-400" />
                Gemini + Random Forest
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        <div className="space-y-6">
          {/* Hero intro */}
          {!result && !loading && !error && (
            <div className="text-center py-12 animate-fade-in-up">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500/20 to-accent-purple/20 border border-primary-500/20 mb-6 shadow-glow">
                <BrainCircuit className="w-10 h-10 text-primary-400" />
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-3 tracking-tight">
                Customer Support{" "}
                <span className="gradient-text">Intelligence</span>
              </h2>
              <p className="text-slate-400 max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
                Submit a support ticket query and compare RAG-powered answers
                against ML and LLM priority predictions — all in real time.
              </p>

              {/* Feature pills */}
              <div className="flex flex-wrap justify-center gap-3 mt-8">
                {[
                  { icon: MessageSquare, text: "RAG Retrieval" },
                  { icon: Cpu, text: "ML Prediction" },
                  { icon: Zap, text: "LLM Zero-Shot" },
                  { icon: Activity, text: "Latency/Cost" },
                ].map(({ icon: Icon, text }) => (
                  <div
                    key={text}
                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-slate-300"
                  >
                    <Icon className="w-3.5 h-3.5 text-primary-400" />
                    {text}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Query input */}
          <QueryInput onSubmit={handleQuery} isLoading={loading} />

          {/* Loading state */}
          {loading && (
            <div className="glass-card-strong p-8 text-center animate-fade-in-up">
              <div className="relative inline-flex items-center justify-center w-16 h-16 mb-5">
                <div className="absolute inset-0 rounded-full bg-primary-500/20 animate-ping" />
                <div className="relative bg-gradient-to-br from-primary-500 to-accent-purple rounded-2xl p-4 shadow-glow">
                  <Zap className="w-7 h-7 text-white animate-pulse" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">
                Analyzing your query
              </h3>
              <p className="text-sm text-slate-400">
                Retrieving tickets, generating answers, and running predictions...
              </p>
              <div className="mt-6 flex justify-center gap-2">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-primary-400 to-accent-cyan animate-bounce"
                    style={{ animationDelay: `${i * 150}ms` }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Error display */}
          {error && (
            <div className="glass-card border-red-500/20 p-5 flex items-start gap-4 animate-fade-in-up">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center shrink-0">
                <AlertCircle className="w-5 h-5 text-red-400" />
              </div>
              <div>
                <h4 className="font-semibold text-red-300 text-sm mb-1">
                  Connection Error
                </h4>
                <p className="text-sm text-slate-400 leading-relaxed">{error}</p>
                <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                  <ArrowRight className="w-3 h-3" />
                  Make sure backend is running:{" "}
                  <code className="bg-white/5 px-2 py-0.5 rounded text-primary-400">
                    cd backend && uv run uvicorn main:app --reload
                  </code>
                </div>
              </div>
            </div>
          )}

          {/* Results section */}
          {result && !loading && (
            <div className="space-y-6 animate-fade-in-up">
              {/* Stats bar */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs">
                  <BarChart3 className="w-3.5 h-3.5 text-primary-400" />
                  <span className="text-slate-400">Total latency:</span>
                  <span className="text-white font-bold">
                    {result.total_latency_ms?.toFixed(0)} ms
                  </span>
                </div>
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs">
                  <MessageSquare className="w-3.5 h-3.5 text-accent-cyan" />
                  <span className="text-slate-400">Retrieved:</span>
                  <span className="text-white font-bold">
                    {result.retrieved_tickets?.length || 0} tickets
                  </span>
                </div>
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

      <footer className="border-t border-white/5 bg-slate-950/60 backdrop-blur-xl mt-16 relative z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 text-center text-xs text-slate-500">
          Decision Intelligence Assistant — real-time comparison of RAG, ML, and
          LLM for customer support.
        </div>
      </footer>
    </div>
  );
}

export default App;

