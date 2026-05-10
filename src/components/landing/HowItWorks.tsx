"use client";

import { motion } from "framer-motion";
import { Link2, Brain, Wand2, CheckCircle2, ArrowRight } from "lucide-react";

const steps = [
  {
    number: "01",
    icon: Link2,
    title: "Conecta Spotify",
    description: "OAuth 2.0 oficial. Un click. Acceso seguro de solo lectura a tu biblioteca y creación de playlists.",
    details: ["OAuth 2.0 Oficial", "Tokens seguros httpOnly", "Solo lectura + crear playlists"],
    color: "text-spotify",
    bgColor: "bg-spotify-dim",
    borderColor: "border-spotify/20",
    glowColor: "rgba(29,185,84,0.08)",
  },
  {
    number: "02",
    icon: Brain,
    title: "La IA Analiza",
    description: "Descargamos TODAS tus canciones — pueden ser miles — y Gemini las clasifica por mood y energía emocional.",
    details: ["Clasificación emocional", "Análisis de contexto", "Clustering por vibra"],
    color: "text-accent-light",
    bgColor: "bg-accent-dim",
    borderColor: "border-accent/20",
    glowColor: "rgba(139,92,246,0.08)",
  },
  {
    number: "03",
    icon: Wand2,
    title: "Pide y Escucha",
    description: "Cuéntale a la IA qué quieres en lenguaje natural. Ella cura la playlist y la guarda en tu Spotify.",
    details: ["Lenguaje natural", "Selección inteligente", "Directo a Spotify"],
    color: "text-pink-400",
    bgColor: "bg-pink-500/10",
    borderColor: "border-pink-500/20",
    glowColor: "rgba(236,72,153,0.08)",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="relative py-28 px-6">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="text-center mb-14"
        >
          <h2 className="heading-display text-[clamp(2rem,4.5vw,3.2rem)] text-text-primary mb-4">
            Tres pasos.
            <br />
            <span className="text-gradient">Infinitas playlists.</span>
          </h2>
          <p className="text-text-secondary max-w-md mx-auto text-[15px]">
            Sin configurar nada. Sin aprender nada. Solo conectas y conversas.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-4">
          {steps.map((step, i) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="relative group"
            >
              <div
                className="glass-card rounded-2xl p-6 h-full card-hover relative overflow-hidden"
                style={{ borderColor: step.glowColor }}
              >
                <div
                  className="absolute -top-20 -right-20 w-40 h-40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                  style={{ background: step.glowColor, filter: "blur(40px)" }}
                />

                <div className="relative flex items-center gap-3 mb-5">
                  <div className={`w-11 h-11 rounded-xl ${step.bgColor} ${step.borderColor} border flex items-center justify-center`}>
                    <step.icon className={`w-5 h-5 ${step.color}`} strokeWidth={1.5} />
                  </div>
                  <span className="text-[11px] font-mono text-text-muted tracking-wider">PASO {step.number}</span>
                </div>

                <h3 className="heading-xl text-lg text-text-primary mb-2">{step.title}</h3>
                <p className="text-[13px] text-text-secondary leading-relaxed mb-5">{step.description}</p>

                <div className="flex flex-wrap gap-1.5">
                  {step.details.map((d) => (
                    <span
                      key={d}
                      className="flex items-center gap-1 text-[10px] text-text-tertiary px-2.5 py-1 rounded-full border border-border-subtle bg-bg-card/50"
                    >
                      <CheckCircle2 className={`w-2.5 h-2.5 ${step.color}`} />
                      {d}
                    </span>
                  ))}
                </div>

                {i < steps.length - 1 && (
                  <div className="absolute -right-5 top-1/2 -translate-y-1/2 z-10 hidden md:flex w-10 h-10 rounded-full bg-bg-primary border border-border items-center justify-center">
                    <ArrowRight className="w-4 h-4 text-text-muted" />
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
