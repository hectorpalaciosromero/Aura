"use client";

import { motion } from "framer-motion";
import {
  MessageSquare, Brain, Palette, Layers,
  Wand2, BarChart3, Compass, Sparkles,
} from "lucide-react";

const features = [
  {
    icon: MessageSquare,
    title: "Chat Natural",
    description: "Describe escenas, emociones, actividades — la IA comprende contexto, no solo palabras clave.",
    gradient: "from-violet-500/80 to-purple-600/80",
    span: "sm:col-span-2",
  },
  {
    icon: Brain,
    title: "IA Emocional",
    description: "Clasifica cada canción por mood, energía y atmósfera. Mucho más allá de géneros.",
    gradient: "from-blue-500/80 to-cyan-500/80",
    span: "",
  },
  {
    icon: Wand2,
    title: "Crea en Segundos",
    description: "De tu prompt a playlist real en Spotify con un solo click.",
    gradient: "from-pink-500/80 to-rose-500/80",
    span: "",
  },
  {
    icon: Palette,
    title: "Mood Mapping",
    description: "Tu biblioteca como un mapa emocional inteligente de vibes y momentos.",
    gradient: "from-emerald-500/80 to-teal-500/80",
    span: "",
  },
  {
    icon: Layers,
    title: "Auto-Organiza",
    description: "Miles de likes convertidos en playlists inteligentes automáticamente.",
    gradient: "from-orange-500/80 to-amber-500/80",
    span: "",
  },
  {
    icon: Compass,
    title: "Redescubre",
    description: "Encuentra joyas olvidadas perfectas para cada momento.",
    gradient: "from-fuchsia-500/80 to-pink-500/80",
    span: "",
  },
  {
    icon: BarChart3,
    title: "Tu Identidad Musical",
    description: "Descubre qué emociones dominan tu biblioteca y qué artistas te definen.",
    gradient: "from-indigo-500/80 to-violet-500/80",
    span: "sm:col-span-2",
  },
];

export default function Features() {
  return (
    <section id="features" className="relative py-28 px-6 overflow-hidden aurora-subtle">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-20 bg-gradient-to-b from-transparent to-border-strong" />

      <div className="max-w-5xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="text-center mb-14"
        >
          <span className="badge badge-accent mb-5 inline-flex">
            <Sparkles className="w-3 h-3" />
            Capacidades
          </span>
          <h2 className="heading-display text-[clamp(2rem,4.5vw,3.2rem)] text-text-primary mb-4">
            No organiza por géneros.
            <br />
            <span className="text-gradient">Entiende emociones.</span>
          </h2>
          <p className="text-text-secondary max-w-lg mx-auto text-[15px] leading-relaxed">
            Una IA que analiza cada canción por cómo te hace sentir, no solo por su categoría musical.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
              className={`glass-card rounded-2xl p-5 card-hover group cursor-default ${feature.span}`}
            >
              <div
                className={`w-10 h-10 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-4 shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}
              >
                <feature.icon className="w-5 h-5 text-white" strokeWidth={1.5} />
              </div>
              <h3 className="heading-section text-[15px] text-text-primary mb-1.5">{feature.title}</h3>
              <p className="text-[13px] text-text-secondary leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
