"use client";
import { useState, useEffect, type SubmitEvent } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import type { Application } from "@/components/ApplicationTable";

const API_BASE = "http://localhost:3001/api/v1";

interface AddApplicationModalProps {
  isOpen: boolean;
  existingUrls: string[];
  onClose: () => void;
  onAdd: (app: Application) => void;
}

export function AddApplicationModal({
  isOpen,
  existingUrls,
  onClose,
  onAdd,
}: AddApplicationModalProps) {
  const { authFetch } = useAuth();
  const [urlInput, setUrlInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setUrlInput("");
      setErrorMessage(null);
    }
  }, [isOpen]);

  const handleClose = () => {
    if (isLoading) return;
    onClose();
  };

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    if (existingUrls.includes(urlInput)) {
      setErrorMessage("You've already tracked this job link.");
      return;
    }

    setIsLoading(true);
    try {
      const response = await authFetch(`${API_BASE}/jobs/description`, {
        method: "POST",
        body: JSON.stringify({ url: urlInput }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.error ?? errorData.message ?? `Server error: ${response.status}`,
        );
      }

      const jobDetails = await response.json();

      const saveResponse = await authFetch(`${API_BASE}/applications`, {
        method: "POST",
        body: JSON.stringify({
          url: urlInput,
          company: jobDetails.company,
          companyDescription: jobDetails.companyDescription,
          position: jobDetails.position,
          salary: jobDetails.salary,
          location: jobDetails.location,
          requirements: jobDetails.requirements,
          description: jobDetails.description,
        }),
      });

      if (!saveResponse.ok) {
        const errorData = await saveResponse.json().catch(() => ({}));
        throw new Error(
          errorData.error ?? errorData.message ?? `Server error: ${saveResponse.status}`,
        );
      }

      const newApplication: Application = await saveResponse.json();
      onAdd(newApplication);
      onClose();
    } catch (error) {
      setErrorMessage((error as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/40 p-4"
      onClick={handleClose}
    >
      <motion.div
        drag
        dragMomentum={false}
        dragConstraints={{ left: -500, right: 500, top: -300, bottom: 300 }}
        onClick={(e) => e.stopPropagation()}
        className="absolute top-1/2 left-1/2 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-2xl border border-slate-200 bg-white p-8 shadow-2xl active:cursor-grabbing"
      >
        <header className="mb-6 pl-2 text-lg leading-relaxed font-semibold text-slate-700">
          Paste the job posting URL (LinkedIn, Seek, etc.) and we'll extract the
          details for you.
        </header>
        <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
          <div className="mt-2">
            <label className="text-md ml-1 font-semibold text-sky-600">
              Job Posting URL:
            </label>
            <input
              type="url"
              value={urlInput}
              placeholder="https://example.com/jobs/..."
              required
              disabled={isLoading}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 transition-all outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-200 disabled:opacity-50"
              onChange={(e) => setUrlInput(e.target.value)}
            />
          </div>

          {errorMessage && (
            <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">
              {errorMessage}
            </p>
          )}

          <div className="mt-3 flex gap-3">
            <button
              type="button"
              disabled={isLoading}
              className="flex-1 rounded-2xl bg-slate-300 py-2 text-sm hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
              onClick={handleClose}
            >
              Close
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 rounded-2xl bg-blue-400 py-2 text-sm hover:bg-blue-200 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? "Extracting..." : "Confirm"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
