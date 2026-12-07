import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bookmark,
  Check,
  ChevronRight,
  Compass,
  Download,
  Link2,
  Mail,
  Minimize2,
  Moon,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Snowflake,
  Sun,
  Type,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  getNodeImagePlate,
  KEEPSAKES,
  SoundMood,
  STORY_NODES,
  STORY_SECTIONS,
  StoryNode,
} from '../data/storyData';
import { AmbientLayers } from '../audio/ambientEngine';
import { SceneIllustration } from './SceneIllustration';
import { AudioControlBar, SoundSourceMode } from './AudioControlBar';
import { AppView } from './Header';
import { ShareMenu } from './ShareMenu';
import { PostcardModal } from './PostcardModal';
import { FamilyTurnsModal } from './FamilyTurnsModal';

const PAGE_TURN_VARIANTS = {
  enter: (dir: number) => ({
    opacity: 0,
    rotateY: dir > 0 ? 14 : -14,
    x: dir > 0 ? 28 : -28,
  }),
  center: {
    opacity: 1,
    rotateY: 0,
    x: 0,
  },
  exit: (dir: number) => ({
    opacity: 0,
    rotateY: dir > 0 ? -16 : 16,
    x: dir > 0 ? -28 : 28,
  }),
};

interface StoryReaderProps {
  showCover: boolean;
  focusMode: boolean;
  currentNode: StoryNode;
  history: string[];
  visitedNodes: string[];
  unlockedEndings: string[];
  collectedKeepsakes: string[];
  isBookmarked: boolean;
  bookmarksCount: number;
  isDark: boolean;
  snowEnabled: boolean;
  largeText: boolean;
  soundEnabled: boolean;
  soundMode: SoundSourceMode;
  activeMood: SoundMood;
  soundVolume: number;
  soundLayers: AmbientLayers;
  shareCount: number;
  familyModeEnabled: boolean;
  familyReaders: string[];
  familyTurnIndex: number;
  familyTurnLog: Array<{ nodeId: string; readerName: string }>;
  exportProgress: string | null;
  onStartStory: () => void;
  onContinueStory: () => void;
  onChoose: (nextNodeId: string) => void;
  onStepBack: () => void;
  onJumpToHistoryIndex: (index: number) => void;
  onRestart: () => void;
  onShowCover: () => void;
  onToggleBookmark: () => void;
  onToggleFocusMode: () => void;
  onToggleTheme: () => void;
  onToggleSnow: () => void;
  onToggleTextSize: () => void;
  onToggleSound: () => void;
  onChangeSoundMode: (mode: SoundSourceMode) => void;
  onChangeSoundVolume: (vol: number) => void;
  onToggleSoundLayer: (layer: keyof AmbientLayers) => void;
  onResetSoundLayers: () => void;
  onExportHtml: () => void;
  onRecordShare: () => void;
  onSaveFamilyTurns: (enabled: boolean, readers: string[]) => void;
  onSkipFamilyTurn: () => void;
  onNavigateView: (view: AppView) => void;
}

export const StoryReader: React.FC<StoryReaderProps> = ({
  showCover,
  focusMode,
  currentNode,
  history,
  visitedNodes,
  unlockedEndings,
  collectedKeepsakes,
  isBookmarked,
  bookmarksCount,
  isDark,
  snowEnabled,
  largeText,
  soundEnabled,
  soundMode,
  activeMood,
  soundVolume,
  soundLayers,
  shareCount,
  familyModeEnabled,
  familyReaders,
  familyTurnIndex,
  familyTurnLog,
  exportProgress,
  onStartStory,
  onContinueStory,
  onChoose,
  onStepBack,
  onJumpToHistoryIndex,
  onRestart,
  onShowCover,
  onToggleBookmark,
  onToggleFocusMode,
  onToggleTheme,
  onToggleSnow,
  onToggleTextSize,
  onToggleSound,
  onChangeSoundMode,
  onChangeSoundVolume,
  onToggleSoundLayer,
  onResetSoundLayers,
  onExportHtml,
  onRecordShare,
  onSaveFamilyTurns,
  onSkipFamilyTurn,
  onNavigateView,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [soundPanelOpen, setSoundPanelOpen] = useState(false);
  const [postcardOpen, setPostcardOpen] = useState(false);
  const [familyModalOpen, setFamilyModalOpen] = useState(false);
  const breadcrumbListRef = useRef<HTMLOListElement | null>(null);
  const prevHistoryLenRef = useRef<number>(history.length);

  const turnDirection: 1 | -1 = history.length < prevHistoryLenRef.current ? -1 : 1;
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  const safeReaders =
    familyReaders.length >= 2 ? familyReaders : ['Reader 1', 'Reader 2'];
  const activeReader = safeReaders[familyTurnIndex % safeReaders.length];
  const nextReader = safeReaders[(familyTurnIndex + 1) % safeReaders.length];

  useEffect(() => {
    prevHistoryLenRef.current = history.length;
  }, [history.length, currentNode.id]);

  useEffect(() => {
    setCopiedLink(false);
    setPostcardOpen(false);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsReading(false);
    setIsPaused(false);
  }, [currentNode.id, showCover]);

  useEffect(() => {
    const el = breadcrumbListRef.current;
    if (el) {
      el.scrollLeft = el.scrollWidth;
    }
  }, [history.length, currentNode.id]);

  const copySceneLink = async (text: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopiedLink(true);
      onRecordShare();
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // Ignore clipboard failures
    }
  };

  const hasSavedProgress = history.length > 1 || visitedNodes.length > 1;
  const totalEndings = 5;
  const totalKeepsakes = KEEPSAKES.length;

  const Toolbar = (
    <div className="border-b border-stone-200/70 dark:border-slate-800/80 bg-stone-100/50 dark:bg-slate-900/40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3 text-stone-600 dark:text-stone-300">
          {!showCover ? (
            <>
              <button
                type="button"
                onClick={onShowCover}
                className="inline-flex items-center gap-1.5 hover:text-stone-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-red-800 rounded px-1 py-0.5"
              >
                <span>Cover</span>
              </button>
              {history.length > 1 && (
                <>
                  <span aria-hidden="true" className="text-stone-300 dark:text-slate-700">
                    /
                  </span>
                  <button
                    type="button"
                    onClick={onStepBack}
                    className="inline-flex items-center gap-1.5 font-medium text-stone-800 dark:text-stone-200 hover:text-red-800 dark:hover:text-red-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-red-800 rounded px-1 py-0.5"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Previous Choice</span>
                  </button>
                </>
              )}
            </>
          ) : (
            <span className="text-stone-500 dark:text-stone-400">
              Adapted from StoryVault by Todd E. Jones · Dec 20, 2025
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              soundEnabled
                ? 'border-red-800/40 dark:border-red-500/40 bg-red-50/70 dark:bg-red-950/30 text-red-900 dark:text-red-300'
                : 'border-stone-200 dark:border-slate-800 bg-transparent text-stone-600 dark:text-stone-300 hover:border-stone-400 dark:hover:border-slate-600'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{soundEnabled ? 'Soundscape On' : 'Soundscape Off'}</span>
          </button>

          <button
            type="button"
            onClick={() => setSoundPanelOpen((o) => !o)}
            aria-expanded={soundPanelOpen}
            title="Configure individual ambient sound layers"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              soundPanelOpen
                ? 'border-red-800/40 dark:border-red-500/40 bg-red-50/70 dark:bg-red-950/30 text-red-900 dark:text-red-300'
                : 'border-stone-200 dark:border-slate-700 bg-white/70 dark:bg-slate-800/70 text-stone-700 dark:text-stone-200 hover:border-stone-400 dark:hover:border-slate-500'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sound Mix</span>
          </button>

          <button
            type="button"
            onClick={onToggleTextSize}
            aria-pressed={largeText}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-stone-200 dark:border-slate-700 bg-white/70 dark:bg-slate-800/70 text-stone-700 dark:text-stone-200 hover:border-stone-400 dark:hover:border-slate-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Type className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{largeText ? 'Large Type' : 'Standard Type'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleSnow}
            aria-pressed={snowEnabled}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              snowEnabled
                ? 'border-stone-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-stone-900 dark:text-stone-100'
                : 'border-stone-200 dark:border-slate-800 bg-transparent text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200'
            }`}
          >
            <Snowflake className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{snowEnabled ? 'Snow On' : 'Snow Off'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-pressed={isDark}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-stone-200 dark:border-slate-700 bg-white/70 dark:bg-slate-800/70 text-stone-700 dark:text-stone-200 hover:border-stone-400 dark:hover:border-slate-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isDark ? (
              <>
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Paper Mode</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Midnight Mode</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setFamilyModalOpen(true)}
            aria-pressed={familyModeEnabled}
            title="Set up Family Turns to take turns choosing paths together"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              familyModeEnabled
                ? 'border-red-800/40 dark:border-red-500/40 bg-red-50/70 dark:bg-red-950/30 text-red-900 dark:text-red-300'
                : 'border-stone-200 dark:border-slate-700 bg-white/70 dark:bg-slate-800/70 text-stone-700 dark:text-stone-200 hover:border-stone-400 dark:hover:border-slate-500'
            }`}
          >
            <Users className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{familyModeEnabled ? `Turn: ${activeReader}` : 'Family Turns'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleFocusMode}
            aria-pressed={focusMode}
            title="Hide UI chrome and images for pure-text reading"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              focusMode
                ? 'border-red-800/40 dark:border-red-500/40 bg-red-50/70 dark:bg-red-950/30 text-red-900 dark:text-red-300'
                : 'border-stone-200 dark:border-slate-700 bg-white/70 dark:bg-slate-800/70 text-stone-700 dark:text-stone-200 hover:border-stone-400 dark:hover:border-slate-500'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Focus Mode</span>
          </button>
        </div>
      </div>
    </div>
  );

  if (showCover) {
    return (
      <div>
        {Toolbar}
        <AudioControlBar
          soundEnabled={soundEnabled}
          soundMode={soundMode}
          activeMood={activeMood}
          volume={soundVolume}
          layers={soundLayers}
          settingsOpen={soundPanelOpen}
          onToggleSound={onToggleSound}
          onToggleSettings={() => setSoundPanelOpen((o) => !o)}
          onToggleLayer={onToggleSoundLayer}
          onResetLayers={onResetSoundLayers}
          onChangeMode={onChangeSoundMode}
          onChangeVolume={onChangeSoundVolume}
        />
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between py-2">
              <div>
                <p className="text-xs font-medium tracking-widest uppercase text-red-800 dark:text-red-400">
                  Self-Contained Illustrated Edition
                </p>

                <h1 className="mt-4 font-[family-name:var(--font-display)] text-4xl sm:text-5xl lg:text-[3.35rem] font-semibold tracking-tight leading-[1.08] text-stone-900 dark:text-stone-50 [text-wrap:balance]">
                  The Magical Ride to the Christmas Market
                </h1>

                <p className="mt-5 font-[family-name:var(--font-serif)] text-lg leading-relaxed text-stone-700 dark:text-stone-300 max-w-xl">
                  An ordinary Saturday afternoon in Conway, Arkansas. A mall Santa who somehow
                  already knows your name. And a midnight invitation at Cadron Creek that leads
                  thirty thousand feet above Philadelphia toward the snow-lit stalls of Nuremberg.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-stone-500 dark:text-stone-400 tabular-nums">
                  <span>Written by Todd E. Jones</span>
                  <span aria-hidden="true">·</span>
                  <span>23 Illustrated Scenes</span>
                  <span aria-hidden="true">·</span>
                  <span>5 Distinct Endings</span>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-stone-200 dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-3">
                  {hasSavedProgress ? (
                    <>
                      <button
                        type="button"
                        onClick={onContinueStory}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-red-800 hover:bg-red-900 dark:bg-red-700 dark:hover:bg-red-600 text-stone-50 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-red-800"
                      >
                        <span>Continue Journey</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={onStartStory}
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-stone-300 dark:border-slate-700 hover:border-stone-500 dark:hover:border-slate-500 text-stone-800 dark:text-stone-200 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" aria-hidden="true" />
                        <span>Start Fresh</span>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={onStartStory}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-red-800 hover:bg-red-900 dark:bg-red-700 dark:hover:bg-red-600 text-stone-50 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-red-800"
                    >
                      <span>Begin the Story</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onNavigateView('map')}
                    className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-stone-700 dark:text-stone-300 hover:text-red-800 dark:hover:text-red-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Compass className="w-4 h-4" aria-hidden="true" />
                    <span>Explore Story Map</span>
                  </button>

                  <button
                    type="button"
                    onClick={onExportHtml}
                    disabled={Boolean(exportProgress)}
                    className="inline-flex items-center gap-2 px-4 py-3 rounded-lg border border-stone-300 dark:border-slate-700 hover:border-stone-500 text-sm font-medium text-stone-700 dark:text-stone-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>{exportProgress ?? 'Export HTML Container'}</span>
                  </button>

                  <ShareMenu
                    title="The Magical Ride to the Christmas Market"
                    message="Explore “The Magical Ride to the Christmas Market” — an interactive illustrated Christmas story from Conway, Arkansas to Nuremberg."
                    url={
                      typeof window !== 'undefined'
                        ? `${window.location.origin}${window.location.pathname}`
                        : ''
                    }
                    buttonLabel="Share To"
                    variant="secondary"
                    placement="bottom"
                    align="left"
                    shareCount={shareCount}
                    onShare={onRecordShare}
                  />

                  <button
                    type="button"
                    onClick={() => setFamilyModalOpen(true)}
                    className={`inline-flex items-center gap-2 px-4 py-3 rounded-lg border text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      familyModeEnabled
                        ? 'border-red-800/40 dark:border-red-500/40 bg-red-50/70 dark:bg-red-950/30 text-red-900 dark:text-red-300'
                        : 'border-stone-300 dark:border-slate-700 hover:border-stone-500 text-stone-700 dark:text-stone-200'
                    }`}
                  >
                    <Users className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {familyModeEnabled
                        ? `Family Turns (${safeReaders.length} Readers)`
                        : 'Family Turns'}
                    </span>
                  </button>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-6 text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                  <span>
                    Endings Discovered:{' '}
                    <strong className="font-semibold text-stone-800 dark:text-stone-200">
                      {unlockedEndings.length} / {totalEndings}
                    </strong>
                  </span>
                  <span>
                    Keepsakes Collected:{' '}
                    <strong className="font-semibold text-stone-800 dark:text-stone-200">
                      {collectedKeepsakes.length} / {totalKeepsakes}
                    </strong>
                  </span>
                  <span>
                    Scenes Explored:{' '}
                    <strong className="font-semibold text-stone-800 dark:text-stone-200">
                      {visitedNodes.length} / {Object.keys(STORY_NODES).length}
                    </strong>
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[340px] lg:min-h-[470px] rounded-xl overflow-hidden border border-stone-200 dark:border-slate-800 bg-stone-900">
                <img
                  src="/assets/story/sleigh_ride.jpg"
                  alt="Todd clutching the sleigh rail beside Santa Claus and Rudolph in the December sky"
                  referrerPolicy="no-referrer"
                  className="w-full h-full lg:h-full object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 text-stone-100">
                  <p className="text-[11px] uppercase tracking-widest text-stone-300">
                    Plate I · Original Gemini Artwork
                  </p>
                  <p className="mt-1 font-[family-name:var(--font-serif)] italic text-sm sm:text-base text-stone-100">
                    “The best gifts,” he said quietly, “aren’t for children.”
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-stone-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <p className="text-xs font-medium tracking-wider uppercase text-stone-400 dark:text-stone-500">
                01. The Mall &amp; The Bridge
              </p>
              <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-lg font-semibold text-stone-900 dark:text-stone-100">
                Conway, Arkansas
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                Question the Santa by the food court, confess a quiet wish, or talk yourself into
                packing thermal underwear for midnight at Cadron Creek.
              </p>
            </div>
            <div>
              <p className="text-xs font-medium tracking-wider uppercase text-stone-400 dark:text-stone-500">
                02. Thirty Thousand Feet
              </p>
              <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-lg font-semibold text-stone-900 dark:text-stone-100">
                Philadelphia &amp; Manhattan
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                Meet the five-reindeer lighter lineup, survive a hard right turn over Philadelphia,
                and watch Times Square glow beneath the sleigh runners.
              </p>
            </div>
            <div>
              <p className="text-xs font-medium tracking-wider uppercase text-stone-400 dark:text-stone-500">
                03. The Christkindlesmarkt
              </p>
              <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-lg font-semibold text-stone-900 dark:text-stone-100">
                Nuremberg, Bavaria
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                Taste Rostbratwurst and thick German hot chocolate by the Schöner Brunnen, collect
                keepsakes, and choose how the story closes at dawn.
              </p>
            </div>
          </div>
        </section>

        {familyModalOpen && (
          <FamilyTurnsModal
            enabled={familyModeEnabled}
            readers={safeReaders}
            onSave={onSaveFamilyTurns}
            onClose={() => setFamilyModalOpen(false)}
          />
        )}
      </div>
    );
  }

  const unlockedKeepsake = currentNode.keepsakeId
    ? KEEPSAKES.find((k) => k.id === currentNode.keepsakeId)
    : undefined;

  const getAverageRemainingSteps = (
    nodeId: string,
    seen: Set<string> = new Set()
  ): number => {
    const node = STORY_NODES[nodeId];
    if (!node || node.isEnding || node.choices.length === 0) return 0;
    if (seen.has(nodeId)) return 0;
    const nextSeen = new Set(seen);
    nextSeen.add(nodeId);
    const total = node.choices.reduce(
      (sum, choice) => sum + 1 + getAverageRemainingSteps(choice.nextNodeId, nextSeen),
      0
    );
    return total / node.choices.length;
  };

  const stepsInBranch = Math.max(1, history.length);
  const remainingSteps = currentNode.isEnding
    ? 0
    : Math.max(1, Math.round(getAverageRemainingSteps(currentNode.id)));
  const estimatedBranchLength = currentNode.isEnding
    ? stepsInBranch
    : stepsInBranch + remainingSteps;
  const progressRatio = currentNode.isEnding
    ? 100
    : Math.min(95, Math.max(8, Math.round((stepsInBranch / estimatedBranchLength) * 100)));

  const currentWordCount = currentNode.paragraphs.reduce((acc, p) => acc + p.split(/\s+/).length, 0);
  const avgWordsPerNode = 130;
  const totalEstimatedBranchWords = currentWordCount + (remainingSteps * avgWordsPerNode);
  const readingMinutesLeft = Math.max(1, Math.ceil(totalEstimatedBranchWords / 200));
  const readingTimeText = currentNode.isEnding ? 'Branch complete' : `~${readingMinutesLeft} min left in branch`;

  const scenePlate = getNodeImagePlate(currentNode);

  return (
    <div>
      {!focusMode ? (
        <>
          {/* Subtle Branch Progress Bar at Top of StoryReader */}
          <div
            role="progressbar"
            aria-label="Branch reading progress"
            aria-valuenow={progressRatio}
            aria-valuemin={0}
            aria-valuemax={100}
            className="w-full bg-stone-100/80 dark:bg-slate-900/70 border-b border-stone-200/70 dark:border-slate-800/80"
          >
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-1.5 flex items-center justify-between gap-4 text-[11px] text-stone-500 dark:text-stone-400 tabular-nums">
              <span className="truncate">
                {currentNode.act}
                <span aria-hidden="true" className="mx-1.5 text-stone-300 dark:text-slate-700">
                  ·
                </span>
                {currentNode.isEnding
                  ? 'Branch Complete'
                  : `Scene ${stepsInBranch} of ~${estimatedBranchLength} in this branch`}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                {!currentNode.isEnding && (
                  <>
                    <span className="text-stone-500 dark:text-stone-400">
                      {readingTimeText}
                    </span>
                    <span aria-hidden="true" className="text-stone-300 dark:text-slate-700">
                      ·
                    </span>
                  </>
                )}
                <span className="font-medium text-stone-700 dark:text-stone-300">
                  {progressRatio}%
                </span>
              </div>
            </div>
            <div className="w-full h-[3px] bg-stone-200/80 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-red-800 dark:bg-red-500 transition-[width] duration-300 ease-out"
                style={{ width: `${progressRatio}%` }}
              />
            </div>
          </div>

          {Toolbar}
          <AudioControlBar
            soundEnabled={soundEnabled}
            soundMode={soundMode}
            activeMood={activeMood}
            volume={soundVolume}
            layers={soundLayers}
            settingsOpen={soundPanelOpen}
            onToggleSound={onToggleSound}
            onToggleSettings={() => setSoundPanelOpen((o) => !o)}
            onToggleLayer={onToggleSoundLayer}
            onResetLayers={onResetSoundLayers}
            onChangeMode={onChangeSoundMode}
            onChangeVolume={onChangeSoundVolume}
          />
        </>
      ) : (
        <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-8 sm:pt-10 pb-2 flex items-center justify-between gap-4 text-xs text-stone-400 dark:text-stone-500">
          <div>
            {history.length > 1 && (
              <button
                type="button"
                onClick={onStepBack}
                className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-200/60 dark:hover:bg-slate-800/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-red-800"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Previous Choice</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            {!currentNode.isEnding && (
              <span className="text-stone-400 dark:text-stone-500 hidden sm:inline">
                {readingTimeText}
              </span>
            )}
            <button
              type="button"
              onClick={onToggleFocusMode}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-200/60 dark:hover:bg-slate-800/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-red-800"
            >
              <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Exit Focus Mode</span>
              <span className="hidden sm:inline text-stone-400 dark:text-stone-500">
                (Esc)
              </span>
            </button>
          </div>
        </div>
      )}

      <div
        className={
          focusMode
            ? 'max-w-2xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-24'
            : 'max-w-6xl mx-auto px-4 sm:px-6 py-8 lg:py-12'
        }
      >
        <div
          className={
            focusMode
              ? 'block'
              : 'grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start'
          }
        >
          <article
            className={`${
              focusMode ? 'max-w-2xl mx-auto' : 'lg:col-span-8 max-w-2xl'
            } [perspective:1400px]`}
          >
            {!focusMode && history.length > 0 && (
              <nav
                aria-label="Story path breadcrumbs"
                className="mb-5 pb-3 border-b border-stone-200/70 dark:border-slate-800/80"
              >
                <ol
                  ref={breadcrumbListRef}
                  className="flex items-center gap-1.5 overflow-x-auto text-xs text-stone-500 dark:text-stone-400"
                >
                  {history.map((nodeId, idx) => {
                    const node = STORY_NODES[nodeId];
                    if (!node) return null;
                    const isCurrent = idx === history.length - 1;
                    return (
                      <li
                        key={`${nodeId}-${idx}`}
                        className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                      >
                        {idx > 0 && (
                          <ChevronRight
                            className="w-3.5 h-3.5 text-stone-300 dark:text-slate-600 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        {isCurrent ? (
                          <span
                            aria-current="step"
                            className="font-medium text-red-800 dark:text-red-400"
                          >
                            {node.title}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onJumpToHistoryIndex(idx)}
                            title={`Jump back to ${node.chapterNumber}: ${node.title}`}
                            className="text-stone-600 dark:text-stone-300 hover:text-red-800 dark:hover:text-red-400 hover:underline underline-offset-4 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-red-800 rounded px-0.5"
                          >
                            {node.title}
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </nav>
            )}

            <AnimatePresence mode="wait" custom={turnDirection}>
              <motion.div
                key={currentNode.id}
                custom={turnDirection}
                variants={prefersReducedMotion ? undefined : PAGE_TURN_VARIANTS}
                initial={prefersReducedMotion ? { opacity: 0 } : 'enter'}
                animate={prefersReducedMotion ? { opacity: 1 } : 'center'}
                exit={prefersReducedMotion ? { opacity: 0 } : 'exit'}
                transition={{ duration: prefersReducedMotion ? 0.05 : 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="origin-left"
              >
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium tracking-wide uppercase text-stone-500 dark:text-stone-400">
                  <span className="text-red-800 dark:text-red-400">{currentNode.chapterNumber}</span>
                  <span aria-hidden="true">·</span>
                  <span>{currentNode.location}</span>
                  <span aria-hidden="true">·</span>
                  <span>{currentNode.timeOfDay}</span>
                </div>

                <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-semibold tracking-tight text-stone-900 dark:text-stone-50 leading-[1.15] [text-wrap:balance]">
                  {currentNode.title}
                </h1>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 dark:border-slate-800 pb-3">
                  <div className="text-xs text-stone-500 dark:text-stone-400">
                    <span>{readingTimeText}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={onToggleBookmark}
                      aria-pressed={isBookmarked}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isBookmarked
                          ? 'border-red-800/40 dark:border-red-500/40 bg-red-50/70 dark:bg-red-950/30 text-red-900 dark:text-red-300'
                          : 'border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-stone-700 dark:text-stone-200 hover:border-stone-500 dark:hover:border-slate-500'
                      }`}
                    >
                      <Bookmark
                        className={`w-3.5 h-3.5 ${
                          isBookmarked
                            ? 'fill-red-800 text-red-800 dark:fill-red-400 dark:text-red-400'
                            : 'text-red-800 dark:text-red-400'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{isBookmarked ? 'Bookmarked' : 'Bookmark Scene'}</span>
                    </button>

                    {typeof window !== 'undefined' && 'speechSynthesis' in window && (
                      <button
                        type="button"
                        onClick={() => {
                          const synth = window.speechSynthesis;
                          if (!isReading) {
                            synth.cancel();
                            const text = `${currentNode.title}. ${currentNode.paragraphs.join(' ')}`;
                            const utterance = new SpeechSynthesisUtterance(text);
                            utterance.onend = () => {
                              setIsReading(false);
                              setIsPaused(false);
                            };
                            utterance.onerror = () => {
                              setIsReading(false);
                              setIsPaused(false);
                            };
                            synth.speak(utterance);
                            setIsReading(true);
                            setIsPaused(false);
                          } else if (isPaused) {
                            synth.resume();
                            setIsPaused(false);
                          } else {
                            synth.pause();
                            setIsPaused(true);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-stone-700 dark:text-stone-200 hover:border-stone-500 dark:hover:border-slate-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {!isReading ? (
                          <>
                            <Volume2 className="w-3.5 h-3.5 text-red-800 dark:text-red-400" aria-hidden="true" />
                            <span>Listen Aloud</span>
                          </>
                        ) : isPaused ? (
                          <>
                            <Play className="w-3.5 h-3.5 text-red-800 dark:text-red-400" aria-hidden="true" />
                            <span>Resume Reading</span>
                          </>
                        ) : (
                          <>
                            <Pause className="w-3.5 h-3.5 text-red-800 dark:text-red-400" aria-hidden="true" />
                            <span>Pause Audio</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {!focusMode && (
                  <SceneIllustration
                    image={scenePlate}
                    vignette={currentNode.vignette}
                    location={`${currentNode.act} — ${currentNode.location}`}
                  />
                )}

                <div
                  className={`${focusMode ? 'mt-7 ' : ''}space-y-5 font-[family-name:var(--font-serif)] text-stone-800 dark:text-stone-200 ${
                    largeText
                      ? 'text-lg sm:text-[1.18rem] leading-[1.82]'
                      : 'text-base sm:text-[1.07rem] leading-[1.78]'
                  }`}
                >
                  {currentNode.paragraphs.map((para, idx) => (
                    <p key={idx} className={idx === 0 ? 'editorial-dropcap' : ''}>
                      {para}
                    </p>
                  ))}
                </div>

                {currentNode.pullQuote && (
                  <blockquote className="my-8 py-5 border-y border-stone-200 dark:border-slate-800 text-center">
                    <p className="font-[family-name:var(--font-display)] italic text-xl sm:text-2xl text-stone-900 dark:text-stone-100">
                      {currentNode.pullQuote}
                    </p>
                  </blockquote>
                )}

                {unlockedKeepsake && (
                  <div className="my-8 p-5 rounded-xl border border-stone-200 dark:border-slate-800 bg-stone-100/70 dark:bg-slate-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-medium tracking-wider uppercase text-red-800 dark:text-red-400">
                        Keepsake Collected
                      </p>
                      <h3 className="mt-1 font-[family-name:var(--font-display)] text-base font-semibold text-stone-900 dark:text-stone-100">
                        {unlockedKeepsake.name}
                      </h3>
                      <p className="mt-1 text-sm text-stone-600 dark:text-stone-300">
                        {unlockedKeepsake.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigateView('keepsakes')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-stone-800 dark:text-stone-200 hover:border-stone-500 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>View Keepsakes</span>
                    </button>
                  </div>
                )}

                {!currentNode.isEnding ? (
                  <section
                    aria-label="Story choices"
                    className="mt-10 pt-8 border-t border-stone-200 dark:border-slate-800"
                  >
                    {familyModeEnabled && (
                      <div className="mb-5 p-4 rounded-xl border border-red-800/25 dark:border-red-500/30 bg-red-50/50 dark:bg-red-950/20 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 text-sm">
                          <Users
                            className="w-4 h-4 text-red-800 dark:text-red-400 shrink-0"
                            aria-hidden="true"
                          />
                          <div>
                            <span className="font-semibold text-stone-900 dark:text-stone-100">
                              {activeReader}&rsquo;s Turn
                            </span>
                            <span aria-hidden="true" className="mx-2 text-stone-300 dark:text-slate-700">
                              ·
                            </span>
                            <span className="text-xs text-stone-600 dark:text-stone-300">
                              Next up: {nextReader}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 text-xs">
                          <button
                            type="button"
                            onClick={onSkipFamilyTurn}
                            className="font-medium text-stone-600 dark:text-stone-300 hover:text-red-800 dark:hover:text-red-400 hover:underline cursor-pointer"
                          >
                            Skip Turn
                          </button>
                          <button
                            type="button"
                            onClick={() => setFamilyModalOpen(true)}
                            className="font-medium text-red-800 dark:text-red-400 hover:underline cursor-pointer"
                          >
                            Edit Readers
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-4 mb-4">
                      <h2 className="text-xs font-semibold uppercase tracking-widest text-stone-500 dark:text-stone-400">
                        Choose What Todd Does Next
                      </h2>
                      <span className="hidden sm:inline text-[11px] text-stone-400 dark:text-stone-500">
                        {currentNode.choices.length >= 2
                          ? 'Use ← / → keys to choose'
                          : 'Press → to continue'}
                      </span>
                    </div>

                    <div className="space-y-3.5">
                      {currentNode.choices.map((choice, idx) => {
                        const alreadyVisited = visitedNodes.includes(choice.nextNodeId);
                        const shortcutKey =
                          currentNode.choices.length >= 2
                            ? idx === 0
                              ? '←'
                              : idx === 1
                              ? '→'
                              : null
                            : idx === 0
                            ? '→'
                            : null;
                        return (
                          <button
                            key={choice.id}
                            type="button"
                            onClick={() => onChoose(choice.nextNodeId)}
                            className="w-full text-left group p-5 rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#141C25] hover:border-red-800/70 dark:hover:border-red-500/70 hover:shadow-sm transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-red-800"
                          >
                            <div className="flex items-start justify-between gap-4">
                              <div>
                                <div className="flex flex-wrap items-center gap-2 text-xs text-stone-400 dark:text-stone-500 tabular-nums">
                                  <span>Option {String.fromCharCode(65 + idx)}</span>
                                  {shortcutKey && (
                                    <>
                                      <span aria-hidden="true" className="hidden sm:inline">
                                        ·
                                      </span>
                                      <kbd className="hidden sm:inline font-sans text-[11px] text-stone-400 dark:text-stone-500">
                                        Press {shortcutKey}
                                      </kbd>
                                    </>
                                  )}
                                  {alreadyVisited && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="text-stone-500 dark:text-stone-400">
                                        Explored Previously
                                      </span>
                                    </>
                                  )}
                                </div>
                                <h3 className="mt-1 font-[family-name:var(--font-display)] text-lg font-semibold text-stone-900 dark:text-stone-100 group-hover:text-red-800 dark:group-hover:text-red-400 transition-colors">
                                  {choice.label}
                                </h3>
                                <p className="mt-1.5 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
                                  {choice.hint}
                                </p>
                              </div>
                              <span className="mt-1 p-2 rounded-lg bg-stone-100 dark:bg-slate-800 text-stone-600 dark:text-stone-300 group-hover:bg-red-800 group-hover:text-white dark:group-hover:bg-red-700 transition-colors shrink-0">
                                <ArrowRight className="w-4 h-4" aria-hidden="true" />
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                ) : (
                  <section
                    aria-label="Story ending"
                    className="mt-10 pt-8 border-t border-stone-200 dark:border-slate-800"
                  >
                    <div className="p-6 sm:p-7 rounded-xl border border-stone-200 dark:border-slate-800 bg-stone-100/70 dark:bg-[#141C25]">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-medium tracking-wider uppercase text-red-800 dark:text-red-400 tabular-nums">
                        <span>{currentNode.endingNumber}</span>
                        <span aria-hidden="true">·</span>
                        <span>{unlockedEndings.length} of 5 Endings Unlocked</span>
                      </div>

                      <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold text-stone-900 dark:text-stone-50">
                        {currentNode.endingTitle}
                      </h2>

                      <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
                        {currentNode.endingSummary}
                      </p>

                      {(familyModeEnabled || familyTurnLog.length > 0) && (
                        <p className="mt-3 text-xs text-stone-500 dark:text-stone-400">
                          Read together by{' '}
                          <strong className="font-medium text-stone-800 dark:text-stone-200">
                            {(familyTurnLog.length > 0
                              ? Array.from(new Set(familyTurnLog.map((t) => t.readerName)))
                              : safeReaders
                            ).join(', ')}
                          </strong>
                          {familyTurnLog.length > 0 && ` · ${familyTurnLog.length} shared turns`}
                        </p>
                      )}

                      <div className="mt-6 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={onRestart}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-red-800 hover:bg-red-900 dark:bg-red-700 dark:hover:bg-red-600 text-stone-50 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4" aria-hidden="true" />
                          <span>Play Again for Another Ending</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setPostcardOpen(true)}
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-red-800/40 dark:border-red-500/40 bg-red-50/70 dark:bg-red-950/30 text-red-900 dark:text-red-300 text-sm font-medium hover:border-red-800 dark:hover:border-red-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Mail className="w-4 h-4" aria-hidden="true" />
                          <span>Keepsake Postcard</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onNavigateView('map')}
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-stone-800 dark:text-stone-200 text-sm font-medium hover:border-stone-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Compass className="w-4 h-4" aria-hidden="true" />
                          <span>Inspect Story Map</span>
                        </button>
                      </div>
                    </div>
                  </section>
                )}

                {/* Book Page-Turn Navigation Strip */}
                <nav
                  aria-label="Page navigation"
                  className="mt-8 pt-5 border-t border-stone-200/80 dark:border-slate-800/80 flex items-center justify-between gap-4 text-xs"
                >
                  {history.length > 1 ? (
                    <button
                      type="button"
                      onClick={onStepBack}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-stone-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 text-stone-700 dark:text-stone-200 hover:border-stone-400 dark:hover:border-slate-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Previous Page</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onShowCover}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-stone-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 text-stone-700 dark:text-stone-200 hover:border-stone-400 dark:hover:border-slate-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Cover Page</span>
                    </button>
                  )}

                  <span className="text-stone-500 dark:text-stone-400 tabular-nums text-center">
                    Page {history.length}
                    <span aria-hidden="true" className="hidden sm:inline mx-1.5 text-stone-300 dark:text-slate-700">
                      ·
                    </span>
                    <span className="hidden sm:inline">{currentNode.chapterNumber}</span>
                  </span>

                  {!currentNode.isEnding && currentNode.choices.length === 1 ? (
                    <button
                      type="button"
                      onClick={() => onChoose(currentNode.choices[0].nextNodeId)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-red-800 hover:bg-red-900 dark:bg-red-700 dark:hover:bg-red-600 text-stone-50 font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Turn Page</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  ) : !currentNode.isEnding ? (
                    <span className="text-stone-400 dark:text-stone-500 text-right">
                      Choose Option A or B
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={onRestart}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-stone-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 text-stone-700 dark:text-stone-200 hover:border-stone-400 dark:hover:border-slate-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>First Page</span>
                    </button>
                  )}
                </nav>
              </motion.div>
            </AnimatePresence>
          </article>

          {!focusMode && (
            <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            <div className="p-5 rounded-xl border border-stone-200 dark:border-slate-800 bg-white/70 dark:bg-[#131B24]/80">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-stone-500 dark:text-stone-400">
                Your Route So Far
              </h2>

              <ol className="mt-4 space-y-2.5 text-sm">
                {history.map((nodeId, idx) => {
                  const node = STORY_NODES[nodeId];
                  if (!node) return null;
                  const isCurrent = idx === history.length - 1;
                  const turnCredit = idx > 0 ? familyTurnLog[idx - 1]?.readerName : undefined;
                  return (
                    <li key={`${nodeId}-${idx}`} className="flex items-baseline gap-2.5">
                      <span className="text-xs font-mono text-stone-400 dark:text-stone-500 tabular-nums shrink-0">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <div className="min-w-0">
                        {isCurrent ? (
                          <span className="font-medium text-red-800 dark:text-red-400">
                            {node.title}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onJumpToHistoryIndex(idx)}
                            className="text-left text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white hover:underline transition-colors cursor-pointer"
                          >
                            {node.title}
                          </button>
                        )}
                        {turnCredit && (
                          <p className="text-[11px] text-stone-400 dark:text-stone-500">
                            Chosen by {turnCredit}
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>

            <div className="p-5 rounded-xl border border-stone-200 dark:border-slate-800 bg-white/70 dark:bg-[#131B24]/80">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-stone-500 dark:text-stone-400">
                Archive Progress
              </h2>
              <dl className="mt-4 divide-y divide-stone-200/80 dark:divide-slate-800 text-sm tabular-nums">
                <div className="py-2.5 flex items-center justify-between">
                  <dt className="text-stone-600 dark:text-stone-300">Endings Unlocked</dt>
                  <dd className="font-semibold text-stone-900 dark:text-stone-100">
                    {unlockedEndings.length} / {totalEndings}
                  </dd>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <dt className="text-stone-600 dark:text-stone-300">Keepsakes Found</dt>
                  <dd className="font-semibold text-stone-900 dark:text-stone-100">
                    {collectedKeepsakes.length} / {totalKeepsakes}
                  </dd>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <dt className="text-stone-600 dark:text-stone-300">Scenes Explored</dt>
                  <dd className="font-semibold text-stone-900 dark:text-stone-100">
                    {visitedNodes.length} / {Object.keys(STORY_NODES).length}
                  </dd>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <dt className="text-stone-600 dark:text-stone-300">Sections Completed</dt>
                  <dd className="font-semibold text-stone-900 dark:text-stone-100">
                    {
                      STORY_SECTIONS.filter((sec) =>
                        sec.nodeIds.every((id) => visitedNodes.includes(id))
                      ).length
                    }{' '}
                    / {STORY_SECTIONS.length}
                  </dd>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <dt className="text-stone-600 dark:text-stone-300">Words Read</dt>
                  <dd className="font-semibold text-stone-900 dark:text-stone-100">
                    {visitedNodes
                      .reduce((sum, id) => {
                        const n = STORY_NODES[id];
                        if (!n) return sum;
                        return (
                          sum + n.paragraphs.reduce((pSum, p) => pSum + p.split(/\s+/).length, 0)
                        );
                      }, 0)
                      .toLocaleString()}
                  </dd>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <dt className="text-stone-600 dark:text-stone-300">Saved Bookmarks</dt>
                  <dd className="font-semibold text-stone-900 dark:text-stone-100">
                    {bookmarksCount}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 pt-4 border-t border-stone-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onNavigateView('map')}
                  className="text-xs font-medium text-red-800 dark:text-red-400 hover:underline cursor-pointer"
                >
                  Open Story Map
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateView('bookmarks')}
                  className="text-xs font-medium text-stone-600 dark:text-stone-300 hover:underline cursor-pointer"
                >
                  Bookmarks
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateView('keepsakes')}
                  className="text-xs font-medium text-stone-600 dark:text-stone-300 hover:underline cursor-pointer"
                >
                  Keepsakes
                </button>
              </div>
            </div>
          </aside>
          )}
        </div>

        {/* StoryReader Footer with Copy Node Link & Social Progress Share */}
        {!focusMode && (
        <footer className="mt-12 pt-6 border-t border-stone-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
            <span className="font-medium text-stone-800 dark:text-stone-200">
              {currentNode.chapterNumber}: {currentNode.title}
            </span>
            <span aria-hidden="true" className="mx-2 text-stone-300 dark:text-slate-700">
              ·
            </span>
            <span>
              {unlockedEndings.length} / {totalEndings} Endings · {collectedKeepsakes.length} /{' '}
              {totalKeepsakes} Keepsakes
            </span>
          </div>

          <div className="relative flex flex-wrap items-center gap-2.5">
            {(() => {
              const nodeUrl =
                typeof window !== 'undefined'
                  ? `${window.location.origin}${window.location.pathname}?node=${encodeURIComponent(
                      currentNode.id
                    )}`
                  : '';
              const shareMessage = currentNode.isEnding
                ? `I reached “${currentNode.endingTitle ?? currentNode.title}” in “The Magical Ride to the Christmas Market” (${unlockedEndings.length}/5 endings & ${collectedKeepsakes.length}/${totalKeepsakes} keepsakes discovered).`
                : `Reading “${currentNode.title}” in “The Magical Ride to the Christmas Market” (${unlockedEndings.length}/5 endings & ${collectedKeepsakes.length}/${totalKeepsakes} keepsakes discovered).`;

              return (
                <>
                  <button
                    type="button"
                    onClick={() => void copySceneLink(nodeUrl)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-stone-800 dark:text-stone-200 hover:border-stone-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                        <span>Scene Link Copied</span>
                      </>
                    ) : (
                      <>
                        <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copy Scene Link</span>
                      </>
                    )}
                  </button>

                  <ShareMenu
                    title={`The Magical Ride — ${currentNode.title}`}
                    message={shareMessage}
                    url={nodeUrl}
                    buttonLabel="Share To"
                    variant="primary"
                    placement="top"
                    align="right"
                    shareCount={shareCount}
                    onShare={onRecordShare}
                  />
                </>
              );
            })()}
          </div>
        </footer>
        )}
      </div>

      {postcardOpen && currentNode.isEnding && (
        <PostcardModal
          endingNode={currentNode}
          history={history}
          collectedKeepsakes={collectedKeepsakes}
          unlockedEndings={unlockedEndings}
          initialDark={isDark}
          familyReaders={
            familyModeEnabled || familyTurnLog.length > 0
              ? familyTurnLog.length > 0
                ? Array.from(new Set(familyTurnLog.map((t) => t.readerName)))
                : safeReaders
              : undefined
          }
          onClose={() => setPostcardOpen(false)}
          onShareRecorded={onRecordShare}
        />
      )}

      {familyModalOpen && (
        <FamilyTurnsModal
          enabled={familyModeEnabled}
          readers={safeReaders}
          onSave={onSaveFamilyTurns}
          onClose={() => setFamilyModalOpen(false)}
        />
      )}
    </div>
  );
};
