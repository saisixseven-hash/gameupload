import React from 'react';

export type ScopeFilter = 'all' | 'originals' | 'uploaded';

interface NavbarProps {
  activeScope: ScopeFilter;
  onSelectScope: (scope: ScopeFilter) => void;
  onOpenUpload: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeScope,
  onSelectScope,
  onOpenUpload,
}) => {
  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    scope?: ScopeFilter
  ) => {
    if (scope) {
      e.preventDefault();
      onSelectScope(scope);
      document.getElementById('library')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-[#0A0B0E]/90 backdrop-blur-md border-b border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="text-xl font-display font-bold tracking-tight text-zinc-100 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D2D] rounded-sm"
        >
          KOMA
        </a>

        {/* Zone 2: 4 clean single-line text nav links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-400"
        >
          <a
            href="#library"
            onClick={(e) => handleNavClick(e, 'all')}
            className={`py-1 border-b transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D2D] ${
              activeScope === 'all'
                ? 'text-zinc-100 border-zinc-100'
                : 'border-transparent hover:text-zinc-100 hover:border-zinc-600'
            }`}
          >
            Library
          </a>
          <a
            href="#library"
            onClick={(e) => handleNavClick(e, 'originals')}
            className={`py-1 border-b transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D2D] ${
              activeScope === 'originals'
                ? 'text-zinc-100 border-zinc-100'
                : 'border-transparent hover:text-zinc-100 hover:border-zinc-600'
            }`}
          >
            Originals
          </a>
          <a
            href="#library"
            onClick={(e) => handleNavClick(e, 'uploaded')}
            className={`py-1 border-b transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D2D] ${
              activeScope === 'uploaded'
                ? 'text-zinc-100 border-zinc-100'
                : 'border-transparent hover:text-zinc-100 hover:border-zinc-600'
            }`}
          >
            Uploaded
          </a>
          <a
            href="#guide"
            className="py-1 border-b border-transparent hover:text-zinc-100 hover:border-zinc-600 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D2D]"
          >
            Guide
          </a>
        </nav>

        {/* Zone 3: 1 primary CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenUpload}
            className="px-4 py-2 text-sm font-medium rounded-lg bg-[#FF4D2D] text-white hover:bg-[#E64225] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            Upload HTML
          </button>
        </div>
      </div>
    </header>
  );
};
