import React from 'react';
import { ArrowRight, CheckCircle2, Lock } from 'lucide-react';
import { STORY_NODES } from '../data/storyData';

interface StoryMapProps {
  currentNodeId: string;
  visitedNodes: string[];
  unlockedEndings: string[];
  onJumpToNode: (nodeId: string) => void;
}

interface StageColumn {
  stageTitle: string;
  nodeIds: string[];
}

const STAGE_COLUMNS: StageColumn[] = [
  {
    stageTitle: '01. Conway Mall',
    nodeIds: ['mall_collision', 'santa_secret', 'arkansas_snow_branch'],
  },
  {
    stageTitle: '02. Cadron Creek',
    nodeIds: ['nuremberg_offer', 'cadron_bridge_prepared', 'cadron_bridge', 'reindeer_chat'],
  },
  {
    stageTitle: '03. Across the Sky',
    nodeIds: ['takeoff_philadelphia', 'blanket_rescue', 'nyc_flyover', 'atlantic_talk'],
  },
  {
    stageTitle: '04. Nuremberg',
    nodeIds: [
      'nuremberg_arrival',
      'market_feast',
      'market_music',
      'schoner_brunnen',
      'angel_stall',
      'santa_appearance_branch',
      'flight_home',
    ],
  },
  {
    stageTitle: '05. Five Endings',
    nodeIds: [
      'ending_ordinary',
      'ending_brother_gift',
      'ending_witness',
      'ending_canon',
      'ending_keeper',
    ],
  },
];

export const StoryMap: React.FC<StoryMapProps> = ({
  currentNodeId,
  visitedNodes,
  unlockedEndings,
  onJumpToNode,
}) => {
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 lg:py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-stone-200 dark:border-slate-800">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-red-800 dark:text-red-400">
            Interactive Branching Cartography
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-semibold text-stone-900 dark:text-stone-50">
            Story Map
          </h1>
          <p className="mt-2 text-sm sm:text-base text-stone-600 dark:text-stone-300 max-w-2xl">
            Every choice charts a different path from Conway, Arkansas to Nuremberg. Click any
            previously visited scene to jump directly back to that moment and explore another branch.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-stone-500 dark:text-stone-400 tabular-nums shrink-0">
          <span>
            Visited:{' '}
            <strong className="font-semibold text-stone-900 dark:text-stone-100">
              {visitedNodes.length} / {Object.keys(STORY_NODES).length}
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Endings:{' '}
            <strong className="font-semibold text-stone-900 dark:text-stone-100">
              {unlockedEndings.length} / 5
            </strong>
          </span>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">
        {STAGE_COLUMNS.map((column) => (
          <div key={column.stageTitle} className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400 pb-2 border-b border-stone-200/80 dark:border-slate-800">
              {column.stageTitle}
            </h2>

            <div className="space-y-3">
              {column.nodeIds.map((nodeId) => {
                const node = STORY_NODES[nodeId];
                if (!node) return null;

                const isVisited = visitedNodes.includes(node.id);
                const isCurrent = currentNodeId === node.id;

                return (
                  <div
                    key={node.id}
                    className={`rounded-xl border p-4 transition-all ${
                      isCurrent
                        ? 'border-red-800 dark:border-red-500 bg-white dark:bg-[#16202B] shadow-sm'
                        : isVisited
                        ? 'border-stone-200 dark:border-slate-800 bg-white/80 dark:bg-[#131B24] hover:border-stone-400 dark:hover:border-slate-600'
                        : 'border-dashed border-stone-200 dark:border-slate-800/80 bg-stone-100/40 dark:bg-slate-900/30 opacity-80'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-wider">
                      <span
                        className={
                          isCurrent
                            ? 'font-semibold text-red-800 dark:text-red-400'
                            : isVisited
                            ? 'text-stone-500 dark:text-stone-400'
                            : 'text-stone-400 dark:text-stone-500'
                        }
                      >
                        {node.chapterNumber}
                      </span>

                      {isCurrent ? (
                        <span className="font-semibold text-red-800 dark:text-red-400">
                          Current
                        </span>
                      ) : isVisited ? (
                        <CheckCircle2
                          className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400"
                          aria-label="Visited"
                        />
                      ) : (
                        <Lock
                          className="w-3.5 h-3.5 text-stone-400 dark:text-stone-500"
                          aria-label="Unexplored"
                        />
                      )}
                    </div>

                    <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-base font-semibold text-stone-900 dark:text-stone-100 leading-snug">
                      {isVisited ? node.title : node.isEnding ? 'Undiscovered Ending' : node.title}
                    </h3>

                    <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                      {node.location}
                    </p>

                    {isVisited && node.choices.length > 0 && (
                      <p className="mt-2.5 text-[11px] text-stone-500 dark:text-stone-400 leading-relaxed">
                        Leads to:{' '}
                        {node.choices
                          .map((c) => STORY_NODES[c.nextNodeId]?.chapterNumber || c.label)
                          .join(' · ')}
                      </p>
                    )}

                    {isVisited ? (
                      <button
                        type="button"
                        onClick={() => onJumpToNode(node.id)}
                        className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-red-800 dark:text-red-400 hover:underline cursor-pointer"
                      >
                        <span>{isCurrent ? 'Return to Reading' : 'Jump to Scene'}</span>
                        <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      </button>
                    ) : (
                      <p className="mt-3 text-[11px] italic text-stone-400 dark:text-stone-500">
                        Unlock by choosing an earlier branch
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
