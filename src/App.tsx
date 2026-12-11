/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { GameCategory, GameItem, UploadGameDraft } from './types/game';
import {
  buildManifestJson,
  checkRepoWritable,
  deleteGameFromRepo,
  fetchRepoGameHtml,
  listRepoGames,
  saveGameToRepo,
} from './lib/repoGamesClient';
import {
  deleteLocalGame,
  listLocalGames,
  saveLocalGame,
} from './lib/localGamesDb';
import { downloadHtmlFile } from './lib/htmlUtils';
import { Navbar, ScopeFilter } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { LibraryToolbar } from './components/LibraryToolbar';
import { GameCard } from './components/GameCard';
import { GamePlayerModal } from './components/GamePlayerModal';
import { UploadModal } from './components/UploadModal';
import { GuideSection } from './components/GuideSection';

export default function App() {
  const [repoGames, setRepoGames] = useState<GameItem[]>([]);
  const [localGames, setLocalGames] = useState<GameItem[]>([]);
  const [repoWritable, setRepoWritable] = useState(false);
  const [loadingRepo, setLoadingRepo] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  const [scope, setScope] = useState<ScopeFilter>('all');
  const [selectedCategory, setSelectedCategory] = useState<'All' | GameCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [activeGame, setActiveGame] = useState<GameItem | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [gameToDelete, setGameToDelete] = useState<GameItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const refreshRepo = useCallback(async () => {
    setLoadingRepo(true);
    try {
      const [writable, items] = await Promise.all([
        checkRepoWritable(),
        listRepoGames(),
      ]);
      setRepoWritable(writable);
      setRepoGames(items);
    } catch (err) {
      setNotice(
        err instanceof Error ? err.message : 'Unable to load games manifest.'
      );
    } finally {
      setLoadingRepo(false);
    }
  }, []);

  useEffect(() => {
    void refreshRepo();
    void listLocalGames().then(setLocalGames);
  }, [refreshRepo]);

  const handleFileSelected = (file: File) => {
    setPendingFile(file);
    setUploadOpen(true);
  };

  const handleSaveLocal = async (draft: UploadGameDraft) => {
    const now = Date.now();
    const byteSize = new Blob([draft.htmlContent]).size;
    const newGame: GameItem = {
      id: `local_${now}_${Math.random().toString(36).slice(2, 7)}`,
      title: draft.title,
      description: draft.description,
      category: draft.category,
      fileName: draft.fileName,
      byteSize,
      accentColor: draft.accentColor,
      source: 'local',
      createdAtMs: now,
      htmlContent: draft.htmlContent,
    };
    await saveLocalGame(newGame);
    setLocalGames((prev) => [newGame, ...prev]);
    setScope('all');
    setSelectedCategory('All');
    setActiveGame(newGame);
  };

  const handleSaveToRepo = async (draft: UploadGameDraft) => {
    const saved = await saveGameToRepo(draft);
    setRepoGames((prev) => [saved, ...prev]);
    setScope('all');
    setSelectedCategory('All');
    setNotice(`Saved public/games/${saved.fileName} and updated manifest.json.`);
    setActiveGame(saved);
  };

  const handlePromoteLocalToRepo = async (game: GameItem) => {
    if (!repoWritable || !game.htmlContent) return;
    try {
      const saved = await saveGameToRepo({
        title: game.title,
        description: game.description,
        category: game.category,
        fileName: game.fileName,
        accentColor: game.accentColor,
        htmlContent: game.htmlContent,
      });
      await deleteLocalGame(game.id);
      setLocalGames((prev) => prev.filter((g) => g.id !== game.id));
      setRepoGames((prev) => [saved, ...prev]);
      setNotice(`Saved public/games/${saved.fileName} and updated manifest.json.`);
    } catch (err) {
      setNotice(
        err instanceof Error
          ? err.message
          : 'Could not save game file to public/games/.'
      );
    }
  };

  const handleDownloadGame = async (game: GameItem, resolvedHtml?: string) => {
    try {
      const content =
        resolvedHtml ||
        game.htmlContent ||
        (await fetchRepoGameHtml(game.fileName));
      if (content) {
        downloadHtmlFile(game.fileName, content);
      }
    } catch (err) {
      setNotice(
        err instanceof Error ? err.message : 'Failed to export HTML file.'
      );
    }
  };

  const handleExportManifest = () => {
    const json = buildManifestJson([...localGames, ...repoGames]);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'manifest.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const confirmDeleteGame = async () => {
    if (!gameToDelete) return;
    setDeleting(true);
    try {
      if (gameToDelete.source === 'local') {
        await deleteLocalGame(gameToDelete.id);
        setLocalGames((prev) => prev.filter((g) => g.id !== gameToDelete.id));
      } else if (gameToDelete.source === 'repo') {
        await deleteGameFromRepo(gameToDelete.id);
        setRepoGames((prev) => prev.filter((g) => g.id !== gameToDelete.id));
      }
      if (activeGame?.id === gameToDelete.id) {
        setActiveGame(null);
      }
      setGameToDelete(null);
    } catch (err) {
      setNotice(
        err instanceof Error ? err.message : 'Unable to delete game.'
      );
    } finally {
      setDeleting(false);
    }
  };

  const allGames = useMemo(() => {
    const originals = repoGames.filter((g) => g.source === 'curated');
    const repoUploaded = repoGames.filter((g) => g.source === 'repo');
    const uploaded = [...localGames, ...repoUploaded].sort(
      (a, b) => b.createdAtMs - a.createdAtMs
    );
    return [...uploaded, ...originals];
  }, [localGames, repoGames]);

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allGames.filter((game) => {
      if (scope === 'originals' && game.source !== 'curated') return false;
      if (scope === 'uploaded' && game.source === 'curated') return false;
      if (selectedCategory !== 'All' && game.category !== selectedCategory) {
        return false;
      }
      if (q) {
        const hay = `${game.title} ${game.description} ${game.fileName} ${game.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allGames, scope, selectedCategory, searchQuery]);

  const uploadedCount =
    localGames.length + repoGames.filter((g) => g.source === 'repo').length;

  const featuredGame =
    allGames.find((g) => g.id === 'repo_vector_drift') || allGames[0] || null;

  return (
    <div className="min-h-screen bg-[#0A0B0E] text-zinc-100 flex flex-col">
      <Navbar
        activeScope={scope}
        onSelectScope={setScope}
        onOpenUpload={() => {
          setPendingFile(null);
          setUploadOpen(true);
        }}
      />

      <main className="flex-1">
        <HeroSection
          totalGamesCount={allGames.length}
          uploadedGamesCount={uploadedCount}
          onPlayFeatured={() => {
            if (featuredGame) setActiveGame(featuredGame);
          }}
          onFileSelected={handleFileSelected}
          onBrowseLibrary={() =>
            document.getElementById('library')?.scrollIntoView({ behavior: 'smooth' })
          }
        />

        <section
          id="library"
          className="max-w-7xl mx-auto px-6 py-10 space-y-8"
        >
          <LibraryToolbar
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            scope={scope}
            onSelectScope={setScope}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onExportManifest={handleExportManifest}
          />

          {notice && (
            <div className="flex items-center justify-between gap-4 px-4 py-3 rounded-lg bg-[#12141A] border border-white/10 text-xs text-zinc-300">
              <span>{notice}</span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                className="text-zinc-400 hover:text-zinc-100 cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {loadingRepo && allGames.length === 0 ? (
            <div className="py-16 text-center text-sm text-zinc-500 font-mono">
              Loading games...
            </div>
          ) : filteredGames.length === 0 ? (
            <div className="py-16 px-6 rounded-xl border border-white/[0.08] bg-[#12141A] text-center space-y-4">
              <p className="text-base font-display font-medium text-zinc-200">
                No games match this filter
              </p>
              <p className="text-sm text-zinc-400 max-w-md mx-auto">
                {scope === 'uploaded'
                  ? 'Upload an .html game file to add it to public/games/ or your browser library.'
                  : 'Try clearing your search or switching back to all categories.'}
              </p>
              <div className="flex items-center justify-center gap-3 pt-1">
                {scope === 'uploaded' ? (
                  <button
                    type="button"
                    onClick={() => {
                      setPendingFile(null);
                      setUploadOpen(true);
                    }}
                    className="px-4 py-2 text-xs font-medium rounded-lg bg-[#FF4D2D] text-white hover:bg-[#E64225] transition-colors cursor-pointer"
                  >
                    Upload HTML
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setScope('all');
                      setSelectedCategory('All');
                      setSearchQuery('');
                    }}
                    className="px-4 py-2 text-xs font-medium rounded-lg bg-zinc-100 text-zinc-950 hover:bg-white transition-colors cursor-pointer"
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredGames.map((game) => {
                const canManage =
                  game.source === 'local' ||
                  (game.source === 'repo' && repoWritable);

                return (
                  <GameCard
                    key={game.id}
                    game={game}
                    canManage={canManage}
                    repoWritable={repoWritable}
                    onPlay={setActiveGame}
                    onDownload={(g) => void handleDownloadGame(g)}
                    onDelete={setGameToDelete}
                    onPromoteToRepo={
                      game.source === 'local'
                        ? (g) => void handlePromoteLocalToRepo(g)
                        : undefined
                    }
                  />
                );
              })}
            </div>
          )}
        </section>

        <GuideSection />
      </main>

      <footer className="border-t border-white/[0.08] py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <span>KOMA · Minimalist HTML5 Game Arcade</span>
          <span>Local files in public/games/</span>
        </div>
      </footer>

      <GamePlayerModal
        game={activeGame}
        onClose={() => setActiveGame(null)}
        onDownload={(g, html) => void handleDownloadGame(g, html)}
      />

      <UploadModal
        isOpen={uploadOpen}
        initialFile={pendingFile}
        repoWritable={repoWritable}
        onClose={() => {
          setUploadOpen(false);
          setPendingFile(null);
        }}
        onSaveLocal={handleSaveLocal}
        onSaveToRepo={handleSaveToRepo}
      />

      {gameToDelete && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm delete game"
        >
          <div className="max-w-sm w-full bg-[#12141A] border border-white/[0.1] rounded-xl p-6 space-y-4">
            <h3 className="text-lg font-display font-semibold text-zinc-100">
              Remove {gameToDelete.title}?
            </h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              {gameToDelete.source === 'repo'
                ? `This deletes public/games/${gameToDelete.fileName} and updates manifest.json.`
                : 'This removes the game from your local browser library.'}
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setGameToDelete(null)}
                className="px-4 py-2 text-xs font-medium rounded-lg border border-white/[0.12] text-zinc-300 hover:bg-white/[0.06] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void confirmDeleteGame()}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-rose-600 text-white hover:bg-rose-500 disabled:opacity-50 transition-colors cursor-pointer"
              >
                {deleting ? 'Removing...' : 'Remove'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
