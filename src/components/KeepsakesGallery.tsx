import React from 'react';
import { Lock } from 'lucide-react';
import { KEEPSAKES, STORY_NODES } from '../data/storyData';

interface KeepsakesGalleryProps {
  collectedKeepsakes: string[];
  visitedNodes: string[];
  onJumpToNode: (nodeId: string) => void;
}

export const KeepsakesGallery: React.FC<KeepsakesGalleryProps> = ({
  collectedKeepsakes,
  visitedNodes,
  onJumpToNode,
}) => {
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 lg:py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-stone-200 dark:border-slate-800">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-red-800 dark:text-red-400">
            Coat Pockets & Nightstand Archive
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-semibold text-stone-900 dark:text-stone-50">
            Collected Keepsakes
          </h1>
          <p className="mt-2 text-sm sm:text-base text-stone-600 dark:text-stone-300 max-w-2xl">
            Small physical proofs gathered between Conway and the Nuremberg Christkindlesmarkt.
            Explore different choices to collect all seven artifacts.
          </p>
        </div>

        <p className="text-xs text-stone-500 dark:text-stone-400 tabular-nums shrink-0">
          Catalogued:{' '}
          <strong className="font-semibold text-stone-900 dark:text-stone-100">
            {collectedKeepsakes.length} / {KEEPSAKES.length}
          </strong>
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {KEEPSAKES.map((item, idx) => {
          const isCollected = collectedKeepsakes.includes(item.id);
          const sourceNode = STORY_NODES[item.unlockedAtNodeId];
          const canJumpToSource = visitedNodes.includes(item.unlockedAtNodeId);

          return (
            <article
              key={item.id}
              className={`rounded-xl border p-6 flex flex-col justify-between transition-colors ${
                isCollected
                  ? 'border-stone-200 dark:border-slate-800 bg-white dark:bg-[#141C25]'
                  : 'border-dashed border-stone-200 dark:border-slate-800 bg-stone-100/40 dark:bg-slate-900/30'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-stone-400 dark:text-stone-500 tabular-nums">
                  <span>Artifact {String(idx + 1).padStart(2, '0')}</span>
                  {!isCollected && <Lock className="w-3.5 h-3.5" aria-label="Locked" />}
                </div>

                <h2 className="mt-2 font-[family-name:var(--font-display)] text-xl font-semibold text-stone-900 dark:text-stone-100">
                  {isCollected ? item.name : 'Uncollected Market Artifact'}
                </h2>

                <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                  {isCollected ? `${item.origin} · ${item.material}` : `Found near: ${item.origin}`}
                </p>

                {isCollected ? (
                  <>
                    <p className="mt-4 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
                      {item.description}
                    </p>
                    <blockquote className="mt-4 pt-3 border-t border-stone-200/80 dark:border-slate-800 font-[family-name:var(--font-serif)] italic text-xs leading-relaxed text-stone-500 dark:text-stone-400">
                      {item.quote}
                    </blockquote>
                  </>
                ) : (
                  <p className="mt-4 text-sm italic text-stone-500 dark:text-stone-400 leading-relaxed">
                    Take an alternate turn in the story to uncover this artifact along the route.
                  </p>
                )}
              </div>

              {isCollected && sourceNode && canJumpToSource && (
                <div className="mt-5 pt-3 border-t border-stone-200/70 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => onJumpToNode(sourceNode.id)}
                    className="text-xs font-medium text-red-800 dark:text-red-400 hover:underline cursor-pointer"
                  >
                    Revisit “{sourceNode.title}”
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
};
