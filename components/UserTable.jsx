"use client";

import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { motion } from "framer-motion";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import clsx from "clsx";
import { db } from "../firebase/firebase";
import { Loader2, Trash2 } from "lucide-react";

export default function UserTable() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const USERS_PER_PAGE = 10;
  const [deletingId, setDeletingId] = useState(null);

  // ✅ Fetch users + group budgets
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
      const groupBudgets = groupBudgetsSnap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      // Match and count created groups for each user
      const enrichedUsers = usersData.map((user) => {
        const userGroups = groupBudgets.filter(
          (group) => group.createdBy === user.id
        );
        return {
          ...user,
          groupBudgetCount: userGroups.length,
        };
      });

      setUsers(enrichedUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Delete user handler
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

  // Pagination logic
  const totalPages = Math.ceil(users.length / USERS_PER_PAGE);
  const startIndex = (page - 1) * USERS_PER_PAGE;
  const currentUsers = users.slice(startIndex, startIndex + USERS_PER_PAGE);

  const handlePrev = () => setPage((p) => Math.max(p - 1, 1));
  const handleNext = () => setPage((p) => Math.min(p + 1, totalPages));

  useEffect(() => {
    fetchUsers();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="w-full bg-white rounded-2xl shadow-md p-4 sm:p-6 overflow-x-auto"
    >
      <h2 className="text-2xl font-semibold text-primary mb-6">Users</h2>

      {/* Table */}
      <table className="min-w-full border border-gray-200 rounded-lg overflow-hidden">
        <thead>
          <tr className="bg-primary text-white text-left text-sm uppercase tracking-wide">
            <th className="p-3 rounded-tl-lg">ID</th>
            <th className="p-3">Full Name</th>
            <th className="p-3">Email</th>
            <th className="p-3">Goals</th>
            <th className="p-3 text-center">Group Budgets</th>
            <th className="p-3">Joined</th>
            <th className="p-3 rounded-tr-lg text-center">Actions</th>
          </tr>
        </thead>

        <tbody>
          {loading
            ? Array.from({ length: 10 }).map((_, i) => (
                <tr key={i} className="border-b">
                  {[...Array(6)].map((__, j) => (
                    <td key={j} className="p-3">
                      <Skeleton height={18} />
                    </td>
                  ))}
                </tr>
              ))
            : currentUsers.map((user, i) => {
                const joinedDate = user.createdAt?.toDate
                  ? user.createdAt.toDate().toLocaleDateString()
                  : "-";

                return (
                  <motion.tr
                    key={user.id}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className={clsx(
                      "border-b hover:bg-gray-50 transition-all duration-200",
                      i % 2 === 0 ? "bg-gray-50/60" : "bg-white"
                    )}
                  >
                    <td className="p-3 font-medium text-gray-700">
                      {user.id.slice(0, 6)}
                    </td>
                    <td className="p-3 text-gray-800">
                      {user.fullName || "—"}
                    </td>
                    <td className="p-3 text-gray-600">{user.email || "—"}</td>
                    <td className="p-3 text-gray-700">
                      {user.goalsComplete ?? 0}
                    </td>
                    <td className="p-3 text-gray-700 text-center font-semibold">
                      {user.groupBudgetCount ?? 0}
                    </td>
                    <td className="p-3 text-gray-500">{joinedDate}</td>
                    <td className="py-2 px-3 flex justify-center items-center">
                      <button
                        onClick={() => handleDelete(user.id)}
                        disabled={deletingId === user.id}
                        className="text-red-600 cursor-pointer hover:text-red-700 transition flex items-center justify-end gap-1"
                      >
                        {deletingId === user.id ? (
                          <Loader2 className="animate-spin h-4 w-4" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                        <span className="text-sm">
                          {deletingId === user.id ? "Deleting..." : "Delete"}
                        </span>
                      </button>
                    </td>
                  </motion.tr>
                );
              })}
        </tbody>
      </table>

      {/* Pagination */}
      {!loading && users.length > 0 && (
        <div className="flex justify-between items-center mt-6">
          <p className="text-sm text-gray-600">
            Page {page} of {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              onClick={handlePrev}
              disabled={page === 1}
              className={clsx(
                "px-3 py-1 rounded-md text-sm font-medium transition-all duration-200",
                page === 1
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                  : "bg-primary text-white hover:bg-primary/90"
              )}
            >
              Prev
            </button>
            <button
              onClick={handleNext}
              disabled={page === totalPages}
              className={clsx(
                "px-3 py-1 rounded-md text-sm font-medium transition-all duration-200",
                page === totalPages
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                  : "bg-primary text-white hover:bg-primary/90"
              )}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
}
