import React, { useEffect, useState } from 'react';
import { Check, Download, Share2, X } from 'lucide-react';
import { StoryNode } from '../data/storyData';
import { renderKeepsakePostcard } from '../utils/postcardGenerator';

interface PostcardModalProps {
  endingNode: StoryNode;
  history: string[];
  collectedKeepsakes: string[];
  unlockedEndings: string[];
  initialDark: boolean;
  familyReaders?: string[];
  onClose: () => void;
  onShareRecorded?: () => void;
}

export const PostcardModal: React.FC<PostcardModalProps> = ({
  endingNode,
  history,
  collectedKeepsakes,
  unlockedEndings,
  initialDark,
  familyReaders,
  onClose,
  onShareRecorded,
}) => {
  const [postcardTheme, setPostcardTheme] = useState<'cream' | 'midnight'>(
    initialDark ? 'midnight' : 'cream'
  );
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [rendering, setRendering] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [downloaded, setDownloaded] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    let active = true;
    setRendering(true);
    setErrorMsg(null);
    setDownloaded(false);

    renderKeepsakePostcard({
      endingNode,
      history,
      collectedKeepsakes,
      unlockedEndings,
      theme: postcardTheme,
      familyReaders,
    })
      .then((canvas) => {
        if (!active) return;
        setPreviewUrl(canvas.toDataURL('image/png'));
        setRendering(false);
      })
      .catch(() => {
        if (!active) return;
        setErrorMsg('Unable to render postcard preview in this browser.');
        setRendering(false);
      });

    return () => {
      active = false;
    };
  }, [endingNode, history, collectedKeepsakes, unlockedEndings, postcardTheme, familyReaders]);

  const fileName = `magical-ride-${endingNode.id}-postcard.png`;

  const handleDownload = () => {
    if (!previewUrl) return;
    const link = document.createElement('a');
    link.href = previewUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2500);
  };

  const canShareFiles =
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function';

  const handleNativeFileShare = async () => {
    if (!previewUrl || !canShareFiles) return;
    try {
      const response = await fetch(previewUrl);
      const blob = await response.blob();
      const file = new File([blob], fileName, { type: 'image/png' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `The Magical Ride — ${endingNode.endingTitle ?? endingNode.title}`,
          text: `My journey through “The Magical Ride to the Christmas Market” (${unlockedEndings.length}/5 endings discovered).`,
          files: [file],
        });
        onShareRecorded?.();
      } else {
        handleDownload();
      }
    } catch {
      // User dismissed native share sheet or sharing not permitted
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="postcard-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-stone-950/70 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl rounded-xl border border-stone-200 dark:border-slate-700 bg-[#FBF9F5] dark:bg-[#141C25] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-stone-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-widest text-red-800 dark:text-red-400">
              {endingNode.endingNumber ?? 'Story Ending'}
            </p>
            <h2
              id="postcard-modal-title"
              className="font-[family-name:var(--font-display)] text-lg sm:text-xl font-semibold text-stone-900 dark:text-stone-100"
            >
              Your Keepsake Postcard
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center p-0.5 rounded-lg border border-stone-200 dark:border-slate-700 bg-stone-100 dark:bg-slate-800 text-xs">
              <button
                type="button"
                onClick={() => setPostcardTheme('cream')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  postcardTheme === 'cream'
                    ? 'bg-white dark:bg-slate-900 text-stone-900 dark:text-stone-100 shadow-xs'
                    : 'text-stone-600 dark:text-stone-300'
                }`}
              >
                Archival Paper
              </button>
              <button
                type="button"
                onClick={() => setPostcardTheme('midnight')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  postcardTheme === 'midnight'
                    ? 'bg-white dark:bg-slate-900 text-stone-900 dark:text-stone-100 shadow-xs'
                    : 'text-stone-600 dark:text-stone-300'
                }`}
              >
                Midnight Sky
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close postcard dialog"
              className="p-2 rounded-lg text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 hover:bg-stone-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6 bg-stone-100/70 dark:bg-[#0E141B]/70">
          {rendering ? (
            <div className="aspect-[1400/940] w-full rounded-lg border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-center text-sm text-stone-500 dark:text-stone-400">
              Composing your keepsake postcard…
            </div>
          ) : errorMsg ? (
            <div className="aspect-[1400/940] w-full rounded-lg border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-center text-sm text-red-800 dark:text-red-400 p-6 text-center">
              {errorMsg}
            </div>
          ) : (
            previewUrl && (
              <img
                src={previewUrl}
                alt={`Keepsake postcard for ${endingNode.endingTitle ?? endingNode.title}`}
                className="w-full h-auto rounded-lg border border-stone-200 dark:border-slate-800 shadow-md"
              />
            )
          )}
        </div>

        <div className="px-5 py-4 border-t border-stone-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Save this PNG postcard to post on Facebook, Instagram, or WhatsApp.
          </p>

          <div className="flex flex-wrap items-center gap-2.5">
            {canShareFiles && previewUrl && (
              <button
                type="button"
                onClick={() => void handleNativeFileShare()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-stone-800 dark:text-stone-200 hover:border-stone-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Share Image</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleDownload}
              disabled={!previewUrl || rendering}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-800 hover:bg-red-900 dark:bg-red-700 dark:hover:bg-red-600 text-stone-50 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            >
              {downloaded ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Postcard Downloaded</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Download Postcard (.png)</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
