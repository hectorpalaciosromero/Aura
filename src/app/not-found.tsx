"use client";

import { motion } from "framer-motion";
import { ArrowLeft, SearchX } from "lucide-react";
import Link from "next/link";
import Image from "next/image";


export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-primary aurora-bg px-6">
      <div className="dot-pattern absolute inset-0 opacity-30 pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 text-center max-w-md"
      >
        <div className="w-16 h-16 rounded-2xl mx-auto mb-8 flex items-center justify-center overflow-hidden border border-border/50 bg-bg-card">
          <Image src="/logo.png" alt="Aura" width={64} height={64} className="object-cover" />
        </div>

        <div className="flex items-center justify-center gap-3 mb-4">
          <SearchX className="w-6 h-6 text-accent-light" />
          <h1 className="heading-display text-5xl text-gradient">404</h1>
        </div>

        <h2 className="heading-xl text-xl text-text-primary mb-3">
          Página no encontrada
        </h2>
        <p className="text-sm text-text-secondary mb-8 leading-relaxed">
          Esta ruta no existe en Aura. Es posible que la URL esté mal escrita
          o que la página haya sido movida.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href="/" className="btn-primary px-6 py-3 text-sm">
            Ir al Inicio
          </Link>
          <Link href="/login" className="btn-glass px-6 py-3 text-sm">
            <ArrowLeft className="w-4 h-4" />
            Iniciar Sesión
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
