"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import type { Application } from "@/components/ApplicationTable";

const API_BASE = "http://localhost:3001/api/v1";

// ── Types ──────────────────────────────────────────────────────────────────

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
  weakSkills: string[];
  missingSkills: string[];
  suggestions: string[];
}

interface CheckIssue {
  type: string;
  description: string;
}

interface CheckResult {
  passed: boolean;
  severity: "none" | "minor" | "major";
  issues: CheckIssue[];
}

interface CoverLetterResult {
  content: string;
  check: CheckResult;
  rewriteCount: number;
}

type QuestionCategory = "technical" | "behavioral" | "situational";
type QuestionSource = "role_based" | "resume_based" | "gap_based";

interface InterviewQuestion {
  question: string;
  category: QuestionCategory;
  difficulty: "easy" | "medium" | "hard";
  focusArea: string;
  questionSource: QuestionSource;
  whatToCover: string[];
}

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

interface PackResult {
  route: "good_fit" | "low_fit";
  gapAnalysis: GapAnalysisResult;
  resumeImprovementPlan: ResumeImprovementResult | null;
  coverLetter: CoverLetterResult | null;
  interviewPrep: { questions: InterviewQuestion[] } | null;
}

// ── Small shared UI ─────────────────────────────────────────────────────────

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-3 text-xs font-semibold tracking-wide text-slate-400 uppercase">
      {children}
    </p>
  );
}

function Badge({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}>
      {children}
    </span>
  );
}

// ── Gap Analysis section ────────────────────────────────────────────────────

function GapAnalysisSection({ ga }: { ga: GapAnalysisResult }) {
  const score = ga.overallMatch;
  const scoreColor = score >= 71 ? "text-green-600" : score >= 41 ? "text-amber-500" : "text-red-500";
  const barColor = score >= 71 ? "bg-green-500" : score >= 41 ? "bg-amber-400" : "bg-red-400";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm space-y-5">
      <h2 className="text-lg font-bold text-slate-800">Job Fit Analysis</h2>

      <div className="rounded-xl bg-slate-50 p-5">
        <SectionHeading>Overall Match</SectionHeading>
        <div className="flex items-center gap-4">
          <span className={`text-4xl font-bold ${scoreColor}`}>{score}%</span>
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-100">
            <div className={`h-full rounded-full transition-all duration-500 ${barColor}`} style={{ width: `${score}%` }} />
          </div>
        </div>
      </div>

      {(ga.breakdown.mustHaveScore !== null || ga.breakdown.niceToHaveScore !== null) && (
        <div className="grid grid-cols-2 gap-4">
          {ga.breakdown.mustHaveScore !== null && (
            <div className="rounded-xl bg-slate-50 p-4">
              <SectionHeading>Must-Have</SectionHeading>
              <span className="text-2xl font-bold text-slate-700">{ga.breakdown.mustHaveScore}%</span>
            </div>
          )}
          {ga.breakdown.niceToHaveScore !== null && (
            <div className="rounded-xl bg-slate-50 p-4">
              <SectionHeading>Nice-to-Have</SectionHeading>
              <span className="text-2xl font-bold text-slate-700">{ga.breakdown.niceToHaveScore}%</span>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl bg-green-50 p-5">
          <SectionHeading>Matched Skills</SectionHeading>
          {ga.matchedSkills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {ga.matchedSkills.map((s) => (
                <Badge key={s} className="bg-green-100 text-green-700">{s}</Badge>
              ))}
            </div>
          ) : (
            <p className="text-sm text-green-600">None identified.</p>
          )}
        </div>
        <div className="rounded-xl bg-amber-50 p-5">
          <SectionHeading>Partial Match</SectionHeading>
          {ga.weakSkills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {ga.weakSkills.map((s) => (
                <Badge key={s} className="bg-amber-100 text-amber-700">{s}</Badge>
              ))}
            </div>
          ) : (
            <p className="text-sm text-amber-600">None.</p>
          )}
        </div>
        <div className="rounded-xl bg-red-50 p-5 sm:col-span-2">
          <SectionHeading>Missing Skills</SectionHeading>
          {ga.missingSkills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {ga.missingSkills.map((s) => (
                <Badge key={s} className="bg-red-100 text-red-600">{s}</Badge>
              ))}
            </div>
          ) : (
            <p className="text-sm text-red-500">None — great fit!</p>
          )}
        </div>
      </div>

      {ga.suggestions.length > 0 && (
        <div className="rounded-xl border border-slate-200 p-5">
          <SectionHeading>Suggestions</SectionHeading>
          <ul className="space-y-2">
            {ga.suggestions.map((s, i) => (
              <li key={i} className="flex gap-2 text-sm text-slate-600">
                <span className="mt-0.5 shrink-0 text-indigo-400">→</span>
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// ── Cover Letter section ────────────────────────────────────────────────────

function CoverLetterSection({
  cl,
  onCopy,
  copied,
}: {
  cl: CoverLetterResult;
  onCopy: (text: string) => void;
  copied: boolean;
}) {
  const checkStyle =
    cl.check.severity === "major"
      ? "border-red-200 bg-red-50 text-red-700"
      : cl.check.severity === "minor"
        ? "border-amber-200 bg-amber-50 text-amber-700"
        : "border-green-200 bg-green-50 text-green-700";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm space-y-5">
      <h2 className="text-lg font-bold text-slate-800">Cover Letter</h2>

      <div className={`rounded-xl border px-4 py-3 ${checkStyle}`}>
        <p className="mb-1 text-xs font-semibold uppercase tracking-wide">
          Safety Check —{" "}
          {cl.check.severity === "none"
            ? "Passed"
            : cl.check.severity === "minor"
              ? "Minor issues"
              : "Major issues"}
        </p>
        {cl.check.issues.length > 0 && (
          <ul className="mt-1 space-y-0.5">
            {cl.check.issues.map((issue, i) => (
              <li key={i} className="text-sm">· {issue.description}</li>
            ))}
          </ul>
        )}
        {cl.rewriteCount > 0 && !cl.check.passed && (
          <p className="mt-1 text-xs opacity-70">
            Auto-rewrite attempted {cl.rewriteCount}× — manual review recommended.
          </p>
        )}
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <SectionHeading>Content</SectionHeading>
          <button
            onClick={() => onCopy(cl.content)}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50"
          >
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>
        <pre className="max-h-128 overflow-y-auto rounded-xl bg-slate-50 p-5 text-sm leading-relaxed whitespace-pre-wrap text-slate-700">
          {cl.content}
        </pre>
      </div>
    </div>
  );
}

// ── Interview Prep section ──────────────────────────────────────────────────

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
const difficultyStyles = {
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

function InterviewPrepSection({ questions }: { questions: InterviewQuestion[] }) {
  const grouped = (["technical", "behavioral", "situational"] as QuestionCategory[]).reduce(
    (acc, cat) => {
      const items = questions.filter((q) => q.category === cat);
      if (items.length > 0) acc[cat] = items;
      return acc;
    },
    {} as Partial<Record<QuestionCategory, InterviewQuestion[]>>,
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm space-y-6">
      <h2 className="text-lg font-bold text-slate-800">Interview Questions</h2>

      {(Object.entries(grouped) as [QuestionCategory, InterviewQuestion[]][]).map(([cat, qs]) => (
        <div key={cat}>
          <SectionHeading>{categoryLabels[cat]}</SectionHeading>
          <div className="space-y-3">
            {qs.map((q, i) => (
              <div key={i} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="mb-3 font-medium text-slate-800">{q.question}</p>
                <div className="mb-3 flex flex-wrap gap-2">
                  <Badge className={categoryStyles[cat]}>{categoryLabels[cat]}</Badge>
                  <Badge className={difficultyStyles[q.difficulty]}>{q.difficulty}</Badge>
                  <Badge className={sourceStyles[q.questionSource]}>{sourceLabels[q.questionSource]}</Badge>
                  <Badge className="bg-slate-200 text-slate-600">{q.focusArea}</Badge>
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
  );
}

// ── Resume Improvement section ──────────────────────────────────────────────

function ResumeImprovementSection({ plan }: { plan: ResumeImprovementResult }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm space-y-5">
      <h2 className="text-lg font-bold text-slate-800">Resume Improvement Plan</h2>

      <div
        className={`rounded-xl border p-5 ${
          plan.shouldApplyNow ? "border-green-200 bg-green-50" : "border-amber-200 bg-amber-50"
        }`}
      >
        <Badge
          className={`mb-2 block w-fit ${
            plan.shouldApplyNow ? "bg-green-200 text-green-800" : "bg-amber-200 text-amber-800"
          }`}
        >
          {plan.shouldApplyNow ? "Ready to Apply" : "Improve First"}
        </Badge>
        <p className="text-sm text-slate-700">{plan.summary}</p>
      </div>

      {plan.priorityGaps.length > 0 && (
        <div>
          <SectionHeading>Priority Gaps</SectionHeading>
          <div className="space-y-3">
            {plan.priorityGaps.map((gap, i) => (
              <div key={i} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <div className="mb-2 flex flex-wrap gap-2">
                  <Badge className="bg-red-100 text-red-600">{gap.skill}</Badge>
                  <Badge className="bg-slate-200 text-slate-600">
                    {gap.category === "must_have" ? "Must-have" : "Nice-to-have"}
                  </Badge>
                  <Badge className="bg-slate-200 text-slate-600">{gap.matchLevel}</Badge>
                </div>
                <p className="text-sm text-slate-600">{gap.recommendation}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {plan.resumeRewriteSuggestions.length > 0 && (
        <div>
          <SectionHeading>Resume Rewrite Suggestions</SectionHeading>
          <div className="space-y-3">
            {plan.resumeRewriteSuggestions.map((s, i) => (
              <div key={i} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <div className="mb-2 flex flex-wrap gap-2">
                  <Badge className="bg-indigo-100 text-indigo-700">{s.targetSkill}</Badge>
                  {s.canBeSupportedByCurrentResume && (
                    <Badge className="bg-green-100 text-green-700">Can add now</Badge>
                  )}
                </div>
                <p className="text-sm text-slate-600">{s.suggestion}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {plan.projectSuggestions.length > 0 && (
        <div>
          <SectionHeading>Project Suggestions</SectionHeading>
          <div className="space-y-3">
            {plan.projectSuggestions.map((p, i) => (
              <div key={i} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="mb-1 font-medium text-slate-800">{p.title}</p>
                <p className="mb-3 text-sm text-slate-500">{p.description}</p>
                <div className="flex flex-wrap gap-1.5">
                  {p.skillsAddressed.map((skill) => (
                    <Badge key={skill} className="bg-slate-200 text-slate-600">{skill}</Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Page ────────────────────────────────────────────────────────────────────

export default function InterviewPrepPage() {
  const { authFetch } = useAuth();
  const [hasResume, setHasResume] = useState<boolean | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [selectedAppId, setSelectedAppId] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<PackResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [cache, setCache] = useState<Record<string, PackResult>>(() => {
    if (typeof window === "undefined") return {};
    try {
      const stored = sessionStorage.getItem("job-app-pack-cache");
      return stored ? (JSON.parse(stored) as Record<string, PackResult>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      sessionStorage.setItem("job-app-pack-cache", JSON.stringify(cache));
    } catch {
      // quota exceeded, ignore
    }
  }, [cache]);

  useEffect(() => {
    (async () => {
      try {
        const [resumeRes, appsRes] = await Promise.all([
          authFetch(`${API_BASE}/users/me/resume`),
          authFetch(`${API_BASE}/applications`),
        ]);
        if (resumeRes.ok) {
          const data = await resumeRes.json();
          setHasResume(!!data.resumeFileName);
        } else {
          setHasResume(false);
        }
        if (appsRes.ok) setApplications(await appsRes.json());
      } catch {
        setHasResume(false);
      }
    })();
  }, [authFetch]);

  useEffect(() => {
    setResult(cache[selectedAppId] ?? null);
    setError(null);
  }, [selectedAppId, cache]);

  const handleGenerate = async (force = false) => {
    if (!selectedAppId) return;
    setResult(null);
    setError(null);
    setIsGenerating(true);
    try {
      const res = await authFetch(`${API_BASE}/application-pack`, {
        method: "POST",
        body: JSON.stringify({
          applicationId: selectedAppId,
          ...(force && {
            forceGapAnalysis: true,
            forceCoverLetter: true,
            forceInterviewPrep: true,
            forceResumeImprovement: true,
          }),
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? data.message ?? "Generation failed.");
      }
      const data: PackResult = await res.json();
      setCache((prev) => ({ ...prev, [selectedAppId]: data }));
      setResult(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (hasResume === null) {
    return (
      <div className="mx-auto max-w-3xl">
        <p className="text-sm text-slate-400">Loading...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Entry card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="mb-1 text-xl font-bold text-slate-800">Application Pack</h1>
        <p className="mb-6 text-sm text-slate-400">
          Select a saved job and generate your full prep pack — gap analysis, cover letter, and interview questions — in one click.
        </p>

        {!hasResume ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-5 py-4">
            <p className="mb-1 font-medium text-amber-800">Resume required</p>
            <p className="mb-3 text-sm text-amber-700">
              Upload your resume first so we can run a gap analysis and tailor your cover letter and interview questions.
            </p>
            <Link
              href="/resume-scanner"
              className="inline-block rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-amber-400"
            >
              Go to Resume Scanner →
            </Link>
          </div>
        ) : (
          <>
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
                {isGenerating ? "Generating…" : "Generate"}
              </button>
            </div>
            {result && (
              <div className="mt-3 flex items-center justify-between">
                <span className={`text-xs font-medium ${result.route === "good_fit" ? "text-green-600" : "text-amber-600"}`}>
                  {result.route === "good_fit" ? "Good fit — cover letter & interview prep generated" : "Low fit — resume improvement plan generated"}
                </span>
                <button
                  onClick={() => handleGenerate(true)}
                  disabled={isGenerating}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50"
                >
                  Regenerate
                </button>
              </div>
            )}
          </>
        )}

        {error && (
          <p className="mt-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">{error}</p>
        )}
      </div>

      {/* Results */}
      {result && (
        <>
          <GapAnalysisSection ga={result.gapAnalysis} />

          {result.route === "good_fit" && result.coverLetter && (
            <CoverLetterSection cl={result.coverLetter} onCopy={handleCopy} copied={copied} />
          )}

          {result.route === "good_fit" && result.interviewPrep && (
            <InterviewPrepSection questions={result.interviewPrep.questions} />
          )}

          {result.route === "low_fit" && result.resumeImprovementPlan && (
            <ResumeImprovementSection plan={result.resumeImprovementPlan} />
          )}
        </>
      )}
    </div>
  );
}
