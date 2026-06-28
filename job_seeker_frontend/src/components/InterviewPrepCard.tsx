"use client";
import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import type { Application } from "@/components/ApplicationTable";

const API_BASE = "http://localhost:3001/api/v1";

type QuestionCategory = "technical" | "behavioral" | "situational";
type Difficulty = "easy" | "medium" | "hard";
type QuestionSource = "role_based" | "resume_based" | "gap_based";

interface InterviewQuestion {
  question: string;
  category: QuestionCategory;
  difficulty: Difficulty;
  focusArea: string;
  questionSource: QuestionSource;
  whatToCover: string[];
}

const categoryLabels: Record<QuestionCategory, string> = {
  technical: "Technical",
  behavioral: "Behavioral",
  situational: "Situational",
};

const categoryStyles: Record<QuestionCategory, string> = {
  technical: "bg-blue-100 text-blue-700",
  behavioral: "bg-purple-100 text-purple-700",
  situational: "bg-amber-100 text-amber-700",
};

const difficultyStyles: Record<Difficulty, string> = {
  easy: "bg-green-100 text-green-700",
  medium: "bg-amber-100 text-amber-700",
  hard: "bg-red-100 text-red-600",
};

const sourceLabels: Record<QuestionSource, string> = {
  role_based: "Role-based",
  resume_based: "Resume-based",
  gap_based: "Gap-based",
};

const sourceStyles: Record<QuestionSource, string> = {
  role_based: "bg-slate-100 text-slate-600",
  resume_based: "bg-indigo-100 text-indigo-700",
  gap_based: "bg-orange-100 text-orange-700",
};

interface InterviewPrepCardProps {
  hasResume: boolean;
}

export function InterviewPrepCard({ hasResume }: InterviewPrepCardProps) {
  const { authFetch } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [selectedAppId, setSelectedAppId] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [questions, setQuestions] = useState<InterviewQuestion[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cache, setCache] = useState<Record<string, InterviewQuestion[]>>({});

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
    setQuestions(cache[selectedAppId] ?? null);
    setError(null);
  }, [selectedAppId]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleGenerate = async (force = false) => {
    if (!selectedAppId) return;
    setQuestions(null);
    setError(null);
    setIsGenerating(true);
    try {
      const res = await authFetch(`${API_BASE}/interview-prep`, {
        method: "POST",
        body: JSON.stringify({ applicationId: selectedAppId, ...(force && { force: true }) }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? data.message ?? "Generation failed.");
      }
      const data = await res.json();
      setCache((prev) => ({ ...prev, [selectedAppId]: data.questions }));
      setQuestions(data.questions);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsGenerating(false);
    }
  };

  const grouped = questions
    ? (["technical", "behavioral", "situational"] as QuestionCategory[]).reduce(
        (acc, cat) => {
          const items = questions.filter((q) => q.category === cat);
          if (items.length > 0) acc[cat] = items;
          return acc;
        },
        {} as Partial<Record<QuestionCategory, InterviewQuestion[]>>,
      )
    : null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <h2 className="mb-1 text-lg font-bold text-slate-800">Interview Questions</h2>
      <p className="mb-6 text-sm text-slate-400">
        Get tailored interview questions based on the job description.
      </p>

      {!hasResume && (
        <p className="mb-5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500">
          Upload your resume on the Resume Scanner page to also get resume-based and gap-based questions.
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
          onClick={() => handleGenerate()}
          disabled={!selectedAppId || isGenerating}
          className="rounded-xl bg-blue-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-400 disabled:opacity-50"
        >
          {isGenerating ? "Generating..." : "Generate"}
        </button>
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">{error}</p>
      )}

      {grouped && (
        <div className="mt-6 space-y-6">
          <div className="flex justify-end">
            <button
              onClick={() => handleGenerate(true)}
              disabled={isGenerating}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50"
            >
              Regenerate
            </button>
          </div>
          {(Object.entries(grouped) as [QuestionCategory, InterviewQuestion[]][]).map(([cat, qs]) => (
            <div key={cat}>
              <p className="mb-3 text-xs font-semibold tracking-wide text-slate-400 uppercase">
                {categoryLabels[cat]}
              </p>
              <div className="space-y-3">
                {qs.map((q, i) => (
                  <div key={i} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                    <p className="mb-3 font-medium text-slate-800">{q.question}</p>
                    <div className="mb-3 flex flex-wrap gap-2">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${categoryStyles[cat]}`}>
                        {categoryLabels[cat]}
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${difficultyStyles[q.difficulty]}`}>
                        {q.difficulty}
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${sourceStyles[q.questionSource]}`}>
                        {sourceLabels[q.questionSource]}
                      </span>
                      <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                        {q.focusArea}
                      </span>
                    </div>
                    {q.whatToCover.length > 0 && (
                      <ul className="space-y-1 border-t border-slate-200 pt-3">
                        {q.whatToCover.map((point, j) => (
                          <li key={j} className="flex gap-2 text-sm text-slate-500">
                            <span className="mt-0.5 shrink-0 text-indigo-400">·</span>
                            {point}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
