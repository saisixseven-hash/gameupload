import { GameCategory } from '../types/game';

export const ACCENT_SWATCHES = [
  '#FF4D2D', // Signal Vermilion
  '#10B981', // Emerald
  '#F59E0B', // Amber
  '#3B82F6', // Cobalt
  '#EC4899', // Rose
  '#E4E4E7', // Chalk White
];

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

export function sanitizeFileName(rawName: string): string {
  const trimmed = rawName.trim();
  const safeChars = trimmed.replace(/[^a-zA-Z0-9_.\- ]+/g, '_');
  if (/\.html?$/i.test(safeChars)) {
    return safeChars.slice(0, 120);
  }
  const base = safeChars.slice(0, 114) || 'game';
  return `${base}.html`;
}

export function extractHtmlMetadata(
  htmlContent: string,
  fileName: string
): { title: string; description: string; suggestedCategory: GameCategory } {
  const titleMatch = htmlContent.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const rawTitle = titleMatch
    ? titleMatch[1].replace(/\s+/g, ' ').trim()
    : '';

  const fallbackTitle = fileName
    .replace(/\.html?$/i, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const title = (rawTitle || fallbackTitle || 'Untitled Game').slice(0, 80);

  const descMatch = htmlContent.match(
    /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i
  );
  const description = descMatch ? descMatch[1].trim().slice(0, 240) : '';

  const lower = `${title} ${description}`.toLowerCase();
  let suggestedCategory: GameCategory = 'Arcade';
  if (/puzzle|sudoku|word|match|maze|tetris|block|tile|logic/.test(lower)) {
    suggestedCategory = 'Puzzle';
  } else if (/chess|strategy|tactic|hex|board|card|turn|tower/.test(lower)) {
    suggestedCategory = 'Strategy';
  } else if (/reflex|pong|breakout|runner|dodge|jump|click|speed/.test(lower)) {
    suggestedCategory = 'Reflex';
  } else if (/shader|webgl|three|audio|synth|experiment|sandbox|sim/.test(lower)) {
    suggestedCategory = 'Experimental';
  }

  return { title, description, suggestedCategory };
}

/**
 * Wraps raw HTML content with a safe in-memory storage fallback when running
 * inside a sandboxed iframe without allow-same-origin, preventing SecurityError
 * crashes in standalone HTML5 games that use localStorage for high scores.
 */
export function buildSandboxedSrcDoc(rawHtml: string): string {
  const shim = `<script>(function(){try{var t='__koma_test__';window.localStorage.setItem(t,'1');window.localStorage.removeItem(t);}catch(e){var m={};var s={getItem:function(k){return Object.prototype.hasOwnProperty.call(m,k)?m[k]:null;},setItem:function(k,v){m[k]=String(v);},removeItem:function(k){delete m[k];},clear:function(){m={};},key:function(i){return Object.keys(m)[i]||null;},get length(){return Object.keys(m).length;}};try{Object.defineProperty(window,'localStorage',{value:s,configurable:true});}catch(_){}try{Object.defineProperty(window,'sessionStorage',{value:s,configurable:true});}catch(_){}}})();<\/script>`;

  if (/<head[^>]*>/i.test(rawHtml)) {
    return rawHtml.replace(/<head([^>]*)>/i, `<head$1>${shim}`);
  }
  if (/<html[^>]*>/i.test(rawHtml)) {
    return rawHtml.replace(/<html([^>]*)>/i, `<html$1><head>${shim}</head>`);
  }
  return `<!DOCTYPE html><html><head><meta charset="utf-8">${shim}</head><body>${rawHtml}</body></html>`;
}

export function downloadHtmlFile(fileName: string, htmlContent: string): void {
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = sanitizeFileName(fileName);
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
