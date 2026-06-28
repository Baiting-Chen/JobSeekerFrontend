"use client";
import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import type { Application } from "@/components/ApplicationTable";

const API_BASE = "http://localhost:3001/api/v1";

interface PriorityGap {
  skill: string;
  category: "must_have" | "nice_to_have";
  matchLevel: "missing" | "weak";
  recommendation: string;
}

interface RewriteSuggestion {
  targetSkill: string;
  suggestion: string;
  canBeSupportedByCurrentResume: boolean;
}

interface ProjectSuggestion {
  title: string;
  description: string;
  skillsAddressed: string[];
}

interface ResumeImprovementResult {
  summary: string;
  shouldApplyNow: boolean;
  priorityGaps: PriorityGap[];
  resumeRewriteSuggestions: RewriteSuggestion[];
  projectSuggestions: ProjectSuggestion[];
}

interface ResumeImprovementCardProps {
  hasResume: boolean;
}

export function ResumeImprovementCard({ hasResume }: ResumeImprovementCardProps) {
  const { authFetch } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [selectedAppId, setSelectedAppId] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<ResumeImprovementResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cache, setCache] = useState<Record<string, ResumeImprovementResult>>({});

  useEffect(() => {
    (async () => {
      try {
        const res = await authFetch(`${API_BASE}/applications`);
        if (!res.ok) return;
        setApplications(await res.json());
      } catch {
        // keep empty list
      }
    })();
  }, [authFetch]);

  useEffect(() => {
    setResult(cache[selectedAppId] ?? null);
    setError(null);
  }, [selectedAppId]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleAnalyze = async (force = false) => {
    if (!selectedAppId) return;
    setResult(null);
    setError(null);
    setIsAnalyzing(true);
    try {
      const res = await authFetch(`${API_BASE}/resume-improvement`, {
        method: "POST",
        body: JSON.stringify({ applicationId: selectedAppId, ...(force && { force: true }) }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? data.message ?? "Analysis failed.");
      }
      const data: ResumeImprovementResult = await res.json();
      setCache((prev) => ({ ...prev, [selectedAppId]: data }));
      setResult(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <h2 className="mb-1 text-lg font-bold text-slate-800">Resume Improvement Plan</h2>
      <p className="mb-6 text-sm text-slate-400">
        Get a personalized plan to strengthen your resume for a specific role before applying.
      </p>

      {!hasResume && (
        <p className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
          Upload your resume on the Resume Scanner page before running an analysis.
        </p>
      )}

      <div className="flex gap-3">
        <select
          value={selectedAppId}
          onChange={(e) => setSelectedAppId(e.target.value)}
          disabled={applications.length === 0}
          className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 disabled:opacity-50"
        >
          <option value="">
            {applications.length === 0 ? "No applications saved yet" : "Select a job application..."}
          </option>
          {applications.map((app) => (
            <option key={app.id} value={app.id}>
              {[app.company, app.position].filter(Boolean).join(" — ") || app.url}
            </option>
          ))}
        </select>

        <button
          onClick={() => handleAnalyze()}
          disabled={!selectedAppId || !hasResume || isAnalyzing}
          className="rounded-xl bg-blue-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-400 disabled:opacity-50"
        >
          {isAnalyzing ? "Analyzing..." : "Analyze"}
        </button>
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">{error}</p>
      )}

      {result && (
        <div className="mt-6 space-y-5">
          {/* Summary + apply-now verdict */}
          <div
            className={`rounded-xl border p-5 ${
              result.shouldApplyNow
                ? "border-green-200 bg-green-50"
                : "border-amber-200 bg-amber-50"
            }`}
          >
            <div className="mb-2 flex items-center gap-2">
              <span
                className={`rounded-full px-3 py-0.5 text-xs font-semibold ${
                  result.shouldApplyNow
                    ? "bg-green-200 text-green-800"
                    : "bg-amber-200 text-amber-800"
                }`}
              >
                {result.shouldApplyNow ? "Ready to Apply" : "Improve First"}
              </span>
              <button
                onClick={() => handleAnalyze(true)}
                disabled={isAnalyzing}
                className="ml-auto rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50"
              >
                Regenerate
              </button>
            </div>
            <p className="text-sm text-slate-700">{result.summary}</p>
          </div>

          {/* Priority gaps */}
          {result.priorityGaps.length > 0 && (
            <div>
              <p className="mb-3 text-xs font-semibold tracking-wide text-slate-400 uppercase">
                Priority Gaps
              </p>
              <div className="space-y-3">
                {result.priorityGaps.map((gap, i) => (
                  <div key={i} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                    <div className="mb-2 flex flex-wrap gap-2">
                      <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-600">
                        {gap.skill}
                      </span>
                      <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                        {gap.category === "must_have" ? "Must-have" : "Nice-to-have"}
                      </span>
                      <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                        {gap.matchLevel}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600">{gap.recommendation}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Resume rewrite suggestions */}
          {result.resumeRewriteSuggestions.length > 0 && (
            <div>
              <p className="mb-3 text-xs font-semibold tracking-wide text-slate-400 uppercase">
                Resume Rewrite Suggestions
              </p>
              <div className="space-y-3">
                {result.resumeRewriteSuggestions.map((s, i) => (
                  <div key={i} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                    <div className="mb-2 flex items-center gap-2">
                      <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
                        {s.targetSkill}
                      </span>
                      {s.canBeSupportedByCurrentResume && (
                        <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700">
                          Can add now
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-600">{s.suggestion}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Project suggestions */}
          {result.projectSuggestions.length > 0 && (
            <div>
              <p className="mb-3 text-xs font-semibold tracking-wide text-slate-400 uppercase">
                Project Suggestions
              </p>
              <div className="space-y-3">
                {result.projectSuggestions.map((p, i) => (
                  <div key={i} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                    <p className="mb-1 font-medium text-slate-800">{p.title}</p>
                    <p className="mb-3 text-sm text-slate-500">{p.description}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {p.skillsAddressed.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-600"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
