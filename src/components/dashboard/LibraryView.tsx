"use client";

import { useState, useMemo } from "react";
import { Search, Music2, Heart } from "lucide-react";
import { cn, formatDuration } from "@/lib/utils";
import type { SpotifyTrack } from "@/lib/types";

interface LibraryViewProps {
  tracks: SpotifyTrack[];
}

export default function LibraryView({ tracks }: LibraryViewProps) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    if (!search.trim()) return tracks;
    const q = search.toLowerCase();
    return tracks.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        t.album.toLowerCase().includes(q)
    );
  }, [tracks, search]);

  const totalDuration = useMemo(() => {
    const totalMs = tracks.reduce((sum, t) => sum + t.duration_ms, 0);
    const hours = Math.floor(totalMs / 3_600_000);
    const minutes = Math.floor((totalMs % 3_600_000) / 60_000);
    return `${hours}h ${minutes}m`;
  }, [tracks]);

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      <div className="px-6 py-5 border-b border-border">
        <div className="flex items-center gap-3 mb-1">
          <Heart className="w-5 h-5 text-pink-400" fill="currentColor" />
          <h2 className="heading-xl text-xl text-text-primary">Tus Me Gusta</h2>
        </div>
        <p className="text-sm text-text-secondary mb-4">
          {tracks.length.toLocaleString()} canciones · {totalDuration}
        </p>

        <div className="relative max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar canción, artista o álbum..."
            className="input-premium pl-10"
          />
          {search && (
            <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[11px] text-text-muted">
              {filtered.length} resultado{filtered.length !== 1 ? "s" : ""}
            </span>
          )}
        </div>
      </div>

      <div className="px-6 py-2 border-b border-border flex items-center gap-3 text-[10px] text-text-muted uppercase tracking-wider">
        <span className="w-8 text-right font-mono">#</span>
        <span className="w-10" />
        <span className="flex-1">Título</span>
        <span className="w-40 hidden md:block">Álbum</span>
        <span className="w-16 text-right">Duración</span>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-text-muted">
            <Music2 className="w-8 h-8 mb-3 text-text-tertiary" />
            <p className="text-sm text-text-tertiary">
              {search ? "No se encontraron canciones" : "Tu biblioteca está vacía"}
            </p>
          </div>
        ) : (
          filtered.map((track, i) => (
            <div
              key={`${track.id}-${i}`}
              className={cn(
                "flex items-center gap-3 px-6 py-2 transition-colors group",
                "hover:bg-bg-hover/50 border-b border-border-subtle last:border-0"
              )}
            >
              <span className="text-[11px] text-text-muted w-8 text-right font-mono">{i + 1}</span>
              {track.albumArtSmall ? (
                <img src={track.albumArtSmall} alt="" className="w-10 h-10 rounded-lg shrink-0" />
              ) : (
                <div className="w-10 h-10 rounded-lg bg-bg-elevated flex items-center justify-center shrink-0">
                  <Music2 className="w-4 h-4 text-text-ghost" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm truncate group-hover:text-accent-light transition-colors">{track.name}</p>
                <p className="text-[11px] text-text-muted truncate">{track.artist}</p>
              </div>
              <span className="w-40 text-xs text-text-muted truncate hidden md:block">{track.album}</span>
              <span className="w-16 text-[11px] text-text-muted text-right font-mono">{formatDuration(track.duration_ms)}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
