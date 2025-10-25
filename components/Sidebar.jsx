"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";

export default function Sidebar() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
  }, []);

  const menuItems = [
    { name: "Dashboard", href: "/", icon: <LayoutDashboard size={20} /> },
    { name: "Users", href: "/users", icon: <Users size={20} /> },
  ];

  if (!mounted)
    return (
      <div className="h-16 w-full bg-primary text-white flex items-center justify-center md:hidden">
        Loading...
      </div>
    );

  return (
    <>
      {/* Mobile Header */}
      <div className="md:hidden flex justify-between items-center px-4 py-3 bg-primary text-white shadow-md">
        <h1 className="text-lg font-semibold">ExpenseZen</h1>
        <button onClick={() => setOpen(!open)} aria-label="Toggle menu">
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {open && (
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ duration: 0.3 }}
            className="fixed top-0 left-0 w-64 h-full bg-primary text-white z-50 p-6 shadow-2xl md:hidden"
          >
            <div className="flex justify-between items-center mb-10">
              <h2 className="text-2xl font-bold">ExpenseZen</h2>
              <button onClick={() => setOpen(false)} aria-label="Close menu">
                <X />
              </button>
            </div>

            <nav className="flex flex-col gap-2">
              {menuItems.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={clsx(
                      "flex items-center gap-3 p-3 rounded-lg transition-all duration-200",
                      active
                        ? "bg-white text-primary font-semibold"
                        : "hover:bg-white hover:text-primary"
                    )}
                  >
                    {item.icon}
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col bg-primary text-white w-64 h-screen p-6 sticky top-0 shadow-md">
        <h2 className="text-2xl font-bold mb-10">ExpenseZen</h2>
        <nav className="flex flex-col gap-2">
          {menuItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={clsx(
                  "flex items-center gap-3 p-3 rounded-lg transition-all duration-200",
                  active
                    ? "bg-white text-primary font-semibold"
                    : "hover:bg-white hover:text-primary"
                )}
              >
                {item.icon}
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
