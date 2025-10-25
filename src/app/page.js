"use client";
import { useEffect, useState } from "react";

import { collection, getDocs } from "firebase/firestore";
import { motion } from "framer-motion";
import { Users, Target } from "lucide-react";
import dynamic from "next/dynamic";
const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { db } from "../../firebase/firebase";

export default function Dashboard() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      const snap = await getDocs(collection(db, "users"));
      setUsers(snap.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    };
    fetchUsers();
  }, []);

  const totalGoals = users.reduce(
    (acc, user) => acc + (user.goalsComplete || 0),
    0
  );
  const monthlyData = getMonthlyGrowth(users);

  return (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatCard
          icon={<Users />}
          title="Total Users"
          value={users.length}
          loading={loading}
        />
        <StatCard
          icon={<Target />}
          title="Total Goals Complete"
          value={totalGoals}
          loading={loading}
        />
      </div>

      {/* Chart */}
      <div className="bg-white p-5 rounded-xl shadow">
        <h2 className="text-lg font-semibold mb-3">User Growth</h2>
        {loading ? (
          <Skeleton height={300} />
        ) : (
          <Chart
            type="line"
            height={300}
            options={{
              xaxis: { categories: monthlyData.map((d) => d.month) },
              stroke: { curve: "smooth", width: 3 },
              colors: ["#1D3F69"],
              grid: { borderColor: "#f3f4f6" },
            }}
            series={[{ name: "Users", data: monthlyData.map((d) => d.count) }]}
          />
        )}
      </div>

      <RecentUsers users={users.slice(0, 5)} loading={loading} />
    </motion.div>
  );
}

function StatCard({ icon, title, value, loading }) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="bg-white p-5 rounded-xl shadow flex items-center justify-between"
    >
      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <p className="text-2xl font-semibold">
          {loading ? <Skeleton width={60} /> : value}
        </p>
      </div>
      <div className="text-primary">{icon}</div>
    </motion.div>
  );
}

function RecentUsers({ users, loading }) {
  return (
    <div className="bg-white p-5 rounded-xl shadow">
      <h3 className="font-semibold mb-4">Recent Users</h3>
      {loading ? (
        <Skeleton count={5} height={40} />
      ) : (
        <table className="w-full text-sm">
          <thead className="text-left border-b">
            <tr>
              <th>Email</th>
              <th>Name</th>
              <th>Goals</th>
              <th>Group Budgets</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b hover:bg-gray-50 transition">
                <td className="py-2">{u.email}</td>
                <td>{u.fullName}</td>
                <td>{u.goalsComplete}</td>
                <td>{u.groupBudget?.length || 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function getMonthlyGrowth(users) {
  const counts = {};
  users.forEach((u) => {
    if (!u.createdAt?.toDate) return;
    const d = u.createdAt.toDate();
    const key = d.toLocaleString("default", {
      month: "short",
      year: "numeric",
    });
    counts[key] = (counts[key] || 0) + 1;
  });
  return Object.entries(counts).map(([month, count]) => ({ month, count }));
}
