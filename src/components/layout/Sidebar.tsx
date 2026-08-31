"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Satellite,
  Activity,
  Globe2,
  Radar,
  Telescope,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Menu,
  X,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Command", icon: LayoutDashboard, description: "Mission HQ" },
  { href: "/dashboard", label: "Dashboard", icon: Globe2, description: "Space Weather" },
  { href: "/telemetry", label: "Telemetry", icon: Activity, description: "Spacecraft" },
  { href: "/asteroids", label: "Asteroids", icon: Radar, description: "Risk Center" },
  { href: "/operations", label: "Operations", icon: Satellite, description: "AI Ops" },
  { href: "/discovery", label: "Discovery", icon: Telescope, description: "Observatory" },
  { href: "/classroom", label: "Classroom", icon: GraduationCap, description: "Training" },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Mobile hamburger */}
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed top-2.5 left-3 z-50 rounded-lg bg-[#0d1b2a]/90 p-2.5 backdrop-blur-md border border-[#1b2d4a]/40 lg:hidden hover:border-[#38bdf8]/30 transition-colors"
        aria-label="Open navigation"
      >
        <Menu className="h-4 w-4 text-[#38bdf8]" />
      </button>

      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-50
          flex flex-col
          bg-[#030810]/95 backdrop-blur-xl
          border-r border-[#1b2d4a]/30
          transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]
          ${collapsed ? "w-[68px]" : "w-[220px]"}
          ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-4 border-b border-[#1b2d4a]/20">
          <div className="relative flex-shrink-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#38bdf8] to-[#a78bfa] flex items-center justify-center shadow-lg shadow-[#38bdf8]/15">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#34d399] border-[1.5px] border-[#030810]" />
          </div>
          {!collapsed && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-w-0">
              <h1 className="text-sm font-bold gradient-text tracking-tight leading-none">NEXUS</h1>
              <p className="text-[9px] text-[#475569] mt-0.5 truncate">Mission Intelligence</p>
            </motion.div>
          )}
          {/* Mobile close */}
          <button onClick={() => setMobileOpen(false)} className="ml-auto lg:hidden text-[#475569] hover:text-[#38bdf8] transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-2 px-2 space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`
                  group relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium
                  transition-all duration-200
                  ${isActive
                    ? "bg-[#38bdf8]/8 text-[#38bdf8]"
                    : "text-[#7dd3fc]/50 hover:bg-[#1b2d4a]/20 hover:text-[#e0f2fe]/80"
                  }
                `}
                title={item.description}
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active-bg"
                    className="absolute inset-0 rounded-lg bg-[#38bdf8]/8 border border-[#38bdf8]/10"
                    transition={{ type: "spring", bounce: 0.15, duration: 0.5 }}
                  />
                )}
                <div className={`relative z-10 flex-shrink-0 p-1 rounded-md transition-colors ${isActive ? "text-[#38bdf8]" : "text-[#475569] group-hover:text-[#7dd3fc]"}`}>
                  <Icon className="w-4 h-4" />
                </div>
                {!collapsed && (
                  <span className="relative z-10 truncate">{item.label}</span>
                )}
                {isActive && !collapsed && (
                  <div className="relative z-10 ml-auto w-1 h-1 rounded-full bg-[#38bdf8] shadow-[0_0_6px_rgba(56,189,248,0.5)]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Collapse toggle (desktop only) */}
        <div className="hidden lg:flex border-t border-[#1b2d4a]/20 p-2">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center justify-center gap-2 rounded-md py-1.5 text-[11px] text-[#475569] hover:text-[#7dd3fc] hover:bg-[#1b2d4a]/20 transition-colors"
          >
            {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <><ChevronLeft className="w-3.5 h-3.5" /><span>Collapse</span></>}
          </button>
        </div>
      </aside>
    </>
  );
}
