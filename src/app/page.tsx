"use client";

import { useState } from "react";

function tryParseResult(result: string): unknown {
  try {
    const cleaned = result.replace(/```json\n?|\n?```/g, "").trim();
    return JSON.parse(cleaned);
  } catch {
    return null;
  }
}

function ResultDisplay({ result }: { result: string }) {
  const parsed = tryParseResult(result);

  if (parsed && typeof parsed === "object" && parsed !== null) {
    const data = parsed as Record<string, unknown>;
    return (
      <div className="space-y-6">
        {typeof data.required_skills !== "undefined" && data.required_skills && (
          <section>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--accent)] mb-3">
              Required Skills
            </h3>
            <div className="rounded-lg bg-[var(--surface)] border border-[var(--border)] p-4 text-sm leading-relaxed">
              {typeof data.required_skills === "string" || typeof data.required_skills === "number" ? (
                <pre className="whitespace-pre-wrap font-mono text-xs">{String(data.required_skills)}</pre>
              ) : (
                <pre className="whitespace-pre-wrap font-mono text-xs">
                  {JSON.stringify(data.required_skills, null, 2)}
                </pre>
              )}
            </div>
          </section>
        )}
        {typeof data.ideal_candidate_profile !== "undefined" && data.ideal_candidate_profile && (
          <section>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--accent)] mb-3">
              Ideal Candidate Profile
            </h3>
            <div className="rounded-lg bg-[var(--surface)] border border-[var(--border)] p-4 text-sm leading-relaxed">
              {String(data.ideal_candidate_profile)}
            </div>
          </section>
        )}
        {typeof data["5_interview_questions"] !== "undefined" && data["5_interview_questions"] && (
          <section>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--accent)] mb-3">
              Interview Questions
            </h3>
            <div className="rounded-lg bg-[var(--surface)] border border-[var(--border)] p-4">
              <ul className="list-disc list-inside space-y-2 text-sm">
                {(Array.isArray(data["5_interview_questions"])
                  ? data["5_interview_questions"]
                  : [data["5_interview_questions"]]
                ).map((q, i) => (
                  <li key={i} className="leading-relaxed">
                    {typeof q === "string" || typeof q === "number" ? String(q) : JSON.stringify(q)}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
        {typeof data.estimated_salary_range !== "undefined" && data.estimated_salary_range && (
          <section>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--accent)] mb-3">
              Estimated Salary Range
            </h3>
            <div className="rounded-lg bg-[var(--surface)] border border-[var(--border)] p-4 text-sm">
              {String(data.estimated_salary_range)}
            </div>
          </section>
        )}
      </div>
    );
  }

  return (
    <pre className="whitespace-pre-wrap font-mono text-sm text-[var(--muted)] leading-relaxed p-4 rounded-lg bg-[var(--surface)] border border-[var(--border)] overflow-auto max-h-[32rem]">
      {result}
    </pre>
  );
}

export default function Home() {
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const analyze = async () => {
    setError("");
    setLoading(true);
    setResult("");
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobDescription }),
      });

      const text = await res.text();
      let data: { result?: string; error?: string };
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        throw new Error(res.ok ? "Invalid response from server" : text || `Request failed (${res.status})`);
      }

      if (!res.ok) throw new Error(data.error || `Analysis failed (${res.status})`);
      setResult(data.result ?? "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <div className="max-w-2xl mx-auto px-6 py-16">
        <header className="text-center mb-12">
          <h1 className="text-3xl font-bold tracking-tight mb-2">
            AI Job Analyzer
          </h1>
          <p className="text-[var(--muted)] text-lg">
            Paste a job description and get skills, candidate profiles, and interview questions
          </p>
        </header>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (jobDescription.trim() && !loading) analyze();
          }}
          className="space-y-6"
        >
          <div className="rounded-xl bg-[var(--surface)] border border-[var(--border)] p-1 shadow-lg shadow-black/20">
            <textarea
              className="w-full min-h-[12rem] p-5 bg-transparent resize-y focus:outline-none placeholder:text-[var(--muted)] text-[var(--foreground)]"
              rows={8}
              placeholder="Paste job description here..."
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            disabled={loading || !jobDescription.trim()}
            className="w-full py-3.5 px-6 rounded-xl font-semibold bg-[var(--accent)] text-[var(--background)] hover:bg-[var(--accent-hover)] active:bg-[var(--accent-muted)] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-[var(--accent)] transition-colors duration-200 ring-2 ring-[var(--accent)]/30 focus:ring-4 focus:ring-[var(--accent)]/50 focus:outline-none"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="size-4 border-2 border-[var(--background)] border-t-transparent rounded-full animate-spin" />
                Analyzing...
              </span>
            ) : (
              "Analyze Job Description"
            )}
          </button>
        </form>

        <div className="mt-6 space-y-6">
          {error && (
            <div className="rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-400">
              {error}
            </div>
          )}

          {result && (
            <div className="pt-6 border-t border-[var(--border)]">
              <h2 className="text-lg font-semibold mb-4">Analysis Results</h2>
              <ResultDisplay result={result} />
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
