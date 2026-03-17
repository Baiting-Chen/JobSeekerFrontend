interface ApplicationTable {
  url: string;
  company: string;
  position: string;
  salary: string;
  status: string;
  Date: string;
}

interface ApplicationTableProps {
  applications: ApplicationTable[];
}

export function ApplicationTable({ applications }: ApplicationTableProps) {
  return (
    <div className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full border-collapse text-left">
        <thead className="border-b border-slate-200 bg-slate-50">
          <tr>
            <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">
              Company
            </th>
            <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">
              Position
            </th>
            <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">
              Salary
            </th>
            <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">
              Status
            </th>
            <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">
              Date
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {applications.map((app, index) => (
            <tr
              key={`${app.url}`}
              className="transition-colors hover:bg-slate-50/50"
            >
              <td className="px-6 py-4 font-medium text-slate-900">
                {app.company}
              </td>
              <td className="px-6 py-4 text-slate-600">{app.position}</td>
              <td className="px-6 py-4 text-slate-600">{app.salary}</td>
              <td className="px-6 py-4">
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${app.status === "offer" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}
                >
                  {app.status}
                </span>
              </td>
              <td className="px-6 py-4 text-sm text-slate-500">{app.Date}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
