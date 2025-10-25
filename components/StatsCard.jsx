import { Users, Target } from "lucide-react";

export default function StatsCards({ totalUsers, totalGoalsComplete }) {
  const stats = [
    { label: "Total Users", value: totalUsers, icon: Users },
    { label: "Total Goals Complete", value: totalGoalsComplete, icon: Target },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
      {stats.map(({ label, value, icon: Icon }) => (
        <div
          key={label}
          className="flex items-center justify-between bg-white shadow-sm rounded-2xl p-6 border border-gray-100"
        >
          <div>
            <p className="text-gray-500 text-sm">{label}</p>
            <p className="text-2xl font-semibold text-[#1D3F69]">{value}</p>
          </div>
          <Icon className="text-[#1D3F69]" size={32} />
        </div>
      ))}
    </div>
  );
}
