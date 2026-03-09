import { Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";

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
          {/**Top Header */}
          {/* <div className="flex min-w-0 flex-1 flex-col bg-white">
            <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-100 px-8">
              <div className="flex items-center gap-4">
                <span className="text-lg font-semibold text-slate-700">
                  Dashboard
                </span>
              </div>
              <div className="flex items-center gap-4">
                <button className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 transition-colors hover:bg-slate-50">
                  <span className="sr-only">Account</span>
                  {/**placeholder for profile Icon */}
          {/* <div className="h-7 w-7 rounded-full bg-slate-200" />
                </button>
              </div>
            </header> */}

          {/* *Scorllable Content */}
          <main className="flex-1 overflow-y-auto bg-slate-50/50 p-8">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
