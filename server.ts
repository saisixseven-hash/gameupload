import express from 'express';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PUBLIC_GAMES_DIR = path.resolve(__dirname, 'public', 'games');
const MANIFEST_PATH = path.resolve(PUBLIC_GAMES_DIR, 'manifest.json');
const DIST_DIR = path.resolve(__dirname, 'dist');

const VALID_CATEGORIES = new Set([
  'Arcade',
  'Puzzle',
  'Strategy',
  'Reflex',
  'Experimental',
  'Other',
]);

interface ManifestEntry {
  id: string;
  title: string;
  description: string;
  category: string;
  fileName: string;
  byteSize: number;
  accentColor: string;
  coverImage?: string;
  isOriginal?: boolean;
  createdAtMs: number;
}

function sanitizeHtmlFileName(raw: string): string {
  const base = path.basename(String(raw || 'game.html').trim());
  const cleaned = base
    .toLowerCase()
    .replace(/[^a-z0-9_.\-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  if (/\.html?$/i.test(cleaned)) {
    return cleaned.slice(0, 100);
  }
  const stem = cleaned.slice(0, 94) || 'game';
  return `${stem}.html`;
}

async function readManifest(): Promise<ManifestEntry[]> {
  try {
    const raw = await fs.readFile(MANIFEST_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeManifest(entries: ManifestEntry[]): Promise<void> {
  await fs.mkdir(PUBLIC_GAMES_DIR, { recursive: true });
  await fs.writeFile(MANIFEST_PATH, `${JSON.stringify(entries, null, 2)}\n`, 'utf-8');
}

async function uniqueFileName(desired: string): Promise<string> {
  const extMatch = desired.match(/\.html?$/i);
  const ext = extMatch ? extMatch[0].toLowerCase() : '.html';
  const stem = desired.replace(/\.html?$/i, '') || 'game';

  let candidate = `${stem}${ext}`;
  let counter = 2;
  while (true) {
    const targetPath = path.resolve(PUBLIC_GAMES_DIR, candidate);
    if (!targetPath.startsWith(PUBLIC_GAMES_DIR + path.sep)) {
      throw new Error('Invalid file path');
    }
    try {
      await fs.access(targetPath);
      candidate = `${stem}-${counter}${ext}`;
      counter += 1;
    } catch {
      return candidate;
    }
  }
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT || 3000);
  const isProd = process.env.NODE_ENV === 'production';

  app.use(express.json({ limit: '16mb' }));

  app.get('/api/repo-games/health', (_req, res) => {
    res.json({ writable: true, directory: 'public/games' });
  });

  app.get('/api/repo-games', async (_req, res) => {
    const manifest = await readManifest();
    res.json(manifest);
  });

  app.post('/api/repo-games', async (req, res) => {
    try {
      const {
        title,
        description,
        category,
        fileName,
        accentColor,
        htmlContent,
      } = req.body ?? {};

      if (typeof htmlContent !== 'string' || !htmlContent.trim()) {
        res.status(400).json({ error: 'HTML content is required.' });
        return;
      }

      const byteSize = Buffer.byteLength(htmlContent, 'utf-8');
      if (byteSize > 15 * 1024 * 1024) {
        res.status(400).json({ error: 'HTML file exceeds 15 MB limit.' });
        return;
      }

      const safeTitle =
        typeof title === 'string' && title.trim()
          ? title.trim().slice(0, 80)
          : 'Untitled Game';
      const safeDesc =
        typeof description === 'string' ? description.trim().slice(0, 240) : '';
      const safeCategory = VALID_CATEGORIES.has(String(category))
        ? String(category)
        : 'Other';
      const safeColor =
        typeof accentColor === 'string' && /^#[0-9A-Fa-f]{6}$/.test(accentColor)
          ? accentColor
          : '#FF4D2D';

      await fs.mkdir(PUBLIC_GAMES_DIR, { recursive: true });
      const desiredName = sanitizeHtmlFileName(
        typeof fileName === 'string' && fileName.trim() ? fileName : `${safeTitle}.html`
      );
      const finalFileName = await uniqueFileName(desiredName);
      const targetPath = path.resolve(PUBLIC_GAMES_DIR, finalFileName);

      if (!targetPath.startsWith(PUBLIC_GAMES_DIR + path.sep)) {
        res.status(400).json({ error: 'Invalid filename.' });
        return;
      }

      await fs.writeFile(targetPath, htmlContent, 'utf-8');

      const entry: ManifestEntry = {
        id: `repo_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        title: safeTitle,
        description: safeDesc,
        category: safeCategory,
        fileName: finalFileName,
        byteSize,
        accentColor: safeColor,
        isOriginal: false,
        createdAtMs: Date.now(),
      };

      const manifest = await readManifest();
      const updated = [entry, ...manifest];
      await writeManifest(updated);

      res.status(201).json(entry);
    } catch (error) {
      console.error('Failed to save repo game:', error);
      res.status(500).json({ error: 'Failed to write local game file.' });
    }
  });

  app.delete('/api/repo-games/:id', async (req, res) => {
    try {
      const id = String(req.params.id || '');
      const manifest = await readManifest();
      const target = manifest.find((item) => item.id === id);

      if (!target) {
        res.status(404).json({ error: 'Game not found in manifest.' });
        return;
      }

      if (target.isOriginal) {
        res.status(403).json({ error: 'Built-in originals cannot be deleted.' });
        return;
      }

      const safeName = path.basename(target.fileName);
      const filePath = path.resolve(PUBLIC_GAMES_DIR, safeName);
      if (filePath.startsWith(PUBLIC_GAMES_DIR + path.sep)) {
        try {
          await fs.unlink(filePath);
        } catch {
          // file may already be missing on disk
        }
      }

      const nextManifest = manifest.filter((item) => item.id !== id);
      await writeManifest(nextManifest);
      res.json({ deleted: id });
    } catch (error) {
      console.error('Failed to delete repo game:', error);
      res.status(500).json({ error: 'Failed to delete local game file.' });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`KOMA server listening on http://localhost:${port}`);
  });
}

void startServer();
