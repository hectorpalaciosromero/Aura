"use client";

import Link from "next/link";
import Image from "next/image";
import { GeminiIcon } from "@/components/icons/BrandIcons";

export default function Footer() {
  return (
    <footer className="relative py-14 px-6 border-t border-border">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center transition-all group-hover:scale-105 overflow-hidden border border-border/50">
              <Image src="/logo.png" alt="Aura Logo" width={32} height={32} className="object-cover" />
            </div>
            <span className="heading-xl text-sm">
              Aura<span className="text-accent-light">AI</span>
            </span>
          </Link>

          <p className="text-[11px] text-text-muted text-center max-w-sm">
            © {new Date().getFullYear()} Aura. No afiliado con Spotify AB.
            Spotify es marca registrada de Spotify AB.
          </p>

          <div className="flex items-center gap-5">
            <div className="flex items-center gap-1.5 text-[11px] text-text-muted">
              Powered by <GeminiIcon className="w-4 h-4 ml-0.5" /> Gemini
            </div>
            <span className="text-border">|</span>
            <a href="#" className="text-[11px] text-text-muted hover:text-text-secondary transition-colors">
              Privacidad
            </a>
            <a href="#" className="text-[11px] text-text-muted hover:text-text-secondary transition-colors">
              Términos
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
