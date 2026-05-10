"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { Sparkles, ArrowRight, Music2, Play } from "lucide-react";
import { useRef } from "react";
import { SpotifyIcon } from "@/components/icons/BrandIcons";

const chatMessages = [
  { role: "user" as const, text: "Playlist para manejar de noche 🌙" },
  { role: "ai" as const, text: "Encontré 47 tracks perfectas de tus 3,241 likes", tracks: 47 },
  { role: "user" as const, text: "Algo para concentrarme al programar" },
  { role: "ai" as const, text: "32 tracks ambient e instrumentales seleccionadas", tracks: 32 },
];

export default function Hero() {
  const containerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "25%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.96]);

  return (
    <section
      ref={containerRef}
      className="relative min-h-[100svh] flex items-center justify-center px-6 pt-32 pb-24 overflow-hidden aurora-bg"
    >
      <div className="absolute inset-0 dot-pattern opacity-50 pointer-events-none" />

      {[
        { size: 700, x: "10%", y: "5%", color: "rgba(139,92,246,0.10)", blur: 140, delay: 0 },
        { size: 500, x: "80%", y: "0%", color: "rgba(29,185,84,0.07)", blur: 120, delay: 1.5 },
        { size: 600, x: "55%", y: "65%", color: "rgba(109,40,217,0.08)", blur: 150, delay: 3 },
        { size: 300, x: "30%", y: "70%", color: "rgba(59,130,246,0.06)", blur: 100, delay: 2 },
      ].map((orb, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full pointer-events-none"
          style={{
            width: orb.size,
            height: orb.size,
            left: orb.x,
            top: orb.y,
            background: orb.color,
            filter: `blur(${orb.blur}px)`,
          }}
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.5, 0.9, 0.5],
          }}
          transition={{
            duration: 10 + i * 2,
            repeat: Infinity,
            ease: "easeInOut",
            delay: orb.delay,
          }}
        />
      ))}

      <motion.div style={{ y, opacity, scale }} className="relative z-10 max-w-5xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="inline-flex items-center gap-2.5 badge badge-accent mb-8"
        >
          <Sparkles className="w-3 h-3" />
          Gemini 2.0 Flash × Spotify Web API
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30, filter: "blur(10px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.8, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="heading-display text-[clamp(3rem,8vw,6.5rem)] mb-7"
        >
          <span className="text-text-primary">La IA que</span>
          <br />
          <span className="text-gradient glow-text">entiende tu música</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="text-[clamp(0.95rem,1.8vw,1.15rem)] text-text-secondary max-w-2xl mx-auto mb-10 leading-relaxed"
        >
          Conecta Spotify. Describe cualquier mood, escena o momento.
          La IA cura las canciones perfectas de{" "}
          <span className="text-text-primary font-medium">tus propios Me Gusta</span>{" "}
          y crea la playlist en segundos.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-4"
        >
          <Link href="/login" className="btn-primary glow-spotify text-base px-8 py-4">
            <SpotifyIcon className="w-5 h-5" />
            Conectar Spotify Gratis
          </Link>
          <a href="#showcase" className="btn-glass group">
            <Play className="w-4 h-4 text-accent-light" />
            Ver en Acción
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </a>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="text-[11px] text-text-muted tracking-wide"
        >
          Tu biblioteca existente · Gratis · Sin instalar nada · 100% privado
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="mt-16 mx-auto max-w-lg border-gradient"
        >
          <div className="glass-card rounded-[20px] p-5">
            <div className="flex items-center justify-between mb-5 pb-4 border-b border-border-subtle">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent/20 to-accent-dark/20 flex items-center justify-center">
                  <Music2 className="w-4 h-4 text-accent-light" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold leading-none mb-0.5">Aura</p>
                  <p className="text-[10px] text-text-tertiary flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-spotify inline-block animate-pulse" />
                    3,241 canciones analizadas
                  </p>
                </div>
              </div>
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-text-ghost" />
                <div className="w-2.5 h-2.5 rounded-full bg-text-ghost" />
                <div className="w-2.5 h-2.5 rounded-full bg-text-ghost" />
              </div>
            </div>

            <div className="space-y-3 text-left">
              {chatMessages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: msg.role === "user" ? 12 : -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.8 + i * 0.2, duration: 0.4 }}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  {msg.role === "user" ? (
                    <div className="bg-accent/12 border border-accent/10 rounded-2xl rounded-br-md px-4 py-2.5 max-w-[85%]">
                      <p className="text-sm text-text-primary">{msg.text}</p>
                    </div>
                  ) : (
                    <div className="bg-bg-card border border-border-subtle rounded-2xl rounded-bl-md px-4 py-2.5 max-w-[85%]">
                      <p className="text-sm text-text-secondary">{msg.text}</p>
                      {msg.tracks && (
                        <div className="flex items-center gap-2 mt-2 pt-2 border-t border-border-subtle">
                          <span className="text-[11px] text-spotify font-semibold">{msg.tracks} tracks</span>
                          <span className="text-[11px] text-text-muted">→</span>
                          <span className="text-[11px] text-text-tertiary">Guardar en Spotify</span>
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
