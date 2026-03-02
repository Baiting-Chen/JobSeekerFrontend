function App() {
  return (
    <div class="flex h-screen w-full bg-grey-100 font-sans">
      {/**left side bar */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col border-r border-slate-700">
        <div className="p-6 text-white font-bold text-xl border-b border-slate-800">
          JobSeeker
        </div>
        <nav className="flex-1 p-4 space-y-2">
          {/* add navigation items here next */}
          <p className="text-xs uppercase text-slate-500 font-semibold px-2">
            Menu
          </p>
          <button className="w-full text-left px-4 py-2 rounded-lg hover:bg-slate-800 hover:text-white transition-colors">
            Dashboard
          </button>
          <button className="w-full text-left px-4 py-2 rounded-lg hover:bg-slate-800 hover:text-white transition-colors">
            Projects
          </button>
        </nav>
      </aside>

      {/**right content */}
    </div>
  );
}

export default App;
