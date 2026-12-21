"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { AlertCircle, RefreshCw } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import type { SpotifyTrack, SpotifyUserProfile } from "@/lib/types";
import Sidebar from "@/components/dashboard/Sidebar";
import ChatInterface from "@/components/dashboard/ChatInterface";
import LibraryView from "@/components/dashboard/LibraryView";
import { SpotifyIcon } from "@/components/icons/BrandIcons";

type Tab = "chat" | "library" | "playlists";

type DashboardFetchResult =
  | { unauthorized: true }
  | { unauthorized: false; user: SpotifyUserProfile; tracks: SpotifyTrack[] };

async function fetchSpotifyDashboard(
  onProgress: (message: string) => void,
  signal?: AbortSignal
): Promise<DashboardFetchResult> {
  const meRes = await fetch("/api/spotify/me", { signal });

  if (!meRes.ok) {
    if (meRes.status === 401) {
      return { unauthorized: true };
    }
    const errBody = await meRes.json().catch(() => null);
    throw new Error(
      errBody?.error || "No se pudo conectar con tu cuenta de Spotify"
    );
  }

  const user: SpotifyUserProfile = await meRes.json();
  onProgress("Descargando tu biblioteca...");

  const likedRes = await fetch("/api/spotify/liked", { signal });

  if (!likedRes.ok) {
    if (likedRes.status === 401) {
      return { unauthorized: true };
    }
    const errBody = await likedRes.json().catch(() => null);
    throw new Error(
      errBody?.error || "No se pudieron cargar tus canciones"
    );
  }

  const likedData = await likedRes.json();
  return { unauthorized: false, user, tracks: likedData.tracks };
}

export default function DashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>("chat");
  const [tracks, setTracks] = useState<SpotifyTrack[]>([]);
  const [user, setUser] = useState<SpotifyUserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState("Conectando con Spotify...");

  const handleRetry = useCallback(() => {
    setLoading(true);
    setError(null);
    setProgress("Conectando con Spotify...");

    fetchSpotifyDashboard((msg) => setProgress(msg))
      .then((result) => {
        if (result.unauthorized) {
          router.replace("/login");
          return;
        }
        setUser(result.user);
        setTracks(result.tracks);
      })
      .catch((err) => {
        setError(
          err instanceof Error ? err.message : "Error al cargar datos de Spotify"
        );
      })
      .finally(() => {
        setLoading(false);
        setProgress("");
      });
  }, [router]);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const result = await fetchSpotifyDashboard(
          (msg) => {
            if (!controller.signal.aborted) setProgress(msg);
          },
          controller.signal
        );

        if (controller.signal.aborted) return;

        if (result.unauthorized) {
          router.replace("/login");
          return;
        }

        setUser(result.user);
        setTracks(result.tracks);
      } catch (err) {
        if (controller.signal.aborted) return;
        setError(
          err instanceof Error ? err.message : "Error al cargar datos de Spotify"
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          setProgress("");
        }
      }
    }

    void load();
    return () => controller.abort();
  }, [router]);

  if (loading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-bg-primary aurora-bg">
        <div className="relative z-10 flex flex-col items-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="relative mb-8"
          >
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center overflow-hidden border border-border/50 relative z-10 bg-bg-card">
              <Image src="/logo.png" alt="Aura Logo" width={64} height={64} className="object-cover" />
            </div>
            <motion.div
              className="absolute -inset-4 rounded-3xl bg-accent/6"
              animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.8, 0.4] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              style={{ filter: "blur(20px)" }}
            />
          </motion.div>

          <h2 className="heading-xl text-lg text-text-primary mb-2">
            Cargando Aura
          </h2>
          <p className="text-sm text-text-secondary mb-8">{progress}</p>

          <div className="w-48 h-1 bg-bg-card rounded-full overflow-hidden">
            <motion.div
              className="h-full w-1/3 bg-gradient-to-r from-accent to-accent-light rounded-full"
              animate={{ x: ["-100%", "250%"] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-bg-primary">
        <div className="w-16 h-16 rounded-2xl bg-error/10 flex items-center justify-center mb-6">
          <AlertCircle className="w-8 h-8 text-error" />
        </div>
        <h2 className="heading-xl text-lg text-text-primary mb-2">
          Error de conexión
        </h2>
        <p className="text-sm text-text-secondary mb-8 max-w-md text-center">{error}</p>
        <button onClick={handleRetry} className="btn-glass">
          <RefreshCw className="w-4 h-4" />
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-bg-primary overflow-hidden">
      <Sidebar
        activeTab={activeTab}
        onTabChange={(tab) => setActiveTab(tab as Tab)}
        user={user}
        libraryCount={tracks.length}
      />

      <main className="flex-1 flex overflow-hidden">
        <div className={cn("flex-1", activeTab !== "chat" && "hidden")}>
          <ChatInterface
            tracks={tracks}
            onPlaylistCreated={() => setActiveTab("playlists")}
          />
        </div>

        <div className={cn("flex-1", activeTab !== "library" && "hidden")}>
          <LibraryView tracks={tracks} />
        </div>

        {activeTab === "playlists" && (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
            <div className="relative mb-8">
              <div className="w-16 h-16 rounded-2xl bg-spotify/10 flex items-center justify-center border border-spotify/20">
                <SpotifyIcon className="w-8 h-8 text-spotify" />
              </div>
            </div>
            <h2 className="heading-xl text-lg text-text-primary mb-2">
              Tus Playlists Creadas
            </h2>
            <p className="text-sm text-text-secondary max-w-md">
              Las playlists creadas con la IA se guardan directamente en tu Spotify.{" "}
              <button
                onClick={() => setActiveTab("chat")}
                className="text-accent-light hover:underline font-medium"
              >
                Ir al Chat IA
              </button>{" "}
              para crear tu primera playlist.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
