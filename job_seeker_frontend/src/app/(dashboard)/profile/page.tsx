"use client";
import {
  useState,
  useEffect,
  type SubmitEvent,
  type ChangeEvent,
} from "react";
import { useAuth } from "@/context/AuthContext";

const API_BASE = "http://localhost:3001/api/v1";

interface ProfileForm {
  firstName: string;
  lastName: string;
  targetRole: string;
  location: string;
  linkedIn: string;
}

export default function ProfilePage() {
  const { authFetch, user, isUserLoading, userError, updateUser } = useAuth();
  const [form, setForm] = useState<ProfileForm>({
    firstName: "",
    lastName: "",
    targetRole: "",
    location: "",
    linkedIn: "",
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setForm({
        firstName: user.firstName ?? "",
        lastName: user.lastName ?? "",
        targetRole: user.targetRole ?? "",
        location: user.location ?? "",
        linkedIn: user.linkedIn ?? "",
      });
    }
  }, [user]);

  const handleChange =
    (field: keyof ProfileForm) => (e: ChangeEvent<HTMLInputElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
    };

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setIsSaving(true);
    try {
      const res = await authFetch(`${API_BASE}/users/me`, {
        method: "PATCH",
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(
          data.error ?? data.message ?? "Failed to update profile.",
        );
      }
      const updated = await res.json();
      updateUser(updated);
      setSuccessMessage("Profile updated.");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsSaving(false);
    }
  };

  if (isUserLoading && !user) {
    return <div className="text-slate-400">Loading profile...</div>;
  }

  if (userError && !user) {
    return (
      <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">
        {userError}
      </p>
    );
  }

  const displayName =
    form.firstName || form.lastName
      ? `${form.firstName} ${form.lastName}`.trim()
      : user?.email ?? "—";
  const initials =
    `${form.firstName?.[0] ?? ""}${form.lastName?.[0] ?? ""}`.toUpperCase() ||
    (user?.email?.[0] ?? "U").toUpperCase();
  const subtitle = [form.targetRole, form.location].filter(Boolean).join(" · ");

  const inputClasses =
    "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-slate-900 outline-none transition-colors focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-200";
  const labelClasses = "mb-1.5 block text-sm font-semibold text-slate-600";

  return (
    <div className="mx-auto max-w-2xl">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="px-8 py-8">
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-amber-400 text-2xl font-bold text-white">
              {initials}
            </div>
            <div>
              <p className="text-xl font-bold text-slate-800">
                {displayName}
              </p>
              <p className="text-sm text-slate-400">{user?.email}</p>
              {subtitle && (
                <p className="text-sm text-slate-400">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="mt-6 border-t border-slate-100" />

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-6">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClasses}>First name</label>
                <input
                  type="text"
                  value={form.firstName}
                  onChange={handleChange("firstName")}
                  className={inputClasses}
                />
              </div>
              <div>
                <label className={labelClasses}>Last name</label>
                <input
                  type="text"
                  value={form.lastName}
                  onChange={handleChange("lastName")}
                  className={inputClasses}
                />
              </div>

              <div>
                <label className={labelClasses}>Target role</label>
                <input
                  type="text"
                  value={form.targetRole}
                  onChange={handleChange("targetRole")}
                  placeholder="e.g. Software Engineer"
                  className={inputClasses}
                />
              </div>
              <div>
                <label className={labelClasses}>Location</label>
                <input
                  type="text"
                  value={form.location}
                  onChange={handleChange("location")}
                  placeholder="e.g. Toronto"
                  className={inputClasses}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClasses}>LinkedIn</label>
                <input
                  type="url"
                  value={form.linkedIn}
                  onChange={handleChange("linkedIn")}
                  placeholder="https://linkedin.com/in/..."
                  className={inputClasses}
                />
              </div>
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">
                {error}
              </p>
            )}
            {successMessage && (
              <p className="rounded-lg bg-green-50 px-4 py-2 text-sm text-green-600">
                {successMessage}
              </p>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSaving}
                className="rounded-xl bg-blue-500 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-400 disabled:opacity-50"
              >
                {isSaving ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
