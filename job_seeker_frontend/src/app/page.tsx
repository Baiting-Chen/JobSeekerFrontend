import { StatCard } from "@/components/StatCard";
import { ApplicationTable } from "@/components/ApplicationTable";
export default function Home() {
  //Stat cards value
  const statCards = [
    { label: "Total Applications", value: 8 },
    { label: "Pending", value: 2 },
    { label: "Submitted", value: 2 },
    { label: "Inactive", value: 1 },
    { lable: "Offers", value: 1 },
  ];

  //table data
  const applicationData = [
    {
      company: "Google",
      position: "Senior Frontend Developer",
      salary: "$100k",
      status: "offer",
      Date: "2026.3.8",
    },
  ];

  return (
    <>
      {/**Header part*/}
      {/* <div>
        <header className="flex h-16 flex-1 justify-between border-b border-slate-100">
          <div>
            <h2 className="text-2xl font-semibold text-slate-800">Dashboard</h2>
            <p className="text-sm text-slate-400">
              Track your job application process
            </p>
          </div>
          <button className="h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-amber-400 hover:bg-amber-200">
            U
          </button>
        </header>
      </div> */}

      {/**statics displaying part */}
      <div className="mt-5 flex w-full gap-2 border-b border-slate-100">
        {statCards.map((item, index) => {
          return (
            <StatCard
              key={`${item.label}-${index}`}
              label={item.label ?? "Unknown"}
              value={item.value ?? "NaN"}
            />
          );
        })}
      </div>

      {/**table part */}
      <div className="mt-10">
        <h3 className="flex justify-between text-lg font-bold text-slate-800">
          Recent Applications
          <button className="w-fit rounded-xl border border-slate-400 bg-blue-400 px-2.5 py-0.5 text-sm font-semibold hover:bg-blue-200">
            Add Application
          </button>
        </h3>
        <ApplicationTable applications={applicationData} />
      </div>
    </>
  );
}
