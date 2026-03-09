interface StatCardProps {
  label: string;
  value: string | number;
}

export function StatCard({ label, value }: StatCardProps) {
  return (
    <div className="flex flex-1 flex-col rounded-2xl border border-slate-400 p-6">
      <p className="font-semibold">{label}</p>{" "}
      <span className="p-4 font-bold">{value}</span>
    </div>
  );
}
