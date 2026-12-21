"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  MessageSquare,
  Heart,
  Library,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import type { SpotifyUserProfile } from "@/lib/types";
import { SpotifyIcon } from "@/components/icons/BrandIcons";

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  user: SpotifyUserProfile | null;
  libraryCount: number;
}

const navItems = [
  { id: "chat", icon: MessageSquare, label: "Chat IA", badge: "AI" },
  { id: "library", icon: Heart, label: "Mis Likes", badge: null },
  { id: "playlists", icon: Library, label: "Playlists", badge: null },
];

export default function Sidebar({ activeTab, onTabChange, user, libraryCount }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 260 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="h-full bg-bg-secondary/80 backdrop-blur-xl border-r border-border flex flex-col shrink-0 relative"
    >
      <div className="p-4 flex items-center gap-3">
        <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform overflow-hidden border border-border/50">
            <Image src="/logo.png" alt="Aura Logo" width={40} height={40} className="object-cover" />
          </div>
        </Link>
        <AnimatePresence>
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: "auto" }}
              exit={{ opacity: 0, width: 0 }}
              className="heading-xl text-base whitespace-nowrap overflow-hidden"
            >
              Aura<span className="text-accent-light">AI</span>
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 relative group",
                isActive
                  ? "bg-accent/10 text-accent-light"
                  : "text-text-secondary hover:text-text-primary hover:bg-white/[0.03]"
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="sidebar-indicator"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-accent-light rounded-r-full"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <item.icon className="w-[18px] h-[18px] shrink-0" strokeWidth={isActive ? 2 : 1.5} />
              <AnimatePresence>
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="whitespace-nowrap flex-1 text-left"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
              {!collapsed && item.badge && isActive && (
                <span className="text-[9px] font-bold bg-accent/20 text-accent-bright px-1.5 py-0.5 rounded-md">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        <AnimatePresence>
          {!collapsed && libraryCount > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-6 mx-1 p-4 rounded-xl glass-card overflow-hidden"
            >
              <div className="flex items-center gap-2 mb-1">
                <Sparkles className="w-3 h-3 text-accent-light" />
                <p className="text-[11px] text-text-muted uppercase tracking-wider">Tu biblioteca</p>
              </div>
              <p className="text-2xl font-black text-gradient-violet">{libraryCount.toLocaleString()}</p>
              <p className="text-[11px] text-text-muted">canciones en Me Gusta</p>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <div className="p-3 border-t border-border space-y-1.5">
        {user && (
          <div className="flex items-center gap-3 px-3 py-2">
            {user.image ? (
              <img src={user.image} alt={user.name} className="w-8 h-8 rounded-full shrink-0 ring-2 ring-border" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-accent/15 flex items-center justify-center shrink-0">
                <span className="text-[11px] font-bold text-accent-light">
                  {user.name?.charAt(0)?.toUpperCase()}
                </span>
              </div>
            )}
            <AnimatePresence>
              {!collapsed && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="min-w-0"
                >
                  <p className="text-sm font-medium truncate">{user.name}</p>
                  <div className="flex items-center gap-1 mt-0.5">
                    <SpotifyIcon className="w-3 h-3 text-spotify" />
                    <p className="text-[11px] text-text-muted capitalize">
                      {user.product ? `Spotify ${user.product}` : "Conectado con Spotify"}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-text-muted hover:text-text-secondary hover:bg-white/[0.03] transition-colors"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          {!collapsed && <span className="text-[11px]">Colapsar</span>}
        </button>

        <Link
          href="/api/auth/logout"
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-text-muted hover:text-error hover:bg-error/8 transition-colors text-sm"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!collapsed && <span className="text-[12px]">Salir</span>}
        </Link>
      </div>
    </motion.aside>
  );
}
