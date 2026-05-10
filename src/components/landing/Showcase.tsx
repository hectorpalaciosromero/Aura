"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ArrowRight, Music2 } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

const scenes = [
  {
    prompt: "Conducir por autopista vacía a las 3am",
    playlist: "Midnight Drive",
    tracks: 32,
    moods: ["Melancólico", "Cinematográfico", "Nocturno"],
    gradient: "from-indigo-600 via-violet-700 to-purple-900",
    emoji: "🌙",
  },
  {
    prompt: "Estudiar en un café cuando llueve",
    playlist: "Rainy Focus",
    tracks: 28,
    moods: ["Concentrado", "Chill", "Tranquilo"],
    gradient: "from-cyan-600 via-blue-600 to-indigo-800",
    emoji: "🌧️",
  },
  {
    prompt: "Soundtrack de villano cinematográfico",
    playlist: "Dark Cinema",
    tracks: 41,
    moods: ["Épico", "Oscuro", "Poderoso"],
    gradient: "from-red-600 via-rose-700 to-pink-900",
    emoji: "🎬",
  },
  {
    prompt: "Correr al atardecer con la ciudad de fondo",
    playlist: "Sunset Runner",
    tracks: 24,
    moods: ["Energético", "Libre", "Eufórico"],
    gradient: "from-orange-500 via-amber-500 to-yellow-600",
    emoji: "🏃",
  },
];

export default function Showcase() {
  const [active, setActive] = useState(0);
  const scene = scenes[active];

  return (
    <section id="showcase" className="relative py-28 px-6 aurora-subtle">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="text-center mb-14"
        >
          <span className="badge badge-accent mb-5 inline-flex">
            <Sparkles className="w-3 h-3" />
            Experiencia en Vivo
          </span>
          <h2 className="heading-display text-[clamp(2rem,4.5vw,3.2rem)] text-text-primary mb-4">
            Describe la escena.
            <br />
            <span className="text-gradient">La IA hace el resto.</span>
          </h2>
        </motion.div>

        <div className="grid lg:grid-cols-5 gap-4">
          <div className="lg:col-span-2 space-y-2">
            {scenes.map((s, i) => (
              <motion.button
                key={i}
                onClick={() => setActive(i)}
                whileHover={{ x: 4 }}
                transition={{ duration: 0.15 }}
                className={cn(
                  "w-full text-left px-5 py-4 rounded-2xl border transition-all duration-300 flex items-center gap-3",
                  active === i
                    ? "glass-card border-accent/20 glow-accent"
                    : "glass-sm border-border hover:border-border-strong"
                )}
              >
                <span className="text-xl shrink-0">{s.emoji}</span>
                <div className="min-w-0">
                  <span className={cn(
                    "text-sm block truncate",
                    active === i ? "text-text-primary font-medium" : "text-text-secondary"
                  )}>
                    &quot;{s.prompt}&quot;
                  </span>
                  {active === i && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-[11px] text-accent-light mt-0.5 block"
                    >
                      {s.tracks} canciones → {s.playlist}
                    </motion.span>
                  )}
                </div>
              </motion.button>
            ))}
          </div>

          <div className="lg:col-span-3">
            <AnimatePresence mode="wait">
              <motion.div
                key={active}
                initial={{ opacity: 0, y: 16, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.98 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="glass-card rounded-2xl overflow-hidden h-full"
              >
                <div className={`h-48 bg-gradient-to-br ${scene.gradient} relative flex items-end p-6`}>
                  <div className="absolute inset-0 flex items-center justify-center opacity-15 text-[100px] select-none">
                    {scene.emoji}
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                  <div className="relative z-10">
                    <p className="text-[11px] text-white/60 mb-1.5 flex items-center gap-1.5">
                      <Sparkles className="w-3 h-3" />
                      Generada por Aura
                    </p>
                    <h3 className="heading-xl text-2xl text-white">{scene.playlist}</h3>
                    <p className="text-sm text-white/70">{scene.tracks} canciones de tus favoritos</p>
                  </div>
                </div>

                <div className="p-6">
                  <div className="flex flex-wrap gap-2 mb-6">
                    {scene.moods.map((m) => (
                      <span key={m} className="badge badge-accent text-[10px]">{m}</span>
                    ))}
                  </div>

                  <div className="space-y-3 mb-6">
                    {[1, 2, 3].map((n) => (
                      <div key={n} className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-bg-elevated flex items-center justify-center shrink-0">
                          <Music2 className="w-4 h-4 text-text-ghost" />
                        </div>
                        <div className="flex-1 space-y-1.5">
                          <div className="h-3 bg-bg-elevated rounded-full animate-shimmer" style={{ width: `${70 + n * 8}%` }} />
                          <div className="h-2.5 bg-bg-elevated rounded-full animate-shimmer" style={{ width: `${40 + n * 10}%` }} />
                        </div>
                      </div>
                    ))}
                    <p className="text-[11px] text-text-muted text-center pt-1">
                      +{scene.tracks - 3} canciones más...
                    </p>
                  </div>

                  <Link
                    href="/login"
                    className="btn-primary w-full justify-center text-sm py-3.5"
                  >
                    Crear Esta Playlist en Mi Spotify
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
