import React from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Crown,
  Gift,
  Lock,
  Map as MapIcon,
  Sparkles,
} from 'lucide-react';
import { KEEPSAKES, STORY_NODES, STORY_SECTIONS } from '../data/storyData';

interface StoryMapProps {
  currentNodeId: string;
  visitedNodes: string[];
  unlockedEndings: string[];
  collectedKeepsakes: string[];
  onJumpToNode: (nodeId: string) => void;
}

interface AchievementMilestone {
  id: string;
  title: string;
  description: string;
  current: number;
  target: number;
  unlocked: boolean;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}

export const StoryMap: React.FC<StoryMapProps> = ({
  currentNodeId,
  visitedNodes,
  unlockedEndings,
  collectedKeepsakes,
  onJumpToNode,
}) => {
  const totalNodesCount = Object.keys(STORY_NODES).length;
  const nurembergNodes = [
    'nuremberg_arrival',
    'market_feast',
    'market_music',
    'schoner_brunnen',
    'angel_stall',
    'santa_appearance_branch',
  ];
  const visitedNurembergCount = nurembergNodes.filter((id) =>
    visitedNodes.includes(id)
  ).length;
  const boardedSleigh = visitedNodes.includes('takeoff_philadelphia') ? 1 : 0;

  const achievements: AchievementMilestone[] = [
    {
      id: 'boarded_sleigh',
      title: 'Midnight Passenger',
      description: 'Take off from the covered bridge on Cadron Creek at thirty thousand feet.',
      current: boardedSleigh,
      target: 1,
      unlocked: boardedSleigh === 1,
      icon: Sparkles,
    },
    {
      id: 'first_ending',
      title: 'First Winter Tale',
      description: 'Complete any branch of Todd’s journey to reach your first story ending.',
      current: Math.min(1, unlockedEndings.length),
      target: 1,
      unlocked: unlockedEndings.length >= 1,
      icon: Award,
    },
    {
      id: 'nuremberg_explorer',
      title: 'Christkindlesmarkt Regular',
      description: 'Visit all six scenes across the snow-lit stalls and towers of Nuremberg.',
      current: visitedNurembergCount,
      target: nurembergNodes.length,
      unlocked: visitedNurembergCount >= nurembergNodes.length,
      icon: Compass,
    },
    {
      id: 'all_keepsakes',
      title: 'Keepsake Archivist',
      description: 'Gather all seven physical mementos hidden across alternate branches.',
      current: collectedKeepsakes.length,
      target: KEEPSAKES.length,
      unlocked: collectedKeepsakes.length >= KEEPSAKES.length,
      icon: Gift,
    },
    {
      id: 'all_endings',
      title: 'Keeper of Every Ending',
      description: 'Discover all five distinct endings from Conway to Nuremberg.',
      current: unlockedEndings.length,
      target: 5,
      unlocked: unlockedEndings.length >= 5,
      icon: Crown,
    },
    {
      id: 'all_nodes',
      title: 'Complete Cartographer',
      description: 'Explore every single chapter, detour, and epilogue in the story archive.',
      current: visitedNodes.length,
      target: totalNodesCount,
      unlocked: visitedNodes.length >= totalNodesCount,
      icon: MapIcon,
    },
  ];

  const unlockedAchievementsCount = achievements.filter((a) => a.unlocked).length;

  const sectionMetrics = STORY_SECTIONS.map((section) => {
    const nodes = section.nodeIds
      .map((id) => STORY_NODES[id])
      .filter((n): n is NonNullable<typeof n> => Boolean(n));
    const visitedInSection = nodes.filter((n) => visitedNodes.includes(n.id));
    const keepsakesInSection = nodes
      .map((n) => n.keepsakeId)
      .filter((k): k is string => Boolean(k));
    const collectedInSection = keepsakesInSection.filter((k) =>
      collectedKeepsakes.includes(k)
    );
    const totalWordsInSection = nodes.reduce(
      (sum, n) => sum + n.paragraphs.reduce((pSum, p) => pSum + p.split(/\s+/).length, 0),
      0
    );
    const wordsReadInSection = visitedInSection.reduce(
      (sum, n) => sum + n.paragraphs.reduce((pSum, p) => pSum + p.split(/\s+/).length, 0),
      0
    );
    const pct =
      nodes.length > 0 ? Math.round((visitedInSection.length / nodes.length) * 100) : 0;

    return {
      ...section,
      totalScenes: nodes.length,
      visitedCount: visitedInSection.length,
      keepsakesTotal: keepsakesInSection.length,
      keepsakesCollected: collectedInSection.length,
      totalWords: totalWordsInSection,
      wordsRead: wordsReadInSection,
      estimatedMinutes: Math.max(1, Math.ceil(totalWordsInSection / 200)),
      pct,
      isComplete: nodes.length > 0 && visitedInSection.length >= nodes.length,
      firstVisitedNode: visitedInSection[0] ?? null,
    };
  });

  const completedSectionsCount = sectionMetrics.filter((s) => s.isComplete).length;
  const totalWordsAcrossStory = sectionMetrics.reduce((sum, s) => sum + s.totalWords, 0);
  const totalWordsRead = sectionMetrics.reduce((sum, s) => sum + s.wordsRead, 0);
  const overallWordPct =
    totalWordsAcrossStory > 0
      ? Math.round((totalWordsRead / totalWordsAcrossStory) * 100)
      : 0;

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
        {STORY_SECTIONS.map((column) => (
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

      {/* Section Stats & Reading Coverage */}
      <div className="mt-14 pt-10 border-t border-stone-200 dark:border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-red-800 dark:text-red-400">
              Stage-by-Stage Coverage
            </p>
            <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-stone-50">
              Section Stats
            </h2>
            <p className="mt-1.5 text-sm text-stone-600 dark:text-stone-300 max-w-2xl">
              Track scenes explored, keepsakes uncovered, and reading depth across every stage of
              the journey from Conway to Nuremberg.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-stone-500 dark:text-stone-400 tabular-nums shrink-0">
            <span>
              Sections Completed:{' '}
              <strong className="font-semibold text-stone-900 dark:text-stone-100">
                {completedSectionsCount} / {sectionMetrics.length}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Words Read:{' '}
              <strong className="font-semibold text-stone-900 dark:text-stone-100">
                {totalWordsRead.toLocaleString()} / {totalWordsAcrossStory.toLocaleString()} ({overallWordPct}%)
              </strong>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {sectionMetrics.map((sec) => (
            <article
              key={sec.id}
              className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white/80 dark:bg-[#131B24] p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold text-stone-900 dark:text-stone-100">
                      {sec.stageTitle}
                    </h3>
                    <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                      {sec.subtitle}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-semibold tabular-nums shrink-0 ${
                      sec.isComplete
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-stone-500 dark:text-stone-400'
                    }`}
                  >
                    {sec.pct}%
                  </span>
                </div>

                <div className="mt-3 w-full h-1.5 rounded-full bg-stone-200/80 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full transition-[width] duration-300 ${
                      sec.isComplete
                        ? 'bg-emerald-700 dark:bg-emerald-500'
                        : 'bg-red-800 dark:bg-red-500'
                    }`}
                    style={{ width: `${sec.pct}%` }}
                  />
                </div>

                <dl className="mt-4 divide-y divide-stone-200/70 dark:divide-slate-800/80 text-xs tabular-nums">
                  <div className="py-2 flex items-center justify-between">
                    <dt className="text-stone-500 dark:text-stone-400">Scenes Explored</dt>
                    <dd className="font-semibold text-stone-900 dark:text-stone-100">
                      {sec.visitedCount} / {sec.totalScenes}
                    </dd>
                  </div>
                  <div className="py-2 flex items-center justify-between">
                    <dt className="text-stone-500 dark:text-stone-400">
                      {sec.id === 'five_endings' ? 'Endings Unlocked' : 'Keepsakes Found'}
                    </dt>
                    <dd className="font-semibold text-stone-900 dark:text-stone-100">
                      {sec.id === 'five_endings'
                        ? `${unlockedEndings.length} / ${sec.totalScenes}`
                        : sec.keepsakesTotal > 0
                        ? `${sec.keepsakesCollected} / ${sec.keepsakesTotal}`
                        : 'None in stage'}
                    </dd>
                  </div>
                  <div className="py-2 flex items-center justify-between">
                    <dt className="text-stone-500 dark:text-stone-400">Words Read</dt>
                    <dd className="font-semibold text-stone-900 dark:text-stone-100">
                      {sec.wordsRead.toLocaleString()} / {sec.totalWords.toLocaleString()}
                    </dd>
                  </div>
                  <div className="py-2 flex items-center justify-between">
                    <dt className="text-stone-500 dark:text-stone-400">Est. Reading Time</dt>
                    <dd className="font-semibold text-stone-900 dark:text-stone-100">
                      ~{sec.estimatedMinutes} min
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-3 pt-3 border-t border-stone-200/70 dark:border-slate-800/80 flex items-center justify-between gap-2 text-xs">
                {sec.firstVisitedNode ? (
                  <button
                    type="button"
                    onClick={() => onJumpToNode(sec.firstVisitedNode!.id)}
                    className="inline-flex items-center gap-1 font-medium text-red-800 dark:text-red-400 hover:underline cursor-pointer"
                  >
                    <span>Jump to {sec.firstVisitedNode.chapterNumber}</span>
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </button>
                ) : (
                  <span className="italic text-stone-400 dark:text-stone-500">
                    Unexplored stage
                  </span>
                )}
                <span className="text-[11px] text-stone-400 dark:text-stone-500 tabular-nums">
                  {sec.isComplete
                    ? 'Complete'
                    : `${sec.totalScenes - sec.visitedCount} remaining`}
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Achievements & Exploration Milestones */}
      <div className="mt-14 pt-10 border-t border-stone-200 dark:border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-red-800 dark:text-red-400">
              Exploration Milestones
            </p>
            <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-stone-50">
              Achievements
            </h2>
            <p className="mt-1.5 text-sm text-stone-600 dark:text-stone-300 max-w-2xl">
              Follow alternate turns, uncover keepsakes, and unlock every ending to earn all six
              story crests.
            </p>
          </div>

          <p className="text-xs text-stone-500 dark:text-stone-400 tabular-nums shrink-0">
            Milestones Earned:{' '}
            <strong className="font-semibold text-stone-900 dark:text-stone-100">
              {unlockedAchievementsCount} / {achievements.length}
            </strong>
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {achievements.map((item) => {
            const Icon = item.icon;
            const pct = Math.min(100, Math.round((item.current / item.target) * 100));

            return (
              <article
                key={item.id}
                className={`rounded-xl border p-5 flex flex-col justify-between transition-colors ${
                  item.unlocked
                    ? 'border-amber-700/35 dark:border-amber-500/40 bg-white dark:bg-[#141C25] shadow-sm'
                    : 'border-dashed border-stone-200 dark:border-slate-800 bg-stone-100/40 dark:bg-slate-900/30'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`relative w-12 h-12 rounded-full flex items-center justify-center border shrink-0 ${
                        item.unlocked
                          ? 'bg-red-800/10 dark:bg-red-950/50 border-amber-700/40 dark:border-amber-400/40 text-red-800 dark:text-amber-300'
                          : 'bg-stone-200/60 dark:bg-slate-800/60 border-stone-300/80 dark:border-slate-700 text-stone-400 dark:text-stone-500'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute inset-1 rounded-full border ${
                          item.unlocked
                            ? 'border-amber-700/30 dark:border-amber-400/30'
                            : 'border-stone-300/50 dark:border-slate-700/60'
                        }`}
                      />
                      <Icon className="w-5 h-5" aria-hidden={true} />
                    </div>

                    <div className="text-right tabular-nums text-xs">
                      <span
                        className={
                          item.unlocked
                            ? 'font-semibold text-emerald-700 dark:text-emerald-400'
                            : 'text-stone-400 dark:text-stone-500'
                        }
                      >
                        {item.unlocked ? 'Unlocked' : 'In Progress'}
                      </span>
                      <p className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
                        {item.current} / {item.target}
                      </p>
                    </div>
                  </div>

                  <h3 className="mt-4 font-[family-name:var(--font-display)] text-lg font-semibold text-stone-900 dark:text-stone-100">
                    {item.title}
                  </h3>

                  <p className="mt-1.5 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
                    {item.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-stone-200/70 dark:border-slate-800/80">
                  <div className="w-full h-1.5 rounded-full bg-stone-200/80 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full transition-[width] duration-300 ${
                        item.unlocked
                          ? 'bg-amber-600 dark:bg-amber-400'
                          : 'bg-stone-400 dark:bg-slate-600'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
