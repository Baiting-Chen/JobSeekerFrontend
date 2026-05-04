"use client";
import { StatCard } from "@/components/StatCard";
import { ApplicationTable, Application } from "@/components/ApplicationTable";
import { useState } from "react";
import { motion } from "framer-motion";

const API_BASE = "http://localhost:3000/api/v1";

export default function Home() {
  const [applicationData, setApplicationData] = useState<Application[]>([]);

  const [urlInput, setUrlInput] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const statCards = [
    { label: "Total Applications", value: applicationData.length },
    { label: "Pending", value: applicationData.filter((a) => a.status === "pending").length },
    { label: "Submitted", value: applicationData.filter((a) => a.status === "submitted").length },
    { label: "Inactive", value: applicationData.filter((a) => a.status === "inactive").length },
    { label: "Offers", value: applicationData.filter((a) => a.status === "offer").length },
  ];

  const openModal = () => {
    setErrorMessage(null);
    setUrlInput("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (isLoading) return;
    setIsModalOpen(false);
  };

  const handleAddApplication = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    const isDuplicate = applicationData.some((app) => app.url === urlInput);
    if (isDuplicate) {
      setErrorMessage("You've already tracked this job link.");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE}/jobs/description`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: urlInput }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message ?? `Server error: ${response.status}`);
      }

      const jobDetails = await response.json();
      const newApplication: Application = {
        url: urlInput,
        company: jobDetails.company,
        position: jobDetails.position,
        salary: jobDetails.salary,
        location: jobDetails.location,
        requirements: jobDetails.requirements,
        description: jobDetails.description,
        status: "pending",
        date: new Date().toLocaleDateString(),
      };

      setApplicationData((prev) => [newApplication, ...prev]);
      setIsModalOpen(false);
      setUrlInput("");
    } catch (error) {
      setErrorMessage((error as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="mt-5 flex w-full gap-2 border-b border-slate-100">
        {statCards.map((item, index) => (
          <StatCard key={`${item.label}-${index}`} label={item.label} value={item.value} />
        ))}
      </div>

      <div className="mt-10">
        <h3 className="flex justify-between text-lg font-bold text-slate-800">
          Recent Applications
          <button
            onClick={openModal}
            className="w-fit rounded-xl border border-slate-400 bg-blue-400 px-2.5 py-2 text-sm font-semibold hover:bg-blue-200"
          >
            Add Application
          </button>
        </h3>

        {isModalOpen && (
          <div
            className="fixed inset-0 z-50 bg-slate-900/40 p-4"
            onClick={closeModal}
          >
            <motion.div
              drag
              dragMomentum={false}
              dragConstraints={{ left: -500, right: 500, top: -300, bottom: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="absolute top-1/2 left-1/2 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-2xl border border-slate-200 bg-white p-8 shadow-2xl active:cursor-grabbing"
            >
              <header className="mb-6 pl-2 text-lg leading-relaxed font-semibold text-slate-700">
                Paste the job posting URL (LinkedIn, Seek, etc.) and we'll extract the details for you.
              </header>
              <form className="flex flex-col gap-5" onSubmit={handleAddApplication}>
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
                    onClick={closeModal}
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
        )}

        <ApplicationTable applications={applicationData} />
      </div>
    </>
  );
}
