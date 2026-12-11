import React, { useEffect, useRef, useState } from 'react';
import { FolderPlus, HardDrive, Upload, X } from 'lucide-react';
import {
  GAME_CATEGORIES,
  GameCategory,
  UploadGameDraft,
} from '../types/game';
import {
  ACCENT_SWATCHES,
  extractHtmlMetadata,
  formatBytes,
  sanitizeFileName,
} from '../lib/htmlUtils';

interface UploadModalProps {
  isOpen: boolean;
  initialFile: File | null;
  repoWritable: boolean;
  onClose: () => void;
  onSaveLocal: (draft: UploadGameDraft) => Promise<void>;
  onSaveToRepo: (draft: UploadGameDraft) => Promise<void>;
}

export const UploadModal: React.FC<UploadModalProps> = ({
  isOpen,
  initialFile,
  repoWritable,
  onClose,
  onSaveLocal,
  onSaveToRepo,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<'file' | 'paste'>('file');
  const [isDragging, setIsDragging] = useState(false);

  const [fileName, setFileName] = useState('');
  const [htmlContent, setHtmlContent] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<GameCategory>('Arcade');
  const [accentColor, setAccentColor] = useState<string>(ACCENT_SWATCHES[0]);

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<'local' | 'repo' | null>(null);

  const loadFile = async (file: File) => {
    setError(null);
    if (!/\.html?$/i.test(file.name) && file.type !== 'text/html') {
      setError('Please select a valid .html or .htm file.');
      return;
    }
    try {
      const text = await file.text();
      if (!text.trim()) {
        setError('The selected HTML file is empty.');
        return;
      }
      const meta = extractHtmlMetadata(text, file.name);
      setFileName(sanitizeFileName(file.name));
      setHtmlContent(text);
      setTitle(meta.title);
      setDescription(meta.description);
      setCategory(meta.suggestedCategory);
      setMode('file');
    } catch {
      setError('Could not read the selected file.');
    }
  };

  useEffect(() => {
    if (isOpen && initialFile) {
      void loadFile(initialFile);
    }
  }, [isOpen, initialFile]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const resetForm = () => {
    setFileName('');
    setHtmlContent('');
    setTitle('');
    setDescription('');
    setCategory('Arcade');
    setAccentColor(ACCENT_SWATCHES[0]);
    setError(null);
  };

  const handleClose = () => {
    if (submitting) return;
    resetForm();
    onClose();
  };

  const buildDraft = (): UploadGameDraft | null => {
    if (!htmlContent.trim()) {
      setError('Please upload an .html file or paste HTML code.');
      return null;
    }
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError('Please enter a game title.');
      return null;
    }
    const resolvedFileName = sanitizeFileName(
      fileName || `${cleanTitle.toLowerCase().replace(/\s+/g, '-')}.html`
    );
    return {
      title: cleanTitle.slice(0, 80),
      description: description.trim().slice(0, 240),
      category,
      fileName: resolvedFileName,
      accentColor,
      htmlContent,
    };
  };

  const handleSaveLocalClick = async () => {
    setError(null);
    const draft = buildDraft();
    if (!draft) return;
    try {
      setSubmitting('local');
      await onSaveLocal(draft);
      resetForm();
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to save game to browser.'
      );
    } finally {
      setSubmitting(null);
    }
  };

  const handleSaveRepoClick = async () => {
    setError(null);
    const draft = buildDraft();
    if (!draft) return;
    try {
      setSubmitting('repo');
      await onSaveToRepo(draft);
      resetForm();
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to save game file to public/games/.'
      );
    } finally {
      setSubmitting(null);
    }
  };

  if (!isOpen) return null;

  const byteSize = htmlContent ? new Blob([htmlContent]).size : 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Upload HTML game"
    >
      <div className="w-full max-w-xl bg-[#12141A] border border-white/[0.1] rounded-xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between">
          <div>
            <h2 className="text-lg font-display font-semibold text-zinc-100">
              Add HTML Game
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              {repoWritable
                ? 'Save directly into public/games/ for GitHub or keep in your browser.'
                : 'Add to your browser library and export manifest.json for GitHub.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close upload modal"
            className="p-2 text-zinc-400 hover:text-zinc-100 rounded-md hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 overflow-y-auto">
          <div className="inline-flex items-center gap-1 p-1 bg-[#0A0B0E] border border-white/[0.06] rounded-lg">
            <button
              type="button"
              onClick={() => setMode('file')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'file'
                  ? 'bg-[#1D202A] text-zinc-100'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Upload .html File
            </button>
            <button
              type="button"
              onClick={() => setMode('paste')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'paste'
                  ? 'bg-[#1D202A] text-zinc-100'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Paste HTML Source
            </button>
          </div>

          {mode === 'file' ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                setIsDragging(false);
              }}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const f = e.dataTransfer.files?.[0];
                if (f) void loadFile(f);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`border border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer ${
                isDragging
                  ? 'border-[#FF4D2D] bg-[#FF4D2D]/5'
                  : 'border-white/15 bg-[#0A0B0E] hover:border-white/30'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".html,.htm,text/html"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void loadFile(f);
                  e.target.value = '';
                }}
                className="hidden"
              />
              <Upload className="w-5 h-5 text-zinc-400 mx-auto mb-2" />
              {fileName ? (
                <div className="space-y-1">
                  <p className="text-sm font-medium text-zinc-100 font-mono">
                    {fileName}
                  </p>
                  <p className="text-xs text-zinc-400 font-mono">
                    {formatBytes(byteSize)} · Click to replace file
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  <p className="text-sm font-medium text-zinc-200">
                    Choose an .html file or drag it here
                  </p>
                  <p className="text-xs text-zinc-500">
                    Supports HTML5 Canvas, WebGL, SVG, CSS & inline JavaScript
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <label
                htmlFor="paste-html"
                className="block text-xs font-medium text-zinc-300"
              >
                HTML Source
              </label>
              <textarea
                id="paste-html"
                rows={5}
                value={htmlContent}
                onChange={(e) => {
                  const val = e.target.value;
                  setHtmlContent(val);
                  if (!title && val.includes('<title>')) {
                    const meta = extractHtmlMetadata(val, 'custom-game.html');
                    setTitle(meta.title);
                  }
                }}
                placeholder="<!DOCTYPE html><html>...</html>"
                className="w-full rounded-lg bg-[#0A0B0E] border border-white/[0.1] px-3 py-2.5 text-xs font-mono text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-[#FF4D2D]"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="game-title"
                className="block text-xs font-medium text-zinc-300"
              >
                Title
              </label>
              <input
                id="game-title"
                type="text"
                maxLength={80}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Orbit Runner"
                className="w-full rounded-lg bg-[#0A0B0E] border border-white/[0.1] px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[#FF4D2D]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="game-category"
                className="block text-xs font-medium text-zinc-300"
              >
                Category
              </label>
              <select
                id="game-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as GameCategory)}
                className="w-full rounded-lg bg-[#0A0B0E] border border-white/[0.1] px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-[#FF4D2D]"
              >
                {GAME_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="game-desc"
              className="block text-xs font-medium text-zinc-300"
            >
              Description (optional)
            </label>
            <input
              id="game-desc"
              type="text"
              maxLength={240}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief controls or premise"
              className="w-full rounded-lg bg-[#0A0B0E] border border-white/[0.1] px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[#FF4D2D]"
            />
          </div>

          <div className="space-y-1.5 pt-1">
            <span className="block text-xs font-medium text-zinc-300">
              Cover Accent
            </span>
            <div className="flex items-center gap-2">
              {ACCENT_SWATCHES.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => setAccentColor(swatch)}
                  aria-label={`Select accent color ${swatch}`}
                  className={`w-6 h-6 rounded-full cursor-pointer transition-transform ${
                    accentColor === swatch
                      ? 'ring-2 ring-white ring-offset-2 ring-offset-[#12141A] scale-110'
                      : 'opacity-75 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: swatch }}
                />
              ))}
            </div>
          </div>

          {error && (
            <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">
              {error}
            </p>
          )}
        </div>

        <div className="px-6 py-4 bg-[#0E1015] border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
          {repoWritable ? (
            <>
              <button
                type="button"
                disabled={submitting !== null}
                onClick={() => void handleSaveLocalClick()}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-white/[0.12] text-xs font-medium text-zinc-200 hover:bg-white/[0.06] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                <HardDrive className="w-3.5 h-3.5" />
                <span>
                  {submitting === 'local' ? 'Saving...' : 'Browser Only'}
                </span>
              </button>
              <button
                type="button"
                disabled={submitting !== null}
                onClick={() => void handleSaveRepoClick()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FF4D2D] text-white text-sm font-medium hover:bg-[#E64225] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                <FolderPlus className="w-4 h-4" />
                <span>
                  {submitting === 'repo' ? 'Writing File...' : 'Save to Repo'}
                </span>
              </button>
            </>
          ) : (
            <div className="w-full flex items-center justify-end">
              <button
                type="button"
                disabled={submitting !== null}
                onClick={() => void handleSaveLocalClick()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FF4D2D] text-white text-sm font-medium hover:bg-[#E64225] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                <HardDrive className="w-4 h-4" />
                <span>
                  {submitting === 'local' ? 'Saving...' : 'Add to Browser'}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
