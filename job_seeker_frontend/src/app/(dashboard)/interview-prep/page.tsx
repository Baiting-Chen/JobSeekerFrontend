"use client";
import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { GapAnalysisCard } from "@/components/GapAnalysisCard";
import { CoverLetterCard } from "@/components/CoverLetterCard";
import { InterviewPrepCard } from "@/components/InterviewPrepCard";

const API_BASE = "http://localhost:3001/api/v1";
type Tab = "fit" | "cover-letter" | "interview";

const tabs: { id: Tab; label: string }[] = [
  { id: "fit", label: "Job Fit Analysis" },
  { id: "cover-letter", label: "Cover Letter" },
  { id: "interview", label: "Interview Questions" },
];

export default function InterviewPrepPage() {
  const { authFetch } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>("fit");
  const [hasResume, setHasResume] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await authFetch(`${API_BASE}/users/me/resume`);
        if (!res.ok) return;
        const data = await res.json();
        setHasResume(!!data.resumeFileName);
      } catch {
        // keep false
      }
    })();
  }, [authFetch]);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 rounded-lg py-2.5 text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? "bg-sky-800 text-white"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "fit" && <GapAnalysisCard hasResume={hasResume} />}
      {activeTab === "cover-letter" && <CoverLetterCard hasResume={hasResume} />}
      {activeTab === "interview" && <InterviewPrepCard />}
    </div>
  );
}
