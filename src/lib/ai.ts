import { getConfig } from "@/lib/config";
import type { SpotifyTrack, CurationResult, GeminiCurationResponse } from "@/lib/types";

const GEMINI_API = "https://generativelanguage.googleapis.com/v1beta";
const MODEL = "gemini-2.0-flash";
const MAX_TRACKS_FOR_CONTEXT = 500;
const TARGET_PLAYLIST_SIZE = { min: 15, max: 40 };

// Servicio de curación.
// Usa Gemini 2.0 Flash para análisis semántico. Si falla o no hay key, cae a fallback por keywords.
export class CurationService {

  static async curate(
    prompt: string,
    tracks: SpotifyTrack[]
  ): Promise<CurationResult> {
    const config = getConfig();

    if (!config.geminiApiKey) {
      return CurationService.fallbackCuration(prompt, tracks);
    }

    try {
      return await CurationService.geminiCuration(
        prompt,
        tracks,
        config.geminiApiKey
      );
    } catch (error) {
      console.error("[CurationService] Gemini failed, using fallback:", error);
      return CurationService.fallbackCuration(prompt, tracks);
    }
  }

  private static async geminiCuration(
    prompt: string,
    tracks: SpotifyTrack[],
    apiKey: string
  ): Promise<CurationResult> {
    const subset = tracks.slice(0, MAX_TRACKS_FOR_CONTEXT);

    // Truco: en vez del JSON pesado de Spotify, mandamos un string crudo 'index|title|artist'.
    // Ahorra ~60% del context window y evita que Gemini alucine con metadatos basura.
    const trackIndex = subset
      .map((t, i) => `${i}|${t.name}|${t.artist}`)
      .join("\n");

    const systemInstruction = `You are Aura, a world-class music curator. Your task is to build the perfect playlist from a user's personal library of liked songs.

RULES:
- Select ${TARGET_PLAYLIST_SIZE.min}-${TARGET_PLAYLIST_SIZE.max} songs that best match the user's request
- Consider mood, energy, tempo, genre, artist style, song titles, and emotional context
- Be creative with the playlist name — make it evocative and in Spanish
- Only use valid track indices from the provided library

Return ONLY a valid JSON object:
{
  "playlistName": "Evocative name in Spanish",
  "description": "One-line description in Spanish",
  "trackIndices": [0, 5, 12, ...],
  "mood": "single-word-mood-tag",
  "explanation": "2-3 sentence explanation in Spanish of the curation logic"
}`;

    const userMessage = `User request: "${prompt}"\n\nLibrary (${subset.length} tracks, format: index|title|artist):\n${trackIndex}`;

    const response = await fetch(
      `${GEMINI_API}/models/${MODEL}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: `${systemInstruction}\n\n${userMessage}` }],
            },
          ],
          generationConfig: {
            temperature: 0.85,
            maxOutputTokens: 2048,
            responseMimeType: "application/json",
          },
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Gemini API returned ${response.status}`);
    }

    const data = await response.json();
    const text: string | undefined =
      data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      throw new Error("Empty response from Gemini");
    }

    const parsed: GeminiCurationResponse = JSON.parse(text);

    // Gemini devuelve índices crudos. Los rehidratamos apuntando a las referencias originales del array.
    const selectedTracks = (parsed.trackIndices || [])
      .filter((i) => Number.isInteger(i) && i >= 0 && i < subset.length)
      .map((i) => subset[i]);

    if (selectedTracks.length === 0) {
      throw new Error("Gemini returned no valid track indices");
    }

    return {
      playlistName: parsed.playlistName || "Aura Playlist",
      description: parsed.description || "",
      tracks: selectedTracks,
      mood: parsed.mood || "mixed",
      explanation: parsed.explanation || "",
      totalAnalyzed: subset.length,
    };
  }

  // Fallback de emergencia. Si la IA se cae, regex/keyword match contra la metadata.
  // Feo pero garantiza que el usuario siempre reciba una playlist.
  private static fallbackCuration(
    prompt: string,
    tracks: SpotifyTrack[]
  ): CurationResult {
    const tokens = prompt.toLowerCase().split(/\s+/).filter(Boolean);

    const MOOD_LEXICON: Record<string, string[]> = {
      noche: ["night", "dark", "midnight", "luna", "nocturno", "dream", "sleep", "noche", "moon"],
      energía: ["energy", "run", "workout", "power", "fuerte", "dance", "party", "fire", "hyper"],
      triste: ["sad", "cry", "rain", "alone", "lost", "broken", "pain", "blue", "tears", "hurt"],
      chill: ["chill", "relax", "calm", "peace", "soft", "quiet", "easy", "slow", "lounge", "smooth"],
      amor: ["love", "heart", "baby", "kiss", "romance", "you", "together", "amour", "corazón"],
      fiesta: ["party", "club", "dance", "fun", "night", "beat", "groove", "reggaeton", "perreo"],
      focus: ["focus", "study", "work", "concentrate", "ambient", "piano", "instrumental", "silent"],
      épico: ["epic", "cinema", "hero", "power", "battle", "war", "dramatic", "orchestr"],
    };

    let detectedMood = "";
    for (const [mood, keywords] of Object.entries(MOOD_LEXICON)) {
      if (tokens.some((t) => keywords.includes(t) || t.includes(mood))) {
        detectedMood = mood;
        break;
      }
    }

    const scored = tracks.map((track) => {
      const haystack = `${track.name} ${track.artist} ${track.album}`.toLowerCase();
      let score = 0;

      for (const token of tokens) {
        if (haystack.includes(token)) score += 3;
      }

      if (detectedMood && MOOD_LEXICON[detectedMood]) {
        for (const word of MOOD_LEXICON[detectedMood]) {
          if (haystack.includes(word)) score += 1.5;
        }
      }

      score += Math.random() * 0.3;

      return { track, score };
    });

    scored.sort((a, b) => b.score - a.score);

    const selected = scored.slice(0, 25).map((s) => s.track);

    return {
      playlistName: `Aura: ${prompt.slice(0, 40)}`,
      description: `Playlist curada por Aura • "${prompt}"`,
      tracks: selected,
      mood: detectedMood || "mixed",
      explanation: `Seleccioné ${selected.length} canciones de tu biblioteca de ${tracks.length} que mejor coinciden con "${prompt}".`,
      totalAnalyzed: tracks.length,
    };
  }
}
