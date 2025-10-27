"use client";
import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { motion } from "framer-motion";
import { Users, Target, Trash2, Loader2 } from "lucide-react";
import dynamic from "next/dynamic";
const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { db } from "../../firebase/firebase";

export default function Dashboard() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [view, setView] = useState("monthly"); // daily | weekly | monthly

  const fetchUsers = async () => {
    setLoading(true);
    try {
      // Fetch users
      const userSnap = await getDocs(collection(db, "users"));
      const usersData = userSnap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      // Fetch groupBudgets
      const groupBudgetsSnap = await getDocs(collection(db, "groupBudgets"));
      const groupBudgetsData = groupBudgetsSnap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      // Add groupBudget count to each user
      const enriched = usersData.map((user) => {
        const createdGroups = groupBudgetsData.filter(
          (g) => g.createdBy === user.id
        );
        return {
          ...user,
          groupBudgetCount: createdGroups.length,
        };
      });

      setUsers(enriched);
    } catch (e) {
      console.error("Error fetching users:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (uid) => {
    setDeletingId(uid);
    try {
      const res = await fetch("/api/deleteuser", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete user");
      await fetchUsers();
    } catch (err) {
      console.error("Error deleting user:", err);
      alert("Failed to delete user. Check console for details.");
    } finally {
      setDeletingId(null);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Stats
  const totalGoals = users.reduce(
    (acc, user) => acc + (user.goalsComplete || 0),
    0
  );

  // Dynamic chart data
  const chartData = getUserGrowth(users, view);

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
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">User Growth</h2>

          <div className="flex gap-2">
            {["daily", "weekly", "monthly"].map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`px-3 py-1 text-sm rounded-md font-medium transition-all ${
                  view === v
                    ? "bg-primary text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {v.charAt(0).toUpperCase() + v.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <Skeleton height={300} />
        ) : (
          <Chart
            type="bar"
            height={350}
            options={{
              chart: {
                toolbar: { show: false },
                background: "transparent",
              },
              plotOptions: {
                bar: {
                  borderRadius: 6,
                  columnWidth: "10%",
                },
              },
              dataLabels: { enabled: false },
              colors: ["#2563eb"],
              grid: {
                borderColor: "#e5e7eb",
                strokeDashArray: 4,
              },
              xaxis: {
                categories: chartData.map((d) => d.label),
                labels: {
                  style: {
                    colors: "#6b7280",
                    fontSize: "13px",
                    fontWeight: 500,
                  },
                },
              },
              yaxis: {
                labels: {
                  style: {
                    colors: "#6b7280",
                    fontSize: "13px",
                  },
                },
                min: 0,
                forceNiceScale: true,
              },
              tooltip: {
                theme: "light",
                y: {
                  formatter: (val) => `${val} user${val !== 1 ? "s" : ""}`,
                },
              },
            }}
            series={[
              {
                name: "Users Created",
                data: chartData.map((d) => d.count),
              },
            ]}
          />
        )}
      </div>

      <RecentUsers
        users={users.slice(0, 5)}
        loading={loading}
        onDelete={handleDelete}
        deletingId={deletingId}
      />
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

function RecentUsers({ users, loading, onDelete, deletingId }) {
  return (
    <div className="bg-white p-5 rounded-xl shadow">
      <h3 className="font-semibold mb-4">Recent Users</h3>
      {loading ? (
        <Skeleton count={5} height={40} />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-gray-200 rounded-lg overflow-hidden">
            <thead className="text-left bg-gray-50">
              <tr className="border-b border-gray-200">
                <th className="py-2 px-3">Email</th>
                <th className="py-2 px-3">Name</th>
                <th className="py-2 px-3">Goals</th>
                <th className="py-2 px-3">Group Budgets</th>
                <th className="py-2 px-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr
                  key={u.id}
                  className="border-b border-gray-200 hover:bg-gray-50 transition"
                >
                  <td className="py-2 px-3">{u.email}</td>
                  <td className="py-2 px-3">{u.fullName || "—"}</td>
                  <td className="py-2 px-3">{u.goalsComplete || 0}</td>
                  <td className="py-2 px-3">{u.groupBudgetCount || 0}</td>
                  <td className="py-2 px-3 flex justify-center items-center">
                    <button
                      onClick={() => onDelete(u.id)}
                      disabled={deletingId === u.id}
                      className="text-red-600 cursor-pointer hover:text-red-700 transition flex items-center justify-end gap-1"
                    >
                      {deletingId === u.id ? (
                        <Loader2 className="animate-spin h-4 w-4" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                      <span className="text-sm">
                        {deletingId === u.id ? "Deleting..." : "Delete"}
                      </span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

//
// ✅ Function to group users by Daily / Weekly / Monthly creation
//
function getUserGrowth(users, view) {
  const counts = {};

  users.forEach((u) => {
    if (!u.createdAt?.toDate) return;
    const d = u.createdAt.toDate();

    let key = "";
    if (view === "daily") {
      key = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    } else if (view === "weekly") {
      const weekStart = new Date(d);
      weekStart.setDate(d.getDate() - d.getDay()); // start of week
      const label = weekStart.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      key = `Week of ${label}`;
    } else {
      key = d.toLocaleString("default", { month: "short", year: "numeric" });
    }

    counts[key] = (counts[key] || 0) + 1;
  });

  return Object.entries(counts)
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => new Date(a.label) - new Date(b.label));
}
