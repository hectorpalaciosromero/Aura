"use client";

import { motion, useScroll, useMotionValueEvent } from "framer-motion";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { SpotifyIcon } from "@/components/icons/BrandIcons";

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "Cómo Funciona", href: "#how-it-works" },
  { label: "Showcase", href: "#showcase" },
];


export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 30);
  });

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="fixed top-0 left-0 right-0 z-50 px-4 pt-4"
    >
      <nav
        className={cn(
          "max-w-5xl mx-auto rounded-2xl px-5 py-3 flex items-center justify-between transition-all duration-500",
          scrolled
            ? "glass-frost shadow-2xl shadow-black/30"
            : "bg-transparent border border-transparent"
        )}
      >
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-105 overflow-hidden border border-border/50">
            <Image src="/logo.png" alt="Aura Logo" width={36} height={36} className="object-cover" />
          </div>
          <span className="heading-xl text-base hidden sm:block">
            Aura<span className="text-accent-light">AI</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-0.5">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="px-4 py-2 rounded-xl text-[13px] text-text-secondary hover:text-text-primary hover:bg-white/[0.04] transition-all duration-200"
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/login"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-spotify text-black text-[13px] font-semibold hover:bg-spotify-light transition-all duration-200 hover:scale-[1.03] active:scale-[0.97]"
          >
            <SpotifyIcon className="w-4 h-4" />
            Conectar Spotify
          </Link>
        </div>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 rounded-lg text-text-secondary hover:text-text-primary transition-colors"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </nav>

      {mobileOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="md:hidden mt-2 mx-4 glass-frost rounded-2xl p-5 flex flex-col gap-2"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm text-text-secondary hover:text-text-primary py-2.5 px-4 rounded-xl hover:bg-white/[0.04] transition-colors"
              onClick={() => setMobileOpen(false)}
            >
              {link.label}
            </a>
          ))}
          <Link
            href="/login"
            className="btn-primary mt-2 justify-center text-sm"
            onClick={() => setMobileOpen(false)}
          >
            <SpotifyIcon className="w-4 h-4" />
            Conectar Spotify
          </Link>
        </motion.div>
      )}
    </motion.header>
  );
}
