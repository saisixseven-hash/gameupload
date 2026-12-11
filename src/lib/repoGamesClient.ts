import { GameCategory, GameItem, UploadGameDraft } from '../types/game';

interface RawManifestEntry {
  id: string;
  title: string;
  description?: string;
  category?: GameCategory;
  fileName: string;
  byteSize?: number;
  accentColor?: string;
  coverImage?: string;
  isOriginal?: boolean;
  createdAtMs?: number;
}

const repoHtmlCache = new Map<string, string>();

export async function checkRepoWritable(): Promise<boolean> {
  try {
    const res = await fetch('./api/repo-games/health', { cache: 'no-store' });
    if (!res.ok) return false;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return false;
    const data = await res.json();
    return Boolean(data?.writable);
  } catch {
    return false;
  }
}

export async function listRepoGames(): Promise<GameItem[]> {
  try {
    const res = await fetch('./games/manifest.json', { cache: 'no-store' });
    if (!res.ok) return [];
    const entries = (await res.json()) as RawManifestEntry[];
    if (!Array.isArray(entries)) return [];
    return entries.map((entry) => ({
      id: entry.id,
      title: entry.title,
      description: entry.description || '',
      category: entry.category || 'Other',
      fileName: entry.fileName,
      byteSize: Number(entry.byteSize || 0),
      accentColor: entry.accentColor || '#FF4D2D',
      source: entry.isOriginal ? 'curated' : 'repo',
      isOriginal: Boolean(entry.isOriginal),
      coverImage: entry.coverImage,
      createdAtMs: Number(entry.createdAtMs || 0),
    }));
  } catch (err) {
    console.error('Failed to load games manifest:', err);
    return [];
  }
}

export async function fetchRepoGameHtml(fileName: string): Promise<string> {
  const cached = repoHtmlCache.get(fileName);
  if (cached) return cached;

  const res = await fetch(`./games/${encodeURIComponent(fileName)}`, {
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`Could not load ./games/${fileName}`);
  }
  const html = await res.text();
  repoHtmlCache.set(fileName, html);
  return html;
}

export async function saveGameToRepo(draft: UploadGameDraft): Promise<GameItem> {
  const res = await fetch('./api/repo-games', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(draft),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || 'Failed to save game file to repository.');
  }
  repoHtmlCache.set(data.fileName, draft.htmlContent);
  return {
    id: data.id,
    title: data.title,
    description: data.description || '',
    category: data.category || 'Other',
    fileName: data.fileName,
    byteSize: Number(data.byteSize || 0),
    accentColor: data.accentColor || '#FF4D2D',
    source: 'repo',
    isOriginal: false,
    createdAtMs: Number(data.createdAtMs || Date.now()),
    htmlContent: draft.htmlContent,
  };
}

export async function deleteGameFromRepo(id: string): Promise<void> {
  const res = await fetch(`./api/repo-games/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data?.error || 'Failed to delete game from repository.');
  }
}

export function buildManifestJson(games: GameItem[]): string {
  const manifest = games
    .filter((g) => g.source !== 'local' || Boolean(g.htmlContent))
    .map((g) => ({
      id: g.id,
      title: g.title,
      description: g.description,
      category: g.category,
      fileName: g.fileName,
      byteSize: g.byteSize,
      accentColor: g.accentColor,
      ...(g.coverImage ? { coverImage: g.coverImage } : {}),
      isOriginal: Boolean(g.isOriginal),
      createdAtMs: g.createdAtMs,
    }));
  return `${JSON.stringify(manifest, null, 2)}\n`;
}
