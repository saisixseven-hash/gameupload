import React, { useState } from 'react';
import { Download, FolderPlus, Play, Trash2 } from 'lucide-react';
import { GameItem } from '../types/game';
import { formatBytes } from '../lib/htmlUtils';

interface GameCardProps {
  game: GameItem;
  canManage: boolean;
  repoWritable: boolean;
  onPlay: (game: GameItem) => void;
  onDownload: (game: GameItem) => void;
  onDelete: (game: GameItem) => void;
  onPromoteToRepo?: (game: GameItem) => void;
}

function hashTitle(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

const GenerativeCover: React.FC<{ title: string; accentColor: string }> = ({
  title,
  accentColor,
}) => {
  const seed = hashTitle(title);
  const cx = 140 + (seed % 120);
  const cy = 90 + ((seed >> 4) % 80);
  const r = 42 + ((seed >> 8) % 36);
  const rot = (seed % 90) - 45;

  return (
    <svg
      viewBox="0 0 400 300"
      className="w-full h-full object-cover bg-[#101218]"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id={`grid-${seed}`}
          width="32"
          height="32"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 32 0 L 0 0 0 32"
            fill="none"
            stroke="rgba(255,255,255,0.04)"
            strokeWidth="1"
          />
        </pattern>
      </defs>
      <rect width="400" height="300" fill={`url(#grid-${seed})`} />
      <g transform={`translate(${cx}, ${cy}) rotate(${rot})`}>
        <rect
          x={-r}
          y={-r}
          width={r * 2}
          height={r * 2}
          fill="none"
          stroke="rgba(255,255,255,0.14)"
          strokeWidth="1.5"
        />
        <circle
          cx={r * 0.45}
          cy={-r * 0.25}
          r={r * 0.55}
          fill={accentColor}
          fillOpacity="0.18"
          stroke={accentColor}
          strokeWidth="1.5"
        />
        <line
          x1={-r * 1.3}
          y1={0}
          x2={r * 1.3}
          y2={0}
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1"
        />
      </g>
    </svg>
  );
};

export const GameCard: React.FC<GameCardProps> = ({
  game,
  canManage,
  repoWritable,
  onPlay,
  onDownload,
  onDelete,
  onPromoteToRepo,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const sourceLabel =
    game.source === 'curated'
      ? 'Original'
      : game.source === 'repo'
      ? 'Repo File'
      : 'Browser';

  return (
    <article className="group bg-[#12141A] border border-white/[0.08] rounded-xl overflow-hidden flex flex-col transition-colors duration-150 hover:border-white/20">
      <button
        type="button"
        onClick={() => onPlay(game)}
        aria-label={`Play ${game.title}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#0E1015] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FF4D2D]"
      >
        {game.coverImage && !imgFailed ? (
          <img
            src={game.coverImage}
            alt={`${game.title} cover artwork`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full transition-transform duration-300 ease-out group-hover:scale-[1.03]">
            <GenerativeCover
              title={game.title}
              accentColor={game.accentColor}
            />
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent opacity-60 group-hover:opacity-90 transition-opacity duration-150" />
        <div className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-100 text-zinc-950 text-xs font-semibold opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-150">
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>Play</span>
        </div>
      </button>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-base font-display font-semibold text-zinc-100 truncate">
              {game.title}
            </h3>
          </div>

          <div className="flex items-center gap-2 text-xs text-zinc-500 font-mono">
            <span>{game.category}</span>
            <span aria-hidden="true">·</span>
            <span>{formatBytes(game.byteSize)}</span>
            <span aria-hidden="true">·</span>
            <span>{sourceLabel}</span>
          </div>

          <p className="text-sm text-zinc-400 leading-relaxed line-clamp-2 pt-1">
            {game.description || `Standalone HTML5 file (${game.fileName}).`}
          </p>
        </div>

        <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onPlay(game)}
            className="text-xs font-medium text-zinc-200 hover:text-white transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D2D] rounded-sm"
          >
            Launch Game
          </button>

          <div className="flex items-center gap-1">
            {game.source === 'local' && repoWritable && onPromoteToRepo && (
              <button
                type="button"
                onClick={() => onPromoteToRepo(game)}
                title="Save to public/games/"
                aria-label={`Save ${game.title} to repository folder`}
                className="p-2 text-zinc-400 hover:text-zinc-100 rounded-md hover:bg-white/[0.05] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D2D]"
              >
                <FolderPlus className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onDownload(game)}
              title="Download .html file"
              aria-label={`Download ${game.fileName}`}
              className="p-2 text-zinc-400 hover:text-zinc-100 rounded-md hover:bg-white/[0.05] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D2D]"
            >
              <Download className="w-4 h-4" />
            </button>
            {canManage && (
              <button
                type="button"
                onClick={() => onDelete(game)}
                title="Remove game"
                aria-label={`Delete ${game.title}`}
                className="p-2 text-zinc-400 hover:text-rose-400 rounded-md hover:bg-white/[0.05] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D2D]"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
