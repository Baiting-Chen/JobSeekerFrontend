"use client";
import React, { useState } from "react";

export interface Application {
  url: string;
  company: string | null;
  position: string | null;
  salary: string | null;
  location: string | null;
  requirements: string | null;
  description: string | null;
  status: string;
  date: string;
}

interface ApplicationTableProps {
  applications: Application[];
}

const statusStyles: Record<string, string> = {
  offer: "bg-green-100 text-green-700",
  submitted: "bg-blue-100 text-blue-700",
  pending: "bg-amber-100 text-amber-700",
  inactive: "bg-slate-100 text-slate-500",
};

export function ApplicationTable({ applications }: ApplicationTableProps) {
  const [expandedUrl, setExpandedUrl] = useState<string | null>(null);

  if (applications.length === 0) {
    return (
      <div className="mt-8 rounded-xl border border-slate-200 bg-white py-16 text-center text-slate-400 shadow-sm">
        No applications yet. Add one to get started.
      </div>
    );
  }

  return (
    <div className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full border-collapse text-left">
        <thead className="border-b border-slate-200 bg-slate-50">
          <tr>
            <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Company</th>
            <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Position</th>
            <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Location</th>
            <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Salary</th>
            <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Status</th>
            <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Date</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {applications.map((app) => {
            const isExpanded = expandedUrl === app.url;
            return (
              <React.Fragment key={app.url}>
                <tr
                  onClick={() => setExpandedUrl(isExpanded ? null : app.url)}
                  className="cursor-pointer transition-colors hover:bg-slate-50/80"
                >
                  <td className="px-6 py-4 font-medium text-slate-900">{app.company ?? "—"}</td>
                  <td className="px-6 py-4 text-slate-600">{app.position ?? "—"}</td>
                  <td className="px-6 py-4 text-slate-600">{app.location ?? "—"}</td>
                  <td className="px-6 py-4 text-slate-600">{app.salary ?? "—"}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${statusStyles[app.status] ?? "bg-slate-100 text-slate-500"}`}
                    >
                      {app.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">
                    <div className="flex items-center justify-between gap-4">
                      {app.date}
                      <span className="text-slate-300">{isExpanded ? "▲" : "▼"}</span>
                    </div>
                  </td>
                </tr>

                {isExpanded && (
                  <tr>
                    <td colSpan={6} className="bg-slate-50 px-8 py-6">
                      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        <div>
                          <h4 className="mb-2 text-xs font-semibold tracking-wide text-slate-400 uppercase">
                            Job Description
                          </h4>
                          <p className="text-sm leading-relaxed text-slate-600 whitespace-pre-line">
                            {app.description ?? "Not available."}
                          </p>
                        </div>
                        <div>
                          <h4 className="mb-2 text-xs font-semibold tracking-wide text-slate-400 uppercase">
                            Requirements
                          </h4>
                          <p className="text-sm leading-relaxed text-slate-600 whitespace-pre-line">
                            {app.requirements ?? "Not available."}
                          </p>
                        </div>
                      </div>
                      <a
                        href={app.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="mt-4 inline-block text-xs text-indigo-500 hover:underline"
                      >
                        View original posting ↗
                      </a>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
