import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// Wrapper para mezclar clases de Tailwind sin colisiones (ej: que un p-8 dinámico pise a un p-4 base)
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDuration(ms: number): string {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 1) + "…";
}
