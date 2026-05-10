"use client";

import { motion } from "framer-motion";
import { AlertTriangle, RefreshCw } from "lucide-react";
import Image from "next/image";


export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-primary px-6">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="text-center max-w-md"
      >
        <div className="w-16 h-16 rounded-2xl mx-auto mb-8 flex items-center justify-center overflow-hidden border border-border/50 bg-bg-card">
          <Image src="/logo.png" alt="Aura" width={64} height={64} className="object-cover" />
        </div>

        <div className="w-12 h-12 rounded-xl bg-error/10 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-6 h-6 text-error" />
        </div>

        <h2 className="heading-xl text-xl text-text-primary mb-2">
          Algo salió mal
        </h2>
        <p className="text-sm text-text-secondary mb-2 leading-relaxed">
          Ha ocurrido un error inesperado. Nuestro equipo ha sido notificado.
        </p>
        {error.digest && (
          <p className="text-[11px] text-text-muted font-mono mb-6">
            Código: {error.digest}
          </p>
        )}

        <button onClick={reset} className="btn-glass">
          <RefreshCw className="w-4 h-4" />
          Reintentar
        </button>
      </motion.div>
    </div>
  );
}
