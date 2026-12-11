import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  Maximize2,
  Minimize2,
  RotateCcw,
  X,
} from 'lucide-react';
import { GameItem } from '../types/game';
import { buildSandboxedSrcDoc, formatBytes } from '../lib/htmlUtils';
import { fetchRepoGameHtml } from '../lib/repoGamesClient';

interface GamePlayerModalProps {
  game: GameItem | null;
  onClose: () => void;
  onDownload: (game: GameItem, resolvedHtml?: string) => void;
}

export const GamePlayerModal: React.FC<GamePlayerModalProps> = ({
  game,
  onClose,
  onDownload,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [html, setHtml] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (!game) {
      setHtml('');
      setError(null);
      return;
    }

    let cancelled = false;
    setError(null);

    if (game.htmlContent) {
      setHtml(game.htmlContent);
      setLoading(false);
    } else {
      setLoading(true);
      fetchRepoGameHtml(game.fileName)
        .then((fetched) => {
          if (!cancelled) {
            setHtml(fetched);
            setLoading(false);
          }
        })
        .catch((err) => {
          if (!cancelled) {
            setError(
              err instanceof Error
                ? err.message
                : 'Failed to load HTML game file.'
            );
            setLoading(false);
          }
        });
    }

    return () => {
      cancelled = true;
    };
  }, [game]);

  useEffect(() => {
    if (!game) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.fullscreenElement) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [game, onClose]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const sandboxedSrcDoc = useMemo(() => {
    if (!html) return '';
    return buildSandboxedSrcDoc(html);
  }, [html]);

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // ignore fullscreen errors in restricted iframes
    }
  };

  if (!game) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-0 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={`Playing ${game.title}`}
    >
      <div
        ref={containerRef}
        className="w-full h-full sm:max-w-6xl sm:h-[88vh] bg-[#0C0D11] border border-white/[0.1] sm:rounded-xl overflow-hidden flex flex-col"
      >
        <div className="h-14 px-4 sm:px-5 bg-[#12141A] border-b border-white/[0.08] flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0 flex items-baseline gap-3">
            <h2 className="text-base font-display font-semibold text-zinc-100 truncate">
              {game.title}
            </h2>
            <span className="hidden sm:inline text-xs font-mono text-zinc-500 whitespace-nowrap">
              {game.category} · {formatBytes(game.byteSize)}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setReloadNonce((n) => n + 1);
                setTimeout(() => iframeRef.current?.focus(), 60);
              }}
              title="Restart game"
              aria-label="Restart game"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-zinc-300 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D2D]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Restart</span>
            </button>

            <button
              type="button"
              onClick={() => onDownload(game, html || game.htmlContent)}
              disabled={!html}
              title="Download .html"
              aria-label="Download HTML file"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-zinc-300 hover:text-white hover:bg-white/[0.06] disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D2D]"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export</span>
            </button>

            <button
              type="button"
              onClick={handleToggleFullscreen}
              title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
              className="p-2 rounded-md text-zinc-300 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D2D]"
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              title="Close player"
              aria-label="Close player"
              className="p-2 rounded-md text-zinc-300 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D2D]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="relative flex-1 bg-[#090A0D]">
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center text-sm text-zinc-400 font-mono">
              Loading HTML file...
            </div>
          )}

          {error && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center space-y-3">
              <p className="text-sm text-rose-400 max-w-md">{error}</p>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-white/10 text-zinc-100 hover:bg-white/15 transition-colors cursor-pointer"
              >
                Back to Library
              </button>
            </div>
          )}

          {!loading && !error && sandboxedSrcDoc && (
            <iframe
              key={`${game.id}-${reloadNonce}`}
              ref={iframeRef}
              title={game.title}
              srcDoc={sandboxedSrcDoc}
              sandbox="allow-scripts allow-pointer-lock"
              onLoad={() => iframeRef.current?.focus()}
              className="w-full h-full border-0 block bg-[#090A0D]"
            />
          )}
        </div>
      </div>
    </div>
  );
};
