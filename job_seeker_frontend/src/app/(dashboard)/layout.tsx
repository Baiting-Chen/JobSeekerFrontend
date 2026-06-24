"use client";
import { Inter } from "next/font/google";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";

const inter = Inter({ subsets: ["latin"] });

const navItems = [
  { name: "Dashboard", href: "/" },
  { name: "Resume Scanner", href: "/resume-scanner" },
  { name: "Interview Prep", href: "/interview-prep" },
  { name: "Cover Letters", href: "/cover-letters" },
  { name: "Mock Interview", href: "/mock-interview" },
  { name: "Practice Mode", href: "/practice-mode" },
  { name: "Profile", href: "/profile" },
];

const pageTitle: Record<string, { title: string; subtitle: string }> = {
  "/": { title: "Dashboard", subtitle: "Track your job application process" },
  "/resume-scanner": {
    title: "Resume Scanner",
    subtitle: "Optimize your resume",
  },
  "/interview-prep": {
    title: "Interview Prep",
    subtitle: "Practice common technical questions",
  },
  "/cover-letters": {
    title: "Cover Letters",
    subtitle: "Generate tailored cover letters",
  },
  "/mock-interview": {
    title: "Mock Interview",
    subtitle: "AI-powered interview simulation",
  },
  "/practice-mode": {
    title: "Practice Mode",
    subtitle: "Sharpen your coding skills",
  },
  "/profile": { title: "Profile", subtitle: "Manage your account" },
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { accessToken, isLoading, logout, user } = useAuth();
  const pathName = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && !accessToken) router.push("/login");
  }, [isLoading, accessToken, router]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center text-slate-400">
        Loading...
      </div>
    );
  }

  if (!accessToken) return null;

  const currentHeader = pageTitle[pathName] ?? {
    title: "404",
    subtitle: "Not Found",
  };

  const displayName = user
    ? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() || user.email
    : "";
  const initials =
    `${user?.firstName?.[0] ?? ""}${user?.lastName?.[0] ?? ""}`.toUpperCase() ||
    (user?.email?.[0] ?? "U").toUpperCase();

  return (
    <div className={`${inter.className} flex h-screen overflow-hidden`}>
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex ${isOpen ? "translate-x-0" : "-translate-x-full"} w-64 shrink-0 transform flex-col bg-sky-800 text-slate-300 transition-transform duration-300 md:relative md:translate-x-0`}
      >
        <div className="p-6">
          <span className="text-xl font-bold tracking-tight text-white">
            JobSeeker
          </span>
        </div>

        <nav className="flex-1 space-y-1 px-3">
          {navItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => setIsOpen(false)}
              className={`flex items-center rounded-lg px-4 py-3 text-sm font-medium transition-colors hover:bg-white/10 hover:text-white ${pathName === item.href ? "bg-white/10 text-white" : ""}`}
            >
              {item.name}
            </Link>
          ))}
        </nav>

        <div className="space-y-1 border-t border-white/10 p-4">
          <button
            onClick={logout}
            className="flex w-full items-center rounded-lg px-4 py-3 text-sm font-medium transition-colors hover:bg-white/10 hover:text-white"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-25 items-center justify-between border-b border-slate-100 px-8 pt-5">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="rounded-md border p-2 hover:bg-slate-100 md:hidden"
            >
              <div className="space-y-1.5">
                <span className="block h-0.5 w-5 bg-slate-600"></span>
                <span className="block h-0.5 w-5 bg-slate-600"></span>
                <span className="block h-0.5 w-5 bg-slate-600"></span>
              </div>
            </button>
            <h2 className="text-2xl font-semibold text-slate-800">
              {currentHeader.title}
            </h2>
            <p className="hidden text-sm text-slate-400 md:block">
              {currentHeader.subtitle}
            </p>
          </div>
          <div className="group relative">
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-amber-400 font-semibold text-white hover:bg-amber-300"
            >
              {initials}
            </button>

            {/* pointer-events-none while closed so hovering this area before reaching the
                button doesn't trigger it; the delay-300 grace period (only on the closing
                transition) keeps it open long enough to move the cursor across the gap. */}
            <div className="pointer-events-none invisible absolute top-1/2 right-full z-50 mt-6 mr-3 flex w-44 -translate-y-1/2 flex-col gap-1 rounded-xl border border-slate-200 bg-white p-2 opacity-0 shadow-lg transition-all delay-300 duration-150 group-hover:pointer-events-auto group-hover:visible group-hover:opacity-100 group-hover:delay-0">
              {/* hover bridge */}
              <div className="absolute top-0 -right-3 h-full w-3" />
              {displayName && (
                <p className="truncate px-3 py-1 text-xs font-semibold text-slate-400">
                  {displayName}
                </p>
              )}
              <Link
                href="/profile"
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                User Profile
              </Link>
              <button
                onClick={logout}
                className="rounded-lg px-3 py-2 text-left text-sm font-medium text-red-500 hover:bg-red-50"
              >
                Logout
              </button>
            </div>
          </div>
        </header>

        {isOpen && (
          <div
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm md:hidden"
          />
        )}

        <main className="flex-1 overflow-y-auto bg-slate-50/50 p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
