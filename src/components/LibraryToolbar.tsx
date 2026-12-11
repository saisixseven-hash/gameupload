import React from 'react';
import { FileCode2, Search } from 'lucide-react';
import { GAME_CATEGORIES, GameCategory } from '../types/game';
import { ScopeFilter } from './Navbar';

interface LibraryToolbarProps {
  selectedCategory: 'All' | GameCategory;
  onSelectCategory: (cat: 'All' | GameCategory) => void;
  scope: ScopeFilter;
  onSelectScope: (scope: ScopeFilter) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onExportManifest: () => void;
}

export const LibraryToolbar: React.FC<LibraryToolbarProps> = ({
  selectedCategory,
  onSelectCategory,
  scope,
  onSelectScope,
  searchQuery,
  onSearchChange,
  onExportManifest,
}) => {
  const categories: ('All' | GameCategory)[] = ['All', ...GAME_CATEGORIES];

  return (
    <div className="space-y-5 pb-8 border-b border-white/[0.08]">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-display font-semibold tracking-tight text-zinc-100">
            Game Library
          </h2>

          <div className="inline-flex items-center gap-1 p-1 bg-[#12141A] border border-white/[0.08] rounded-lg">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'originals', label: 'Originals' },
                { id: 'uploaded', label: 'Uploaded' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectScope(item.id)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  scope === item.id
                    ? 'bg-zinc-100 text-zinc-950'
                    : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search games..."
              aria-label="Search games"
              className="w-52 sm:w-60 pl-8 pr-3 py-1.5 text-xs rounded-lg bg-[#12141A] border border-white/[0.08] text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-white/25"
            />
          </div>

          <button
            type="button"
            onClick={onExportManifest}
            title="Download manifest.json for public/games/"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/[0.1] bg-[#12141A] text-xs font-medium text-zinc-200 hover:bg-white/[0.06] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileCode2 className="w-3.5 h-3.5" />
            <span>Export manifest.json</span>
          </button>
        </div>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => onSelectCategory(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === cat
                ? 'bg-[#FF4D2D] text-white'
                : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>
    </div>
  );
};
