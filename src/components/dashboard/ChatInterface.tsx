"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Send, Loader2, Music2, ExternalLink, Moon, MonitorSmartphone, Sunset, Wind, Car, HeartCrack } from "lucide-react";
import { toast } from "sonner";
import { cn, formatDuration } from "@/lib/utils";
import type { SpotifyTrack } from "@/lib/types";
import { GeminiIcon, SpotifyIcon } from "@/components/icons/BrandIcons";

interface Message {
  id: string;
  role: "user" | "ai";
  content: string;
  tracks?: SpotifyTrack[];
  playlistName?: string;
  playlistUrl?: string;
  mood?: string;
  loading?: boolean;
}

interface ChatInterfaceProps {
  tracks: SpotifyTrack[];
  onPlaylistCreated?: () => void;
}

const suggestions = [
  { icon: Moon, label: "Caminar de noche", prompt: "Playlist para caminar de noche", color: "text-indigo-400" },
  { icon: MonitorSmartphone, label: "Concentrarme programando", prompt: "Concentrarme programando", color: "text-cyan-400" },
  { icon: Sunset, label: "Correr en el atardecer", prompt: "Correr en el atardecer", color: "text-amber-400" },
  { icon: Wind, label: "Mis canciones más relajadas", prompt: "Mis canciones más relajadas", color: "text-emerald-400" },
  { icon: Car, label: "Roadtrip épico en carretera", prompt: "Roadtrip épico en carretera", color: "text-orange-400" },
  { icon: HeartCrack, label: "Lo más melancólico", prompt: "Lo más melancólico de mi biblioteca", color: "text-rose-400" },
];

let messageCounter = 0;
function nextMessageId(): string {
  messageCounter += 1;
  return `msg-${messageCounter}`;
}

export default function ChatInterface({ tracks, onPlaylistCreated }: ChatInterfaceProps) {
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (text?: string) => {
    const prompt = (text || input).trim();
    if (!prompt || isLoading) return;

    setInput("");

    const userMsg: Message = { id: nextMessageId(), role: "user", content: prompt };
    const loadingMsg: Message = { id: nextMessageId(), role: "ai", content: "", loading: true };

    setMessages((prev) => [...prev, userMsg, loadingMsg]);
    setIsLoading(true);

    try {
      const res = await fetch("/api/ai/curate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, tracks }),
      });

      if (res.status === 401) {
        router.replace("/login");
        return;
      }

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || "Error al procesar tu solicitud.");
      }

      setMessages((prev) =>
        prev.map((m) =>
          m.id === loadingMsg.id
            ? {
                ...m,
                loading: false,
                content: data.explanation || `Seleccioné ${data.tracks?.length || 0} canciones para ti.`,
                tracks: data.tracks,
                playlistName: data.playlistName,
                mood: data.mood,
              }
            : m
        )
      );
    } catch (err) {
      const errorText =
        err instanceof Error ? err.message : "Error al procesar. Intenta de nuevo.";
      setMessages((prev) =>
        prev.map((m) =>
          m.id === loadingMsg.id
            ? { ...m, loading: false, content: errorText }
            : m
        )
      );
      toast.error(errorText);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleSaveToSpotify = async (msg: Message) => {
    if (!msg.tracks?.length || !msg.playlistName || savingId) return;
    setSavingId(msg.id);

    const toastId = toast.loading("Creando playlist en Spotify...");

    try {
      const res = await fetch("/api/spotify/playlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: msg.playlistName,
          description: `Creada por Aura ✨ | Mood: ${msg.mood || "mixed"}`,
          trackUris: msg.tracks.map((t) => t.uri),
        }),
      });

      if (res.status === 401) {
        toast.dismiss(toastId);
        router.replace("/login");
        return;
      }

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || "Error al crear la playlist");
      }

      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, playlistUrl: data.url } : m))
      );

      toast.success(`"${msg.playlistName}" creada en Spotify 🎵`, {
        id: toastId,
        action: { label: "Abrir", onClick: () => window.open(data.url, "_blank") },
      });

      onPlaylistCreated?.();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Error al crear la playlist",
        { id: toastId }
      );
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5 scrollbar-hide">
        <AnimatePresence>
          {messages.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center h-full text-center"
            >
              <div className="relative mb-6">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent/15 to-accent-dark/15 flex items-center justify-center">
                  <GeminiIcon className="w-8 h-8" />
                </div>
                <div className="absolute -inset-3 rounded-3xl bg-accent/5 blur-xl animate-pulse-glow" />
              </div>

              <h2 className="heading-xl text-xl text-text-primary mb-2">
                ¿Qué playlist quieres hoy?
              </h2>
              <p className="text-sm text-text-secondary mb-8 max-w-sm">
                Tengo{" "}
                <span className="text-accent-light font-semibold">
                  {tracks.length.toLocaleString()} canciones
                </span>{" "}
                de tu biblioteca listas para curar.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-lg w-full">
                {suggestions.map((s) => (
                  <button
                    key={s.prompt}
                    onClick={() => handleSend(s.prompt)}
                    className="flex items-center gap-3 text-left px-4 py-3.5 rounded-xl glass-sm border border-border hover:border-accent/15 text-sm text-text-secondary hover:text-text-primary transition-all duration-200 hover:bg-accent/[0.03] group"
                  >
                    <s.icon className={cn("w-4 h-4 shrink-0 transition-transform group-hover:scale-110", s.color)} strokeWidth={1.5} />
                    <span className="group-hover:translate-x-0.5 transition-transform inline-block">{s.label}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          ) : (
            messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className={cn("flex", msg.role === "user" ? "justify-end" : "justify-start")}
              >
                {msg.role === "user" ? (
                  <div className="bg-accent/10 border border-accent/8 rounded-2xl rounded-br-md px-5 py-3 max-w-md">
                    <p className="text-sm text-text-primary">{msg.content}</p>
                  </div>
                ) : (
                  <div className="max-w-2xl w-full space-y-3">
                    {msg.loading ? (
                      <div className="flex items-center gap-3 px-4 py-3">
                        <div className="flex gap-1">
                          {[0, 1, 2].map((i) => (
                            <motion.div
                              key={i}
                              className="w-2 h-2 rounded-full bg-accent-light"
                              animate={{ y: [0, -8, 0] }}
                              transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.12, ease: "easeInOut" }}
                            />
                          ))}
                        </div>
                        <span className="text-sm text-text-secondary">Analizando tu biblioteca...</span>
                      </div>
                    ) : (
                      <>
                        <div className="glass-card rounded-2xl rounded-bl-md px-5 py-3">
                          <div className="flex items-center gap-2 mb-2">
                            <GeminiIcon className="w-3.5 h-3.5" />
                            <span className="text-[11px] text-text-muted font-medium">Aura</span>
                            {msg.mood && (
                              <span className="badge badge-accent text-[9px] py-0.5 px-2">{msg.mood}</span>
                            )}
                          </div>
                          <p className="text-sm text-text-secondary leading-relaxed">{msg.content}</p>
                        </div>

                        {msg.tracks && msg.tracks.length > 0 && (
                          <div className="glass-card rounded-2xl overflow-hidden">
                            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
                              <div>
                                <h4 className="heading-section text-sm text-text-primary">{msg.playlistName}</h4>
                                <p className="text-[11px] text-text-muted">{msg.tracks.length} canciones</p>
                              </div>
                              {msg.playlistUrl ? (
                                <a
                                  href={msg.playlistUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-spotify text-black text-[12px] font-semibold hover:bg-spotify-light transition-all"
                                >
                                  <SpotifyIcon className="w-3.5 h-3.5" />
                                  En Spotify
                                </a>
                              ) : (
                                <button
                                  onClick={() => handleSaveToSpotify(msg)}
                                  disabled={savingId === msg.id}
                                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-spotify text-black text-[12px] font-semibold hover:bg-spotify-light transition-all disabled:opacity-50"
                                >
                                  {savingId === msg.id ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  ) : (
                                    <SpotifyIcon className="w-3.5 h-3.5" />
                                  )}
                                  Guardar
                                </button>
                              )}
                            </div>

                            <div className="max-h-72 overflow-y-auto scrollbar-hide">
                              {msg.tracks.slice(0, 30).map((track, i) => (
                                <div
                                  key={`${track.id}-${i}`}
                                  className="flex items-center gap-3 px-5 py-2.5 hover:bg-white/[0.02] transition-colors group border-b border-border-subtle last:border-0"
                                >
                                  <span className="text-[10px] text-text-muted w-5 text-right shrink-0 font-mono">{i + 1}</span>
                                  {track.albumArtSmall ? (
                                    <img src={track.albumArtSmall} alt="" className="w-9 h-9 rounded-lg shrink-0" />
                                  ) : (
                                    <div className="w-9 h-9 rounded-lg bg-bg-elevated flex items-center justify-center shrink-0">
                                      <Music2 className="w-4 h-4 text-text-ghost" />
                                    </div>
                                  )}
                                  <div className="min-w-0 flex-1">
                                    <p className="text-sm truncate text-text-primary group-hover:text-accent-light transition-colors">{track.name}</p>
                                    <p className="text-[11px] text-text-muted truncate">{track.artist}</p>
                                  </div>
                                  <span className="text-[10px] text-text-muted font-mono shrink-0">{formatDuration(track.duration_ms)}</span>
                                </div>
                              ))}
                            </div>

                            {msg.playlistUrl && (
                              <div className="px-5 py-3 border-t border-border flex items-center justify-between">
                                <span className="text-[11px] text-text-muted">Playlist creada ✨</span>
                                <a href={msg.playlistUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-[11px] text-spotify hover:underline">
                                  <ExternalLink className="w-3 h-3" />
                                  Abrir en Spotify
                                </a>
                              </div>
                            )}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </motion.div>
            ))
          )}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      <div className="px-6 py-4 border-t border-border bg-bg-secondary/50 backdrop-blur-lg">
        <form
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          className="flex items-center gap-3"
        >
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe la playlist que quieres..."
            disabled={isLoading}
            className="input-premium flex-1"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className={cn(
              "w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-200 shrink-0",
              input.trim() && !isLoading
                ? "bg-accent hover:bg-accent-dark text-white hover:scale-105 active:scale-95"
                : "bg-bg-elevated text-text-muted cursor-not-allowed"
            )}
          >
            {isLoading
              ? <Loader2 className="w-5 h-5 animate-spin" />
              : <Send className="w-5 h-5" />
            }
          </button>
        </form>
        <p className="text-[11px] text-text-muted mt-2 text-center">
          La IA selecciona canciones solo de tus Me Gusta en Spotify
        </p>
      </div>
    </div>
  );
}
