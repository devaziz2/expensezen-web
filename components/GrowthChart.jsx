"use client";

import ReactApexChart from "react-apexcharts";
import dayjs from "dayjs";

export default function GrowthChart({ users }) {
  const monthlyCounts = {};

  users.forEach((user) => {
    const month = dayjs(user.createdAt.toDate()).format("MMM YYYY");
    monthlyCounts[month] = (monthlyCounts[month] || 0) + 1;
  });

  const months = Object.keys(monthlyCounts);
  const counts = Object.values(monthlyCounts);

  const series = [{ name: "Users", data: counts }];
  const options = {
    chart: { id: "user-growth", toolbar: { show: false } },
    xaxis: { categories: months },
    stroke: { curve: "smooth", width: 3 },
    colors: ["#1D3F69"],
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
      <h2 className="text-lg font-semibold text-[#1D3F69] mb-4">User Growth</h2>
      <ReactApexChart
        options={options}
        series={series}
        type="line"
        height={300}
      />
    </div>
  );
}
