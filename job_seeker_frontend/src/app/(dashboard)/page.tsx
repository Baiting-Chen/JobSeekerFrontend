"use client";
import { StatCard } from "@/components/StatCard";
import {
  ApplicationTable,
  Application,
  ApplicationStatus,
} from "@/components/ApplicationTable";
import { AddApplicationModal } from "@/components/AddApplicationModal";
import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";

const API_BASE = "http://localhost:3001/api/v1";

export default function Home() {
  const { authFetch } = useAuth();
  const [applicationData, setApplicationData] = useState<Application[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await authFetch(`${API_BASE}/applications`);
        if (!res.ok) return;
        const data: Application[] = await res.json();
        if (!cancelled) setApplicationData(data);
      } catch {
        // keep the empty list if the initial fetch fails
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authFetch]);

  const statCards = [
    { label: "Total Applications", value: applicationData.length },
    { label: "Saved", value: applicationData.filter((a) => a.status === "SAVED").length },
    { label: "Applied", value: applicationData.filter((a) => a.status === "APPLIED").length },
    { label: "Interviewing", value: applicationData.filter((a) => a.status === "INTERVIEWING").length },
    { label: "Offers", value: applicationData.filter((a) => a.status === "OFFER").length },
    { label: "Rejected", value: applicationData.filter((a) => a.status === "REJECTED").length },
  ];

  const handleDelete = async (id: string) => {
    const previous = applicationData;
    setApplicationData((prev) => prev.filter((app) => app.id !== id));
    try {
      const res = await authFetch(`${API_BASE}/applications/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete.");
    } catch {
      setApplicationData(previous);
    }
  };

  const handleStatusChange = async (id: string, status: ApplicationStatus) => {
    const previous = applicationData;
    setApplicationData((prev) =>
      prev.map((app) => (app.id === id ? { ...app, status } : app)),
    );
    try {
      const res = await authFetch(`${API_BASE}/applications/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to update status.");
      const updated: Application = await res.json();
      setApplicationData((prev) =>
        prev.map((app) => (app.id === id ? updated : app)),
      );
    } catch {
      setApplicationData(previous);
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
            onClick={() => setIsModalOpen(true)}
            className="w-fit rounded-xl border border-slate-400 bg-blue-400 px-2.5 py-2 text-sm font-semibold hover:bg-blue-200"
          >
            Add Application
          </button>
        </h3>

        <AddApplicationModal
          isOpen={isModalOpen}
          existingUrls={applicationData.map((a) => a.url)}
          onClose={() => setIsModalOpen(false)}
          onAdd={(newApp) => setApplicationData((prev) => [newApp, ...prev])}
        />

        <ApplicationTable
          applications={applicationData}
          onStatusChange={handleStatusChange}
          onDelete={handleDelete}
        />
      </div>
    </>
  );
}
