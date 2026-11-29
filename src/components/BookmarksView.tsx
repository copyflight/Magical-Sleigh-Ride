import React from 'react';
import { ArrowRight, Bookmark, BookmarkX, Compass } from 'lucide-react';
import { getNodeImagePlate, STORY_NODES } from '../data/storyData';

export interface StoryBookmark {
  nodeId: string;
  savedAt: string;
  history?: string[];
}

interface BookmarksViewProps {
  bookmarks: StoryBookmark[];
  currentNodeId: string;
  onJumpToBookmark: (bookmark: StoryBookmark) => void;
  onRemoveBookmark: (nodeId: string) => void;
  onBackToStory: () => void;
  onOpenMap: () => void;
}

function formatSavedDate(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return 'Saved';
    return d.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return 'Saved';
  }
}

export const BookmarksView: React.FC<BookmarksViewProps> = ({
  bookmarks,
  currentNodeId,
  onJumpToBookmark,
  onRemoveBookmark,
  onBackToStory,
  onOpenMap,
}) => {
  const validBookmarks = bookmarks.filter((b) => Boolean(STORY_NODES[b.nodeId]));

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 lg:py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-stone-200 dark:border-slate-800">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-red-800 dark:text-red-400">
            Saved Reading Locations
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-semibold text-stone-900 dark:text-stone-50">
            Bookmarks
          </h1>
          <p className="mt-2 text-sm sm:text-base text-stone-600 dark:text-stone-300 max-w-2xl">
            Return directly to any scene you have marked along the route between Conway and the
            Nuremberg Christkindlesmarkt.
          </p>
        </div>

        <p className="text-xs text-stone-500 dark:text-stone-400 tabular-nums shrink-0">
          Saved Scenes:{' '}
          <strong className="font-semibold text-stone-900 dark:text-stone-100">
            {validBookmarks.length}
          </strong>
        </p>
      </div>

      {validBookmarks.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-stone-300 dark:border-slate-700 bg-stone-100/40 dark:bg-slate-900/30 p-8 sm:p-12 text-center max-w-2xl mx-auto">
          <div className="mx-auto w-11 h-11 rounded-full bg-stone-200/70 dark:bg-slate-800 flex items-center justify-center text-stone-600 dark:text-stone-300">
            <Bookmark className="w-5 h-5" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-[family-name:var(--font-display)] text-xl font-semibold text-stone-900 dark:text-stone-100">
            No Bookmarked Scenes Yet
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300 max-w-md mx-auto">
            While reading any chapter, select <strong>Bookmark Scene</strong> beneath the title to
            save your place and jump back here anytime.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onBackToStory}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-red-800 hover:bg-red-900 dark:bg-red-700 dark:hover:bg-red-600 text-stone-50 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Return to Story</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onOpenMap}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-stone-800 dark:text-stone-200 text-sm font-medium hover:border-stone-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Compass className="w-4 h-4" aria-hidden="true" />
              <span>Explore Story Map</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {validBookmarks.map((bookmark) => {
            const node = STORY_NODES[bookmark.nodeId];
            if (!node) return null;
            const plate = getNodeImagePlate(node);
            const isCurrent = currentNodeId === node.id;

            return (
              <article
                key={bookmark.nodeId}
                className={`rounded-xl border overflow-hidden flex flex-col justify-between transition-colors ${
                  isCurrent
                    ? 'border-red-800/60 dark:border-red-500/60 bg-white dark:bg-[#141C25]'
                    : 'border-stone-200 dark:border-slate-800 bg-white dark:bg-[#141C25]'
                }`}
              >
                <div>
                  <div className="relative h-40 w-full bg-stone-900 overflow-hidden border-b border-stone-200 dark:border-slate-800">
                    <img
                      src={plate.src}
                      alt={plate.caption}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent"
                    />
                    <div className="absolute inset-x-0 bottom-0 px-5 py-3 flex items-center justify-between gap-2 text-[11px] uppercase tracking-wider text-stone-200 tabular-nums">
                      <span>{node.act}</span>
                      <span>{formatSavedDate(bookmark.savedAt)}</span>
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
                      <span className="font-medium text-red-800 dark:text-red-400">
                        {node.chapterNumber}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{node.location}</span>
                      {isCurrent && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-stone-800 dark:text-stone-200">
                            Current Scene
                          </span>
                        </>
                      )}
                    </div>

                    <h2 className="mt-2 font-[family-name:var(--font-display)] text-xl font-semibold text-stone-900 dark:text-stone-100">
                      {node.title}
                    </h2>

                    <p className="mt-2.5 font-[family-name:var(--font-serif)] text-sm leading-relaxed text-stone-600 dark:text-stone-300 line-clamp-3">
                      {node.paragraphs[0]}
                    </p>
                  </div>
                </div>

                <div className="px-6 py-4 border-t border-stone-200/80 dark:border-slate-800 flex items-center justify-between gap-3 bg-stone-50/70 dark:bg-slate-900/40">
                  <button
                    type="button"
                    onClick={() => onJumpToBookmark(bookmark)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-800 hover:bg-red-900 dark:bg-red-700 dark:hover:bg-red-600 text-stone-50 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{isCurrent ? 'Open in Reader' : 'Jump to Scene'}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onRemoveBookmark(node.id)}
                    aria-label={`Remove bookmark for ${node.title}`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-stone-200 dark:border-slate-700 text-xs font-medium text-stone-600 dark:text-stone-300 hover:border-stone-400 hover:text-stone-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <BookmarkX className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
