"use client";
import { StatCard } from "@/components/StatCard";
import { ApplicationTable } from "@/components/ApplicationTable";
import { useState } from "react";
import { motion } from "framer-motion";
export default function Home() {
  //Stat cards value
  const statCards = [
    { label: "Total Applications", value: 8 },
    { label: "Pending", value: 2 },
    { label: "Submitted", value: 2 },
    { label: "Inactive", value: 1 },
    { lable: "Offers", value: 1 },
  ];

  //table data exmple
  const [applicationData, setApplicationData] = useState([
    {
      url: "https://google.com/initial",
      company: "Google",
      position: "Senior Frontend Developer",
      salary: "$100k",
      status: "offer",
      Date: "2026.3.8",
    },
  ]);

  //Dummy Scrapper Data that maps the link to application
  const dummyScrapperData: Record<string, any> = {
    "https://linkedin.com/jobs/1": {
      url: "https://linkedin.com/jobs/1",
      company: "Atlassian",
      position: "Full Stack Engineer",
      salary: "$140k",
      status: "submitted",
      Date: new Date().toLocaleDateString(),
    },
    "https://seek.com.au/jobs/2": {
      url: "https://seek.com.au/jobs/2",
      company: "Canva",
      position: "Product Designer",
      salary: "$120k",
      status: "pending",
      Date: new Date().toLocaleDateString(),
    },
  };

  const [urlInput, setUrlInput] = useState("");

  //to control the Modal dialog (add application) open/close
  const [isModalOpen, setIsModalOpen] = useState(false);

  //Logic to handle 'Add application'
  const handleAddApplication = (e: React.FormEvent) => {
    e.preventDefault();
    const foundData = dummyScrapperData[urlInput];
    if (foundData) {
      //check if the url alrady exist
      const isDuplicate = applicationData.some((app) => app.url === urlInput);
      if (isDuplicate) {
        alert("You've already tracked this specific job link!");
        return;
      }
      setApplicationData((prevData) => [foundData, ...prevData]); //Add to the top of the list
      setIsModalOpen(false);
      setUrlInput("");
    } else {
      alert("no job data extracted from this url.");
      return;
    }
  };

  return (
    <>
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
          <button
            onClick={() => setIsModalOpen(true)}
            className="w-fit rounded-xl border border-slate-400 bg-blue-400 px-2.5 py-2 text-sm font-semibold hover:bg-blue-200"
          >
            Add Application
          </button>
        </h3>
        {/**Modal Layer to make user input the  Job Application URL*/}
        {isModalOpen && (
          /**This is the overlay, covers the whole screen to catch clicks outside the modal,can be used to color and blur the back*/
          <div className="fixed inset-0 z-50 bg-slate-900/40 p-4">
            {/**the window layer, and add motion here to make it draggable*/}
            <motion.div
              drag
              dragMomentum={false}
              dragConstraints={{
                left: -500,
                right: 500,
                top: -300,
                bottom: 300,
              }}
              className="absolute top-1/2 left-1/2 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-2xl border border-slate-200 bg-white p-8 shadow-2xl active:cursor-grabbing"
            >
              <header className="mb-6 pl-2 text-lg leading-relaxed font-semibold text-slate-700">
                Paste the job posting URL (LinkedIn, Seek, etc.) and we'll
                extract the details for you.
              </header>
              <form
                className="flex flex-col gap-5"
                onSubmit={handleAddApplication}
              >
                <div className="mt-2">
                  <label className="text-md ml-1 font-semibold text-sky-600">
                    Job Posting URL:
                  </label>
                  <input
                    type="text"
                    value={urlInput}
                    placeholder="https://example.com/jobs/..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 transition-all outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-200"
                    onChange={(e) => setUrlInput(e.target.value)}
                  />
                </div>

                <div className="mt-3 flex justify-between gap-64">
                  <button
                    className="flex-1 rounded-2xl bg-slate-300 py-2 text-sm hover:bg-slate-100"
                    onClick={() => setIsModalOpen(false)}
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    className="flex-1 rounded-2xl bg-blue-400 py-2 text-sm hover:bg-blue-200"
                  >
                    Confirm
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
