"use client";

import { useState, useRef, useCallback } from "react";

const PROMPT_TEMPLATE = "You are an expert legal analyst. Analyze the following contract text and return a structured risk report in markdown format. Include: 1) Overall Risk Assessment (Low/Medium/High), 2) Clause-by-Clause Risk Analysis (flagging risky, ambiguous, or unfavorable clauses with severity), 3) Key Red Flags, 4) Recommended Negotiations, 5) Summary. Contract text:\n{input}";

export default function Home() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    setLoading(true);
    setError(null);
    setOutput(null);
    try {
      const formattedPrompt = PROMPT_TEMPLATE.replace("{input}", input);
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: formattedPrompt }),
      });
      if (!res.ok) {
        throw new Error(`Request failed: ${res.status}`);
      }
      const data = await res.json();
      setOutput(data.result || "No output received.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }, [input]);

  const copyOutput = useCallback(() => {
    if (!output) return;
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [output]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 px-4 py-12">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-white mb-3">AI Legal Contract Review & Clause Risk Analyzer</h1>
          <p className="text-amber-400 text-sm max-w-xl mx-auto">
            Upload or paste a legal contract to analyze clause-by-clause risk, flag unfavorable terms, and generate a structured risk report.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 mb-8">
          <div>
            <label htmlFor="input" className="block text-sm font-medium text-gray-300 mb-2">
              Enter your data
            </label>
            <textarea
              id="input"
              ref={textareaRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Paste contract text, paper abstract, symptom description, incident report, or other data..."
              className={`w-full rounded-xl border border-gray-700 bg-gray-800/70 text-gray-100 placeholder-gray-500 px-4 py-3 text-sm resize-y min-h-48 focus:outline-none focus:ring-2 focus:ring-offset-0 ring-amber-500/50 transition-all`}
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full sm:w-auto px-8 py-3 rounded-xl font-semibold text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed bg-amber-600 hover:bg-amber-500 shadow-lg shadow-black/20`}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
                Analyzing...
              </span>
            ) : "Analyze & Generate Report"}
          </button>
        </form>

        {/* Error */}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-900/30 border border-red-500/40 text-red-300 text-sm">
            <strong>Error:</strong> {error}
          </div>
        )}

        {/* Output */}
        {output && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Generated Report</h2>
              <button
                onClick={copyOutput}
                className="text-xs px-3 py-1.5 rounded-lg border border-gray-600 text-gray-400 hover:text-white hover:border-gray-500 transition-all"
              >
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
            <div className="rounded-xl border border-gray-700/60 bg-gray-800/50 p-6">
              <pre className="text-gray-300 text-sm whitespace-pre-wrap font-mono leading-relaxed">
                {output}
              </pre>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-12 text-center text-xs text-gray-600">
          Powered by DeepSeek AI via OpenAI-compatible API
        </div>
      </div>
    </div>
  );
}
