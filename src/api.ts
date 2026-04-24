import type { SongData, SongEntry, Collection } from "./types.js";

const BASE_URL = process.env.SONG_SERVICE_URL ?? "http://localhost:3000";

export async function searchSongs(params: {
  number?: string;
  title?: string;
  collection?: string;
}): Promise<SongEntry[]> {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v) as [string, string][]
  );
  const res = await fetch(`${BASE_URL}/api/v1/songs?${qs}`);
  if (!res.ok) throw new Error(`Songs API error: ${res.status}`);
  return (await res.json()) as SongEntry[];
}

export async function getSongData(slug: string): Promise<SongData | null> {
  const res = await fetch(`${BASE_URL}/api/v1/songdata/${slug}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`SongData API error: ${res.status}`);
  return (await res.json()) as SongData;
}

export async function getCollections(): Promise<Collection[]> {
  const res = await fetch(`${BASE_URL}/api/v1/collections?songlist=false`);
  if (!res.ok) throw new Error(`Collections API error: ${res.status}`);
  return (await res.json()) as Collection[];
}
