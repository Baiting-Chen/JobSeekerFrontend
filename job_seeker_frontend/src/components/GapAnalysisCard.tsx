"use client";
import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import type { Application } from "@/components/ApplicationTable";

const API_BASE = "http://localhost:3001/api/v1";

interface RequiredSkill {
  skill: string;
  category: "must_have" | "nice_to_have";
  matchLevel: "strong" | "weak" | "missing";
  evidence: string | null;
}

interface GapAnalysisResult {
  overallMatch: number;
  breakdown: { mustHaveScore: number | null; niceToHaveScore: number | null };
  requiredSkills: RequiredSkill[];
  matchedSkills: string[];
  missingSkills: string[];
  suggestions: string[];
}

function MatchScore({ score }: { score: number }) {
  const color =
    score >= 71
      ? "text-green-600"
      : score >= 41
        ? "text-amber-500"
        : "text-red-500";
  const barColor =
    score >= 71
      ? "bg-green-500"
      : score >= 41
        ? "bg-amber-400"
        : "bg-red-400";

  return (
    <div className="flex items-center gap-4">
      <span className={`text-4xl font-bold ${color}`}>{score}%</span>
      <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}

interface GapAnalysisCardProps {
  hasResume: boolean;
}

export function GapAnalysisCard({ hasResume }: GapAnalysisCardProps) {
  const { authFetch } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [selectedAppId, setSelectedAppId] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<GapAnalysisResult | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [resultsCache, setResultsCache] = useState<Record<string, GapAnalysisResult>>({});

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
    setAnalysisResult(resultsCache[selectedAppId] ?? null);
    setAnalysisError(null);
  }, [selectedAppId]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleAnalyze = async (force = false) => {
    if (!selectedAppId) return;

    setAnalysisResult(null);
    setAnalysisError(null);
    setIsAnalyzing(true);
    try {
      const res = await authFetch(`${API_BASE}/gap-analysis`, {
        method: "POST",
        body: JSON.stringify({ applicationId: selectedAppId, ...(force && { force: true }) }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? data.message ?? "Analysis failed.");
      }

      const result: GapAnalysisResult = await res.json();
      setResultsCache((prev) => ({ ...prev, [selectedAppId]: result }));
      setAnalysisResult(result);
    } catch (err) {
      setAnalysisError((err as Error).message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const selectedApp = applications.find((a) => a.id === selectedAppId) ?? null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <h2 className="mb-1 text-lg font-bold text-slate-800">Job Fit Analysis</h2>
      <p className="mb-6 text-sm text-slate-400">
        Select a saved application to see how well your resume matches the role.
      </p>

      {!hasResume && (
        <p className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
          Upload your resume above before running an analysis.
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
            {applications.length === 0
              ? "No applications saved yet"
              : "Select a job application..."}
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
          {isAnalyzing ? "Analyzing..." : "Analyze Fit"}
        </button>
      </div>

      {selectedApp && (
        <p className="mt-2 text-xs text-slate-400">
          {[selectedApp.company, selectedApp.position, selectedApp.location]
            .filter(Boolean)
            .join(" · ")}
        </p>
      )}

      {analysisError && (
        <p className="mt-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">
          {analysisError}
        </p>
      )}

      {analysisResult && (
        <div className="mt-6 space-y-5">
          <div className="rounded-xl bg-slate-50 p-5">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
                Overall Match
              </p>
              <button
                onClick={() => handleAnalyze(true)}
                disabled={isAnalyzing}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-white disabled:opacity-50"
              >
                Regenerate
              </button>
            </div>
            <MatchScore score={analysisResult.overallMatch} />
          </div>

          {(analysisResult.breakdown.mustHaveScore !== null ||
            analysisResult.breakdown.niceToHaveScore !== null) && (
            <div className="grid grid-cols-2 gap-4">
              {analysisResult.breakdown.mustHaveScore !== null && (
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="mb-1 text-xs font-semibold tracking-wide text-slate-400 uppercase">
                    Must-Have
                  </p>
                  <span className="text-2xl font-bold text-slate-700">
                    {analysisResult.breakdown.mustHaveScore}%
                  </span>
                </div>
              )}
              {analysisResult.breakdown.niceToHaveScore !== null && (
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="mb-1 text-xs font-semibold tracking-wide text-slate-400 uppercase">
                    Nice-to-Have
                  </p>
                  <span className="text-2xl font-bold text-slate-700">
                    {analysisResult.breakdown.niceToHaveScore}%
                  </span>
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-green-50 p-5">
              <p className="mb-3 text-xs font-semibold tracking-wide text-green-600 uppercase">
                Matched Skills
              </p>
              {analysisResult.matchedSkills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {analysisResult.matchedSkills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-green-600">None identified.</p>
              )}
            </div>

            <div className="rounded-xl bg-red-50 p-5">
              <p className="mb-3 text-xs font-semibold tracking-wide text-red-500 uppercase">
                Missing Skills
              </p>
              {analysisResult.missingSkills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {analysisResult.missingSkills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-600"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-red-500">None identified.</p>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 p-5">
            <p className="mb-3 text-xs font-semibold tracking-wide text-slate-400 uppercase">
              Suggestions
            </p>
            <ul className="space-y-2">
              {analysisResult.suggestions.map((s, i) => (
                <li key={i} className="flex gap-2 text-sm text-slate-600">
                  <span className="mt-0.5 shrink-0 text-indigo-400">→</span>
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
