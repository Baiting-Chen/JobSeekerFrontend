export default function ResumeScanner() {
  return (
    <>
      {/**resume-scanner header */}
      <header>
        <div className="flex h-16 flex-1 justify-between border-b border-slate-100">
          <div>
            <h2 className="text-2xl font-semibold text-slate-800">
              ResumeScanner
            </h2>
            <p className="text-sm text-slate-400">Scan your resume</p>
          </div>
          <div>
            <button className="justfy-center h-10 w-10 items-center rounded-full border border-slate-200 bg-amber-400 transition-colors hover:bg-amber-200">
              U
            </button>
          </div>
        </div>
      </header>
      <div className="mt-10 text-2xl text-slate-800">
        This is the ResumeScanner Page
      </div>
    </>
  );
}
