"use client";
import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import type { Application } from "@/components/ApplicationTable";

const API_BASE = "http://localhost:3001/api/v1";

interface CheckIssue {
  type: string;
  description: string;
}

interface CheckResult {
  passed: boolean;
  severity: "none" | "minor" | "major";
  issues: CheckIssue[];
}

interface CoverLetterCacheEntry {
  content: string;
  check: CheckResult;
}

interface CoverLetterCardProps {
  hasResume: boolean;
}

export function CoverLetterCard({ hasResume }: CoverLetterCardProps) {
  const { authFetch } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [selectedAppId, setSelectedAppId] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [content, setContent] = useState<string | null>(null);
  const [check, setCheck] = useState<CheckResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cache, setCache] = useState<Record<string, CoverLetterCacheEntry>>({});
  const [copied, setCopied] = useState(false);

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
    const cached = cache[selectedAppId] ?? null;
    setContent(cached?.content ?? null);
    setCheck(cached?.check ?? null);
    setError(null);
  }, [selectedAppId]); // eslint-disable-line react-hooks/exhaustive-deps

  const generate = async (force = false) => {
    if (!selectedAppId) return;
    setContent(null);
    setCheck(null);
    setError(null);
    setIsGenerating(true);
    try {
      const res = await authFetch(`${API_BASE}/cover-letter`, {
        method: "POST",
        body: JSON.stringify({ applicationId: selectedAppId, ...(force && { force: true }) }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? data.message ?? "Generation failed.");
      }
      const data = await res.json();
      const entry: CoverLetterCacheEntry = { content: data.content, check: data.check };
      setCache((prev) => ({ ...prev, [selectedAppId]: entry }));
      setContent(data.content);
      setCheck(data.check);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async () => {
    if (!content) return;
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const checkBannerStyle =
    check?.severity === "major"
      ? "border-red-200 bg-red-50 text-red-700"
      : check?.severity === "minor"
        ? "border-amber-200 bg-amber-50 text-amber-700"
        : "border-green-200 bg-green-50 text-green-700";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <h2 className="mb-1 text-lg font-bold text-slate-800">Cover Letter</h2>
      <p className="mb-6 text-sm text-slate-400">
        Generate a tailored cover letter based on your resume and the job description.
      </p>

      {!hasResume && (
        <p className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
          Upload your resume on the Resume Scanner page before generating a cover letter.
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
          onClick={() => generate()}
          disabled={!selectedAppId || !hasResume || isGenerating}
          className="rounded-xl bg-blue-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-400 disabled:opacity-50"
        >
          {isGenerating ? "Generating..." : "Generate"}
        </button>
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">{error}</p>
      )}

      {content && (
        <div className="mt-6">
          {check && (
            <div className={`mb-4 rounded-xl border px-4 py-3 ${checkBannerStyle}`}>
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide">
                Safety Check — {check.severity === "none" ? "Passed" : check.severity === "minor" ? "Minor issues" : "Major issues"}
              </p>
              {check.issues.length > 0 && (
                <ul className="mt-1 space-y-0.5">
                  {check.issues.map((issue, i) => (
                    <li key={i} className="text-sm">· {issue.description}</li>
                  ))}
                </ul>
              )}
              {!check.passed && (
                <button
                  onClick={() => generate(true)}
                  disabled={isGenerating}
                  className="mt-2 rounded-lg border border-current/30 px-3 py-1 text-xs font-medium transition-colors hover:bg-black/5 disabled:opacity-50"
                >
                  Regenerate
                </button>
              )}
            </div>
          )}

          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
              Cover Letter
            </p>
            <div className="flex gap-2">
              <button
                onClick={handleCopy}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50"
              >
                {copied ? "Copied!" : "Copy"}
              </button>
              {check?.passed && (
                <button
                  onClick={() => generate(true)}
                  disabled={isGenerating}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50"
                >
                  Regenerate
                </button>
              )}
            </div>
          </div>
          <pre className="max-h-128 overflow-y-auto rounded-xl bg-slate-50 p-5 text-sm leading-relaxed whitespace-pre-wrap text-slate-700">
            {content}
          </pre>
        </div>
      )}
    </div>
  );
}
