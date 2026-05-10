"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SpotifyIcon } from "@/components/icons/BrandIcons";

const stats = [
  { value: "10K+", label: "Canciones analizadas" },
  { value: "< 5s", label: "Playlist generada" },
  { value: "100%", label: "Tus propios likes" },
];

export default function CTA() {
  return (
    <section className="relative py-32 px-6 overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-accent/5 rounded-full blur-[140px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[250px] bg-spotify/4 rounded-full blur-[100px]" />
      </div>

      <div className="relative max-w-3xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="text-[13px] text-accent-light font-medium tracking-wide mb-6 uppercase">
            Gratis · Sin tarjeta · Para siempre
          </p>

          <h2 className="heading-display text-[clamp(2.5rem,6vw,4.5rem)] text-text-primary mb-6">
            Tu música merece
            <br />
            ser <span className="text-gradient glow-text">entendida</span>
          </h2>

          <p className="text-text-secondary text-lg mb-10 max-w-xl mx-auto leading-relaxed">
            Miles de canciones en tus Me Gusta. La IA las cura en playlists
            perfectas según tu mood. En segundos.
          </p>

          <Link
            href="/login"
            className="btn-primary inline-flex glow-spotify text-base px-10 py-4 mb-12"
          >
            <SpotifyIcon className="w-[22px] h-[22px]" />
            Empezar con Spotify
            <ArrowRight className="w-5 h-5" />
          </Link>

          <div className="flex items-center justify-center gap-12 sm:gap-16">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 + i * 0.1 }}
                className="text-center"
              >
                <p className="text-2xl font-black text-gradient-violet mb-1">{stat.value}</p>
                <p className="text-[11px] text-text-tertiary tracking-wide">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
