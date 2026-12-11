import React, { useRef, useState } from 'react';
import { ArrowUpRight, Play, Upload } from 'lucide-react';

interface HeroSectionProps {
  totalGamesCount: number;
  uploadedGamesCount: number;
  onPlayFeatured: () => void;
  onFileSelected: (file: File) => void;
  onBrowseLibrary: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  totalGamesCount,
  uploadedGamesCount,
  onPlayFeatured,
  onFileSelected,
  onBrowseLibrary,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      onFileSelected(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelected(file);
      e.target.value = '';
    }
  };

  return (
    <section id="top" className="max-w-7xl mx-auto px-6 pt-12 pb-14 md:pt-16 md:pb-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left column: Focal editorial anchor */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-8 py-2">
          <div className="space-y-5">
            <p className="text-xs font-mono text-zinc-400 tracking-wide">
              HTML5 Arcade · {totalGamesCount} Playable · {uploadedGamesCount} Uploaded
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-display font-semibold tracking-tight leading-[1.06] text-zinc-100 [text-wrap:balance] max-w-2xl">
              A quiet arcade for standalone HTML games.
            </h1>
            <p className="text-base sm:text-lg text-zinc-400 leading-relaxed max-w-xl">
              Play minimalist browser originals instantly or drop any self-contained{' '}
              <code className="font-mono text-sm text-zinc-200">.html</code> file to host and launch it inside an isolated canvas player.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-2">
            <button
              type="button"
              onClick={onPlayFeatured}
              className="inline-flex items-center gap-2.5 px-5 py-3 rounded-lg bg-zinc-100 text-zinc-950 font-medium text-sm hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D2D]"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Play Vector Drift</span>
            </button>
            <button
              type="button"
              onClick={onBrowseLibrary}
              className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-medium text-zinc-400 hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D2D] rounded-md"
            >
              <span>Browse Library</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right column: Interactive HTML Dropzone */}
        <div className="lg:col-span-5 flex">
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            role="button"
            tabIndex={0}
            aria-label="Upload an HTML game file"
            className={`w-full lg:h-full min-h-[260px] rounded-xl border p-8 flex flex-col justify-between transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D2D] ${
              isDragging
                ? 'bg-[#181B23] border-[#FF4D2D]'
                : 'bg-[#12141A] border-white/[0.08] hover:border-white/20'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".html,.htm,text/html"
              onChange={handleFileChange}
              className="hidden"
            />

            <div className="flex items-start justify-between gap-4">
              <div className="w-11 h-11 rounded-lg bg-[#1A1D26] border border-white/[0.08] flex items-center justify-center text-zinc-200">
                <Upload className="w-5 h-5" />
              </div>
              <span className="font-mono text-xs text-zinc-500">
                .html / .htm
              </span>
            </div>

            <div className="space-y-2 my-6">
              <h2 className="text-lg font-display font-medium text-zinc-100">
                {isDragging ? 'Release to add game' : 'Drop an HTML file here'}
              </h2>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Click to choose a file from your device. Titles and metadata are parsed automatically.
              </p>
            </div>

            <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between text-xs text-zinc-500 font-mono">
              <span>Sandboxed Player</span>
              <span>public/games/ + Browser</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
