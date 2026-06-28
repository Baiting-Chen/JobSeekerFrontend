"use client";
import { useState, useEffect, useRef, type ChangeEvent } from "react";
import { useAuth } from "@/context/AuthContext";

const API_BASE = "http://localhost:3001/api/v1";

interface ResumeUploadCardProps {
  onResumeChange?: (hasResume: boolean) => void;
}

export function ResumeUploadCard({ onResumeChange }: ResumeUploadCardProps) {
  const { authFetch, accessToken } = useAuth();
  const [resumeFileName, setResumeFileName] = useState<string | null>(null);
  const [resumeText, setResumeText] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await authFetch(`${API_BASE}/users/me/resume`);
        if (!res.ok) return;
        const data = await res.json();
        setResumeFileName(data.resumeFileName);
        setResumeText(data.resumeText);
        onResumeChange?.(!!data.resumeFileName);
      } catch {
        // keep empty state
      } finally {
        setIsLoading(false);
      }
    })();
  }, [authFetch, onResumeChange]);

  const handleDelete = async () => {
    setError(null);
    setSuccessMessage(null);
    setIsDeleting(true);
    try {
      await authFetch(`${API_BASE}/users/me/resume`, { method: "DELETE" });
      setResumeFileName(null);
      setResumeText(null);
      onResumeChange?.(false);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (!validTypes.includes(file.type)) {
      setError("Only PDF and DOCX files are supported.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("File must be under 5 MB.");
      return;
    }

    setError(null);
    setSuccessMessage(null);
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("resume", file);

      const res = await fetch(`${API_BASE}/users/me/resume`, {
        method: "POST",
        credentials: "include",
        headers: {
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? data.message ?? "Upload failed.");
      }

      const data = await res.json();
      setResumeFileName(data.resumeFileName);
      onResumeChange?.(true);

      const refreshRes = await authFetch(`${API_BASE}/users/me/resume`);
      if (refreshRes.ok) {
        const refreshData = await refreshRes.json();
        setResumeText(refreshData.resumeText);
      }

      setSuccessMessage("Resume uploaded successfully.");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  if (isLoading) {
    return <div className="text-slate-400">Loading...</div>;
  }

  return (
    <>
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h2 className="mb-1 text-lg font-bold text-slate-800">Your Resume</h2>
        <p className="mb-6 text-sm text-slate-400">
          Upload your resume (PDF or DOCX, max 5 MB) to use it across all
          features.
        </p>

        {resumeFileName ? (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3">
            <span className="text-sm font-medium text-green-700">
              Current file:
            </span>
            <span className="text-sm text-green-600">{resumeFileName}</span>
          </div>
        ) : (
          <div className="mb-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-center text-sm text-slate-400">
            No resume uploaded yet.
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx"
          className="hidden"
          onChange={handleFileChange}
          disabled={isUploading}
        />
        <div className="flex gap-3">
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading || isDeleting}
            className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
          >
            {isUploading
              ? "Uploading..."
              : resumeFileName
                ? "Replace Resume"
                : "Upload Resume"}
          </button>
          {resumeFileName && (
            <button
              onClick={handleDelete}
              disabled={isUploading || isDeleting}
              className="rounded-xl border border-red-200 bg-white px-5 py-2.5 text-sm font-semibold text-red-500 transition-colors hover:bg-red-50 disabled:opacity-50"
            >
              {isDeleting ? "Deleting..." : "Delete Resume"}
            </button>
          )}
        </div>

        {error && (
          <p className="mt-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">
            {error}
          </p>
        )}
        {successMessage && (
          <p className="mt-4 rounded-lg bg-green-50 px-4 py-2 text-sm text-green-600">
            {successMessage}
          </p>
        )}
      </div>

      {resumeText && (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h2 className="mb-4 text-lg font-bold text-slate-800">
            Resume Content
          </h2>
          <pre className="max-h-96 overflow-y-auto rounded-xl bg-slate-50 p-5 text-sm leading-relaxed whitespace-pre-wrap wrap-break-word text-slate-700">
            {resumeText}
          </pre>
        </div>
      )}
    </>
  );
}
