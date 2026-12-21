"use client";

import { motion } from "framer-motion";
import { Music, Shield, Zap, Heart, Sparkles, ArrowLeft, Lock, Eye, AlertCircle } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { SpotifyIcon } from "@/components/icons/BrandIcons";

const perks = [
  { icon: Sparkles, text: "IA que entiende tu identidad musical", color: "text-accent-light" },
  { icon: Shield, text: "OAuth 2.0 oficial — nunca tocamos tu password", color: "text-blue" },
  { icon: Zap, text: "Analiza miles de canciones en segundos", color: "text-amber-400" },
  { icon: Heart, text: "Playlists creadas solo de tus favoritos", color: "text-pink-400" },
];

const ERROR_MESSAGES: Record<string, string> = {
  access_denied: "Has cancelado la autorización con Spotify. Inténtalo de nuevo cuando estés listo.",
  token_failed: "Error al conectar con Spotify. Verifica el Redirect URI en tu Spotify Developer Dashboard e inténtalo de nuevo.",
  config_error: "Falta configurar las credenciales reales de Spotify en .env.local o el Redirect URI usa localhost (Spotify exige http://127.0.0.1:3000/api/auth/callback).",
  state_mismatch: "La sesión de autorización expiró o no coincide. Inténtalo de nuevo.",
  oauth_error: "Spotify devolvió un error durante la autorización. Inténtalo de nuevo.",
};

function LoginContent() {
  const searchParams = useSearchParams();
  const errorCode = searchParams.get("error");
  const errorMessage = errorCode ? ERROR_MESSAGES[errorCode] || "Error desconocido. Inténtalo de nuevo." : null;

  const handleSpotifyLogin = () => {
    window.location.href = "/api/auth/spotify";
  };

  return (
    <div className="min-h-screen flex bg-bg-void">
      <div className="hidden lg:flex flex-1 relative items-center justify-center p-16 overflow-hidden aurora-bg">
        <div className="dot-pattern absolute inset-0 opacity-30" />

        <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-accent/8 rounded-full blur-[140px]" />
        <div className="absolute bottom-1/3 right-1/3 w-[300px] h-[300px] bg-spotify/5 rounded-full blur-[120px]" />
        <div className="absolute top-2/3 left-2/3 w-[200px] h-[200px] bg-blue/5 rounded-full blur-[100px]" />

        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 max-w-sm"
        >
          <Link href="/" className="flex items-center gap-3 mb-14 group">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center group-hover:scale-105 transition-transform overflow-hidden border border-border/50">
              <Image src="/logo.png" alt="Aura Logo" width={48} height={48} className="object-cover" />
            </div>
            <span className="heading-xl text-xl">
              Aura<span className="text-accent-light">AI</span>
            </span>
          </Link>

          <h1 className="heading-display text-[clamp(2.5rem,4vw,3.5rem)] text-text-primary mb-6 leading-[0.95]">
            Tu música,
            <br />
            <span className="text-gradient">sin límites.</span>
          </h1>

          <p className="text-text-secondary text-[15px] leading-relaxed mb-12">
            Conecta Spotify y la IA transforma tus miles de canciones favoritas en playlists perfectas con solo conversar.
          </p>

          <div className="space-y-4">
            {perks.map((perk, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="flex items-center gap-3"
              >
                <div className="w-8 h-8 rounded-lg bg-white/[0.04] border border-border-subtle flex items-center justify-center shrink-0">
                  <perk.icon className={`w-4 h-4 ${perk.color}`} strokeWidth={1.5} />
                </div>
                <span className="text-sm text-text-secondary">{perk.text}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8 relative">
        <div className="absolute top-6 left-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-[13px] text-text-tertiary hover:text-text-secondary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-sm"
        >
          <div className="lg:hidden flex items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center overflow-hidden border border-border/50">
              <Image src="/logo.png" alt="Aura Logo" width={40} height={40} className="object-cover" />
            </div>
            <span className="heading-xl text-lg">
              Aura<span className="text-accent-light">AI</span>
            </span>
          </div>

          <h2 className="heading-xl text-2xl text-text-primary mb-1">Bienvenido</h2>
          <p className="text-text-secondary text-sm mb-6">
            Inicia sesión con tu cuenta de Spotify para empezar.
          </p>

          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-start gap-2.5 p-3.5 rounded-xl bg-error/8 border border-error/15 mb-6"
            >
              <AlertCircle className="w-4 h-4 text-error shrink-0 mt-0.5" />
              <p className="text-[12px] text-error/90 leading-relaxed">{errorMessage}</p>
            </motion.div>
          )}

          <button
            onClick={handleSpotifyLogin}
            className="btn-primary glow-spotify w-full justify-center text-base py-4 mb-6"
          >
            <SpotifyIcon className="w-[22px] h-[22px]" />
            Continuar con Spotify
          </button>

          <div className="glass-card rounded-xl p-4 flex items-start gap-3 mb-6">
            <Lock className="w-4 h-4 text-accent-light shrink-0 mt-0.5" strokeWidth={1.5} />
            <div>
              <p className="text-[13px] text-text-secondary font-medium mb-1">Conexión segura</p>
              <p className="text-[11px] text-text-tertiary leading-relaxed">
                Solo lectura a tus canciones guardadas + permiso para crear playlists. Nunca modificamos ni eliminamos tu música.
              </p>
            </div>
          </div>

          <div className="glass-sm rounded-xl p-4 space-y-2.5 mb-6">
            {[
              { icon: Eye, text: "Leer tus canciones guardadas", ok: true },
              { icon: Music, text: "Crear playlists privadas nuevas", ok: true },
              { icon: Shield, text: "Eliminar o modificar música", ok: false },
            ].map((p, i) => (
              <div key={i} className="flex items-center gap-2.5 text-[12px]">
                <div className={`w-4 h-4 rounded-full flex items-center justify-center ${p.ok ? "bg-spotify/15 text-spotify" : "bg-error/15 text-error"}`}>
                  {p.ok ? "✓" : "✕"}
                </div>
                <span className="text-text-secondary">{p.text}</span>
              </div>
            ))}
          </div>

          <p className="text-[11px] text-text-muted text-center">
            Al continuar, aceptas nuestros{" "}
            <a href="#" className="text-accent-light/70 hover:text-accent-light transition-colors">Términos</a>
            {" "}y{" "}
            <a href="#" className="text-accent-light/70 hover:text-accent-light transition-colors">Privacidad</a>
          </p>
        </motion.div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginContent />
    </Suspense>
  );
}
