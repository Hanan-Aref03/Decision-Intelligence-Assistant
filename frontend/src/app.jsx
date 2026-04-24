import React, { useState } from "react";
import { queryAssistant } from "./services/api";
import QueryInput from "./components/QueryInput";
import AnswerCard from "./components/ResponseCard";
import SourcePanel from "./components/SourcePanel";
import ComparisonTable from "./components/ComparisonTable";
import { AlertCircle } from "lucide-react";

function App() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleQuery = async (query) => {
    setLoading(true);
    setError(null);
    try {
      const data = await queryAssistant(query);
      setResult(data);
    } catch (err) {
      console.error(err);
      setError("Failed to get response from the assistant. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-primary-600 rounded-xl p-2">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Decision Intelligence Assistant</h1>
                <p className="text-sm text-gray-500">Compare RAG · ML · LLM in real time</p>
              </div>
            </div>
            <div className="text-xs text-gray-400 hidden sm:block">
              Powered by Gemini & Random Forest
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Query input */}
          <QueryInput onSubmit={handleQuery} isLoading={loading} />

          {/* Error display */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3 text-red-700">
              <AlertCircle className="w-5 h-5" />
              <span>{error}</span>
            </div>
          )}

          {/* Results section */}
          {result && !loading && (
            <div className="space-y-8 animate-fade-in">
              {/* Two answers side by side */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <AnswerCard
                  title="With RAG (retrieved context)"
                  answer={result.rag_answer?.answer}
                  latency={result.rag_answer?.latency_ms}
                  tokens={result.rag_answer?.tokens}
                  cost={result.rag_answer?.cost}
                  icon="rag"
                />
                <AnswerCard
                  title="Without RAG (LLM alone)"
                  answer={result.non_rag_answer?.answer}
                  latency={result.non_rag_answer?.latency_ms}
                  tokens={result.non_rag_answer?.tokens}
                  cost={result.non_rag_answer?.cost}
                  icon="plain"
                />
              </div>

              {/* Source panel and comparison table */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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

              {/* Extra: total latency footer */}
              <div className="text-right text-xs text-gray-400 border-t border-gray-200 pt-4">
                Total processing time: {result.total_latency_ms?.toFixed(0)} ms
              </div>
            </div>
          )}

          {/* Empty state when no query yet */}
          {!result && !loading && !error && (
            <div className="text-center py-16 bg-white rounded-2xl border border-gray-200 shadow-sm">
              <div className="w-20 h-20 bg-primary-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-10 h-10 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-700">Ask a customer support question</h3>
              <p className="text-gray-400 max-w-md mx-auto mt-1">
                Get grounded answers from past tickets, compare ML vs LLM predictions, and see latency/cost.
              </p>
            </div>
          )}
        </div>
      </main>

      <footer className="border-t border-gray-200 bg-white mt-12 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-gray-400">
          Decision Intelligence Assistant — real‑time comparison of RAG, ML, and LLM for customer support.
        </div>
      </footer>
    </div>
  );
}

export default App;