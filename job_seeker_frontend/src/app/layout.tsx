"use client";
import { Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { usePathname } from "next/navigation";

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  //Data for Sidebar
  const navItems = [
    {
      name: "Dashboard",
      href: "/",
    },
    {
      name: "Resume Scanner",
      href: "/resume-scanner",
    },
    {
      name: "Interview Prep",
      href: "/interview-prep",
    },
    {
      name: "Cover Letters",
      href: "/cover-letters",
    },
    {
      name: "Mock Interview",
      href: "/mock-interview",
    },
    {
      name: "Practice Mode",
      href: "/practice-mode",
    },
  ];

  const pathName = usePathname();

  //titles for diffrent URL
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
  };

  const currentHeader = pageTitle[pathName] ?? {
    title: "404",
    subtitle: "Not Found",
  };

  return (
    <html lang="en">
      <body className={`${inter.className} bg-slate-50 text-slate-900`}>
        {/**The parent flex */}
        <div className="flex h-screen overflow-hidden">
          {/**sidebar content */}
          <aside className="flex w-64 shrink-0 flex-col bg-sky-800 text-slate-300">
            {/**Logo area */}
            <div className="p-6">
              <span className="text-xl font-bold tracking-tight text-white">
                JobSeeker
              </span>
            </div>

            {/**Nav Items */}
            <nav className="flex-1 space-y-1 px-3">
              {navItems.map((item) => {
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className="flex items-center rounded-lg px-4 py-3 text-sm font-medium transition-colors hover:bg-white/10 hover:text-white"
                  >
                    {item.name}
                  </Link>
                );
              })}
            </nav>

            {/**bottom sidebar */}
            <div className="space-y-1 border-t border-[#2d2d2d] p-4">
              <button className="flex w-full items-center rounded-lg px-4 py-3 text-sm font-medium transition-colors hover:bg-white/10">
                Settings
              </button>
            </div>
          </aside>

          {/**on the right of the sidebar, contains headers and user profile btn and content tables */}
          <div className="flex flex-1 flex-col overflow-hidden">
            <header className="flex h-25 items-center justify-between border-b border-slate-100 px-8 pt-5">
              <div>
                <h2 className="text-2xl font-semibold text-slate-800">
                  {currentHeader.title}
                </h2>
                <p className="text-sm text-slate-400">
                  {currentHeader.subtitle}
                </p>
              </div>
              <button className="h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-amber-400 hover:bg-amber-200">
                U
              </button>
            </header>

            {/* *Scorllable Content */}
            <main className="flex-1 overflow-y-auto bg-slate-50/50 p-8">
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}
