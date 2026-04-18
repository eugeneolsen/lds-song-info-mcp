import { writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";

const DOWNLOAD_DIR = process.env.DOWNLOAD_DIR ?? process.cwd();

export async function downloadFile(
  url: string,
  filename: string
): Promise<string> {
  await mkdir(DOWNLOAD_DIR, { recursive: true });
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Download failed: ${res.status} ${url}`);
  const buffer = Buffer.from(await res.arrayBuffer());
  const filepath = join(DOWNLOAD_DIR, filename);
  await writeFile(filepath, buffer);
  return filepath;
}

export async function saveSongData(
  data: object,
  filename: string
): Promise<string> {
  await mkdir(DOWNLOAD_DIR, { recursive: true });
  const filepath = join(DOWNLOAD_DIR, filename);
  await writeFile(filepath, JSON.stringify(data, null, 2), "utf-8");
  return filepath;
}
