import { useEffect, useRef, useState } from 'react';
import { Header, AppView } from './components/Header';
import { SnowCanvas } from './components/SnowCanvas';
import { StoryReader } from './components/StoryReader';
import { StoryMap } from './components/StoryMap';
import { KeepsakesGallery } from './components/KeepsakesGallery';
import { BookmarksView, StoryBookmark } from './components/BookmarksView';
import { OriginalEssay } from './components/OriginalEssay';
import { CelebrationConfetti } from './components/CelebrationConfetti';
import {
  NODE_SOUND_MOOD,
  SOUND_TRACK_URLS,
  SoundMood,
  STORY_NODES,
} from './data/storyData';
import {
  AmbientLayers,
  AmbientSoundscapeEngine,
  DEFAULT_AMBIENT_LAYERS,
} from './audio/ambientEngine';
import { SoundSourceMode } from './components/AudioControlBar';
import { exportSelfContainedHtml } from './utils/exportStandaloneHtml';

const STORAGE_KEY = 'magical_ride_story_v1';

interface SavedProgress {
  currentNodeId: string;
  history: string[];
  visitedNodes: string[];
  unlockedEndings: string[];
  collectedKeepsakes: string[];
  bookmarks: StoryBookmark[];
  isDark: boolean;
  snowEnabled: boolean;
  largeText: boolean;
  soundMode: SoundSourceMode;
  soundVolume: number;
  soundLayers: AmbientLayers;
  shareCount: number;
  familyModeEnabled: boolean;
  familyReaders: string[];
  familyTurnIndex: number;
  familyTurnLog: Array<{ nodeId: string; readerName: string }>;
}

const DEFAULT_PROGRESS: SavedProgress = {
  currentNodeId: 'mall_collision',
  history: ['mall_collision'],
  visitedNodes: ['mall_collision'],
  unlockedEndings: [],
  collectedKeepsakes: [],
  bookmarks: [],
  isDark: false,
  snowEnabled: true,
  largeText: false,
  soundMode: 'ambient',
  soundVolume: 0.45,
  soundLayers: { ...DEFAULT_AMBIENT_LAYERS },
  shareCount: 0,
  familyModeEnabled: false,
  familyReaders: ['Reader 1', 'Reader 2'],
  familyTurnIndex: 0,
  familyTurnLog: [],
};

function loadProgress(): SavedProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    const validNode = parsed.currentNodeId && STORY_NODES[parsed.currentNodeId];
    return {
      currentNodeId: validNode ? parsed.currentNodeId! : DEFAULT_PROGRESS.currentNodeId,
      history:
        Array.isArray(parsed.history) && parsed.history.length > 0
          ? parsed.history.filter((id) => Boolean(STORY_NODES[id]))
          : DEFAULT_PROGRESS.history,
      visitedNodes: Array.isArray(parsed.visitedNodes)
        ? parsed.visitedNodes.filter((id) => Boolean(STORY_NODES[id]))
        : DEFAULT_PROGRESS.visitedNodes,
      unlockedEndings: Array.isArray(parsed.unlockedEndings) ? parsed.unlockedEndings : [],
      collectedKeepsakes: Array.isArray(parsed.collectedKeepsakes) ? parsed.collectedKeepsakes : [],
      bookmarks: Array.isArray(parsed.bookmarks)
        ? parsed.bookmarks.filter(
            (b): b is StoryBookmark =>
              Boolean(b && typeof b.nodeId === 'string' && STORY_NODES[b.nodeId])
          )
        : [],
      isDark: Boolean(parsed.isDark),
      snowEnabled: parsed.snowEnabled !== undefined ? Boolean(parsed.snowEnabled) : true,
      largeText: Boolean(parsed.largeText),
      soundMode: parsed.soundMode === 'lyria' ? 'lyria' : 'ambient',
      soundVolume:
        typeof parsed.soundVolume === 'number' && parsed.soundVolume >= 0 && parsed.soundVolume <= 1
          ? parsed.soundVolume
          : 0.45,
      soundLayers: {
        wind: parsed.soundLayers?.wind !== undefined ? Boolean(parsed.soundLayers.wind) : true,
        crowds: parsed.soundLayers?.crowds !== undefined ? Boolean(parsed.soundLayers.crowds) : true,
        sleighBells:
          parsed.soundLayers?.sleighBells !== undefined
            ? Boolean(parsed.soundLayers.sleighBells)
            : true,
        chimes: parsed.soundLayers?.chimes !== undefined ? Boolean(parsed.soundLayers.chimes) : true,
      },
      shareCount:
        typeof parsed.shareCount === 'number' && parsed.shareCount >= 0
          ? Math.floor(parsed.shareCount)
          : 0,
      familyModeEnabled: Boolean(parsed.familyModeEnabled),
      familyReaders:
        Array.isArray(parsed.familyReaders) && parsed.familyReaders.length >= 2
          ? parsed.familyReaders
              .slice(0, 6)
              .map((r, i) => (typeof r === 'string' && r.trim() ? r.trim() : `Reader ${i + 1}`))
          : DEFAULT_PROGRESS.familyReaders,
      familyTurnIndex:
        typeof parsed.familyTurnIndex === 'number' && parsed.familyTurnIndex >= 0
          ? Math.floor(parsed.familyTurnIndex)
          : 0,
      familyTurnLog: Array.isArray(parsed.familyTurnLog)
        ? parsed.familyTurnLog.filter(
            (entry): entry is { nodeId: string; readerName: string } =>
              Boolean(
                entry &&
                  typeof entry.nodeId === 'string' &&
                  typeof entry.readerName === 'string'
              )
          )
        : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

function getInitialNodeFromUrl(): string | null {
  try {
    const param = new URLSearchParams(window.location.search).get('node');
    if (param && STORY_NODES[param]) return param;
  } catch {
    // Ignore URL parsing issues
  }
  return null;
}

export default function App() {
  const [initialUrlNode] = useState<string | null>(() => getInitialNodeFromUrl());
  const [progress, setProgress] = useState<SavedProgress>(() => {
    const base = loadProgress();
    if (!initialUrlNode) return base;
    const node = STORY_NODES[initialUrlNode];
    return {
      ...base,
      currentNodeId: initialUrlNode,
      history: base.history[base.history.length - 1] === initialUrlNode
        ? base.history
        : [initialUrlNode],
      visitedNodes: base.visitedNodes.includes(initialUrlNode)
        ? base.visitedNodes
        : [...base.visitedNodes, initialUrlNode],
      unlockedEndings:
        node.isEnding && !base.unlockedEndings.includes(initialUrlNode)
          ? [...base.unlockedEndings, initialUrlNode]
          : base.unlockedEndings,
      collectedKeepsakes:
        node.keepsakeId && !base.collectedKeepsakes.includes(node.keepsakeId)
          ? [...base.collectedKeepsakes, node.keepsakeId]
          : base.collectedKeepsakes,
    };
  });
  const [activeView, setActiveView] = useState<AppView>('story');
  const [showCover, setShowCover] = useState<boolean>(() => !initialUrlNode);
  const [focusMode, setFocusMode] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<string | null>(null);
  const [celebrationBurst, setCelebrationBurst] = useState<number>(0);

  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const ambientEngineRef = useRef<AmbientSoundscapeEngine | null>(null);
  const scoreAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', progress.isDark);
  }, [progress.isDark]);

  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      if (activeView === 'story' && !showCover) {
        url.searchParams.set('node', progress.currentNodeId);
      } else {
        url.searchParams.delete('node');
      }
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Ignore history API errors in restricted environments
    }
  }, [activeView, showCover, progress.currentNodeId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  useEffect(() => {
    return () => {
      ambientEngineRef.current?.dispose();
      ambientEngineRef.current = null;
    };
  }, []);

  const currentNode = STORY_NODES[progress.currentNodeId] ?? STORY_NODES.mall_collision;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;

      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target?.isContentEditable
      ) {
        return;
      }

      if (document.querySelector('[role="dialog"], [role="menu"]')) {
        return;
      }

      if (e.key === 'Escape' && focusMode) {
        setFocusMode(false);
        return;
      }

      if (activeView !== 'story' || showCover || e.repeat) return;

      if (e.key === 'ArrowLeft') {
        if (currentNode.choices.length >= 2) {
          e.preventDefault();
          visitNode(currentNode.choices[0].nextNodeId, true);
        } else if (progress.history.length > 1) {
          e.preventDefault();
          handleStepBack();
        }
      } else if (e.key === 'ArrowRight') {
        if (currentNode.choices.length >= 2) {
          e.preventDefault();
          visitNode(currentNode.choices[1].nextNodeId, true);
        } else if (currentNode.choices.length === 1) {
          e.preventDefault();
          visitNode(currentNode.choices[0].nextNodeId, true);
        }
      } else if (e.key === 'Backspace' && progress.history.length > 1) {
        e.preventDefault();
        handleStepBack();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [focusMode, activeView, showCover, currentNode, progress.history.length]);
  const activeMood: SoundMood = showCover
    ? 'cozy_mall'
    : NODE_SOUND_MOOD[currentNode.id] ?? 'cozy_mall';

  useEffect(() => {
    if (!ambientEngineRef.current) {
      ambientEngineRef.current = new AmbientSoundscapeEngine();
    }
    const engine = ambientEngineRef.current;
    engine.setVolume(progress.soundVolume);
    engine.setLayers(progress.soundLayers);
    engine.setMood(activeMood);

    const audioEl = scoreAudioRef.current;
    if (audioEl) {
      audioEl.volume = progress.soundVolume;
    }

    if (!soundEnabled) {
      engine.stop();
      audioEl?.pause();
      return;
    }

    engine.start();

    if (progress.soundMode === 'lyria' && audioEl) {
      const staticTrackUrl = SOUND_TRACK_URLS[activeMood];
      if (!audioEl.src.endsWith(staticTrackUrl)) {
        audioEl.src = staticTrackUrl;
      }
      audioEl
        .play()
        .then(() => {
          engine.setDucked(true);
        })
        .catch(() => {
          engine.setDucked(false);
        });
    } else {
      audioEl?.pause();
      engine.setDucked(false);
    }
  }, [
    soundEnabled,
    progress.soundMode,
    progress.soundVolume,
    progress.soundLayers,
    activeMood,
  ]);

  const handleToggleSound = () => {
    if (!ambientEngineRef.current) {
      ambientEngineRef.current = new AmbientSoundscapeEngine();
    }
    if (!soundEnabled) {
      ambientEngineRef.current.setVolume(progress.soundVolume);
      ambientEngineRef.current.setLayers(progress.soundLayers);
      ambientEngineRef.current.setMood(activeMood);
      ambientEngineRef.current.start();
      setSoundEnabled(true);
    } else {
      ambientEngineRef.current.stop();
      scoreAudioRef.current?.pause();
      setSoundEnabled(false);
    }
  };

  const handleToggleFocusMode = () => {
    setFocusMode((prev) => {
      const next = !prev;
      if (next) {
        setActiveView('story');
        setShowCover(false);
      }
      return next;
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExportHtml = async () => {
    if (exportProgress) return;
    setExportProgress('Packing HTML (0%)…');
    try {
      await exportSelfContainedHtml((done, total) => {
        const pct = Math.round((done / total) * 100);
        setExportProgress(`Packing HTML (${pct}%)…`);
      });
    } finally {
      setExportProgress(null);
    }
  };

  const visitNode = (nodeId: string, pushToHistory: boolean) => {
    const target = STORY_NODES[nodeId];
    if (!target) return;

    const isEndingCelebration = Boolean(
      target.isEnding && (pushToHistory || !progress.unlockedEndings.includes(nodeId))
    );
    const isNewKeepsake = Boolean(
      target.keepsakeId && !progress.collectedKeepsakes.includes(target.keepsakeId)
    );
    const isFirstFlight =
      nodeId === 'takeoff_philadelphia' && !progress.visitedNodes.includes('takeoff_philadelphia');
    const isFinalNodeForCartographer =
      !progress.visitedNodes.includes(nodeId) &&
      progress.visitedNodes.length + 1 >= Object.keys(STORY_NODES).length;

    if (isEndingCelebration || isNewKeepsake || isFirstFlight || isFinalNodeForCartographer) {
      setCelebrationBurst((c) => c + 1);
    }

    setProgress((prev) => {
      const nextVisited = prev.visitedNodes.includes(nodeId)
        ? prev.visitedNodes
        : [...prev.visitedNodes, nodeId];

      const nextEndings =
        target.isEnding && !prev.unlockedEndings.includes(nodeId)
          ? [...prev.unlockedEndings, nodeId]
          : prev.unlockedEndings;

      const nextKeepsakes =
        target.keepsakeId && !prev.collectedKeepsakes.includes(target.keepsakeId)
          ? [...prev.collectedKeepsakes, target.keepsakeId]
          : prev.collectedKeepsakes;

      const nextHistory = pushToHistory ? [...prev.history, nodeId] : [nodeId];
      const safeReaders =
        prev.familyReaders.length >= 2 ? prev.familyReaders : DEFAULT_PROGRESS.familyReaders;
      const activeReader = safeReaders[prev.familyTurnIndex % safeReaders.length];

      const nextTurnLog = pushToHistory
        ? prev.familyModeEnabled
          ? [...prev.familyTurnLog, { nodeId, readerName: activeReader }]
          : prev.familyTurnLog
        : [];
      const nextTurnIndex =
        pushToHistory && prev.familyModeEnabled
          ? (prev.familyTurnIndex + 1) % safeReaders.length
          : pushToHistory
          ? prev.familyTurnIndex
          : 0;

      return {
        ...prev,
        currentNodeId: nodeId,
        history: nextHistory,
        visitedNodes: nextVisited,
        unlockedEndings: nextEndings,
        collectedKeepsakes: nextKeepsakes,
        familyTurnLog: nextTurnLog,
        familyTurnIndex: nextTurnIndex,
      };
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartFresh = () => {
    setProgress((prev) => ({
      ...prev,
      currentNodeId: 'mall_collision',
      history: ['mall_collision'],
      visitedNodes: prev.visitedNodes.includes('mall_collision')
        ? prev.visitedNodes
        : [...prev.visitedNodes, 'mall_collision'],
      familyTurnIndex: 0,
      familyTurnLog: [],
    }));
    setShowCover(false);
    setActiveView('story');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleContinue = () => {
    setShowCover(false);
    setActiveView('story');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStepBack = () => {
    setProgress((prev) => {
      if (prev.history.length <= 1) return prev;
      const nextHistory = prev.history.slice(0, -1);
      const safeReaders =
        prev.familyReaders.length >= 2 ? prev.familyReaders : DEFAULT_PROGRESS.familyReaders;
      return {
        ...prev,
        currentNodeId: nextHistory[nextHistory.length - 1],
        history: nextHistory,
        familyTurnLog: prev.familyTurnLog.slice(0, Math.max(0, nextHistory.length - 1)),
        familyTurnIndex: prev.familyModeEnabled
          ? (prev.familyTurnIndex - 1 + safeReaders.length) % safeReaders.length
          : prev.familyTurnIndex,
      };
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToHistoryIndex = (index: number) => {
    setProgress((prev) => {
      if (index < 0 || index >= prev.history.length) return prev;
      const sliced = prev.history.slice(0, index + 1);
      const safeReaders =
        prev.familyReaders.length >= 2 ? prev.familyReaders : DEFAULT_PROGRESS.familyReaders;
      return {
        ...prev,
        currentNodeId: sliced[sliced.length - 1],
        history: sliced,
        familyTurnLog: prev.familyTurnLog.slice(0, index),
        familyTurnIndex: index % safeReaders.length,
      };
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpFromMapOrKeepsake = (nodeId: string) => {
    const existingIdx = progress.history.indexOf(nodeId);
    if (existingIdx !== -1) {
      handleJumpToHistoryIndex(existingIdx);
    } else {
      visitNode(nodeId, false);
    }
    setShowCover(false);
    setActiveView('story');
  };

  const handleToggleBookmark = (nodeId: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarks.some((b) => b.nodeId === nodeId);
      if (exists) {
        return {
          ...prev,
          bookmarks: prev.bookmarks.filter((b) => b.nodeId !== nodeId),
        };
      }
      const nextBookmark: StoryBookmark = {
        nodeId,
        savedAt: new Date().toISOString(),
        history: prev.currentNodeId === nodeId ? [...prev.history] : undefined,
      };
      return {
        ...prev,
        bookmarks: [nextBookmark, ...prev.bookmarks],
      };
    });
  };

  const handleRemoveBookmark = (nodeId: string) => {
    setProgress((prev) => ({
      ...prev,
      bookmarks: prev.bookmarks.filter((b) => b.nodeId !== nodeId),
    }));
  };

  const handleJumpToBookmark = (bookmark: StoryBookmark) => {
    const target = STORY_NODES[bookmark.nodeId];
    if (!target) return;

    const validHistory =
      Array.isArray(bookmark.history) &&
      bookmark.history.length > 0 &&
      bookmark.history[bookmark.history.length - 1] === bookmark.nodeId
        ? bookmark.history.filter((id) => Boolean(STORY_NODES[id]))
        : null;

    if (validHistory && validHistory.length > 0) {
      setProgress((prev) => ({
        ...prev,
        currentNodeId: bookmark.nodeId,
        history: validHistory,
        visitedNodes: prev.visitedNodes.includes(bookmark.nodeId)
          ? prev.visitedNodes
          : [...prev.visitedNodes, bookmark.nodeId],
      }));
      setShowCover(false);
      setActiveView('story');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      handleJumpFromMapOrKeepsake(bookmark.nodeId);
    }
  };

  const handleResetAllArchive = () => {
    setProgress((prev) => ({
      ...DEFAULT_PROGRESS,
      isDark: prev.isDark,
      snowEnabled: prev.snowEnabled,
      largeText: prev.largeText,
      soundMode: prev.soundMode,
      soundVolume: prev.soundVolume,
      soundLayers: prev.soundLayers,
      shareCount: prev.shareCount,
      familyModeEnabled: prev.familyModeEnabled,
      familyReaders: prev.familyReaders,
    }));
    setFocusMode(false);
    setShowCover(true);
    setActiveView('story');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isPureFocus = focusMode && activeView === 'story' && !showCover;

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] dark:bg-[#0E141B] text-stone-900 dark:text-stone-100">
      <audio ref={scoreAudioRef} loop preload="none" />
      <SnowCanvas enabled={progress.snowEnabled && !isPureFocus} isDark={progress.isDark} />
      <CelebrationConfetti burstKey={celebrationBurst} />

      {!isPureFocus && (
        <Header
          activeView={activeView}
          onSelectView={(view) => {
            setActiveView(view);
            if (view === 'story' && progress.history.length > 1) {
              setShowCover(false);
            }
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          hasStarted={!showCover}
          onPrimaryAction={handleStartFresh}
          onGoCover={() => {
            setFocusMode(false);
            setActiveView('story');
            setShowCover(true);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      <main className="flex-1 relative z-10">
        {activeView === 'story' && (
          <StoryReader
            showCover={showCover}
            focusMode={isPureFocus}
            currentNode={currentNode}
            history={progress.history}
            visitedNodes={progress.visitedNodes}
            unlockedEndings={progress.unlockedEndings}
            collectedKeepsakes={progress.collectedKeepsakes}
            isBookmarked={progress.bookmarks.some((b) => b.nodeId === currentNode.id)}
            bookmarksCount={progress.bookmarks.length}
            isDark={progress.isDark}
            snowEnabled={progress.snowEnabled}
            largeText={progress.largeText}
            soundEnabled={soundEnabled}
            soundMode={progress.soundMode}
            activeMood={activeMood}
            soundVolume={progress.soundVolume}
            soundLayers={progress.soundLayers}
            shareCount={progress.shareCount}
            familyModeEnabled={progress.familyModeEnabled}
            familyReaders={progress.familyReaders}
            familyTurnIndex={progress.familyTurnIndex}
            familyTurnLog={progress.familyTurnLog}
            exportProgress={exportProgress}
            onStartStory={handleStartFresh}
            onContinueStory={handleContinue}
            onChoose={(nextId) => visitNode(nextId, true)}
            onStepBack={handleStepBack}
            onJumpToHistoryIndex={handleJumpToHistoryIndex}
            onRestart={handleStartFresh}
            onShowCover={() => {
              setFocusMode(false);
              setShowCover(true);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onToggleBookmark={() => handleToggleBookmark(currentNode.id)}
            onToggleFocusMode={handleToggleFocusMode}
            onToggleTheme={() =>
              setProgress((prev) => ({ ...prev, isDark: !prev.isDark }))
            }
            onToggleSnow={() =>
              setProgress((prev) => ({ ...prev, snowEnabled: !prev.snowEnabled }))
            }
            onToggleTextSize={() =>
              setProgress((prev) => ({ ...prev, largeText: !prev.largeText }))
            }
            onToggleSound={handleToggleSound}
            onChangeSoundMode={(mode) =>
              setProgress((prev) => ({ ...prev, soundMode: mode }))
            }
            onChangeSoundVolume={(vol) =>
              setProgress((prev) => ({ ...prev, soundVolume: vol }))
            }
            onToggleSoundLayer={(layer) =>
              setProgress((prev) => ({
                ...prev,
                soundLayers: {
                  ...prev.soundLayers,
                  [layer]: !prev.soundLayers[layer],
                },
              }))
            }
            onResetSoundLayers={() =>
              setProgress((prev) => ({
                ...prev,
                soundLayers: { ...DEFAULT_AMBIENT_LAYERS },
              }))
            }
            onExportHtml={() => void handleExportHtml()}
            onRecordShare={() =>
              setProgress((prev) => ({ ...prev, shareCount: prev.shareCount + 1 }))
            }
            onSaveFamilyTurns={(enabled, readers) =>
              setProgress((prev) => ({
                ...prev,
                familyModeEnabled: enabled,
                familyReaders: readers,
                familyTurnIndex: prev.familyTurnIndex % Math.max(1, readers.length),
              }))
            }
            onSkipFamilyTurn={() =>
              setProgress((prev) => ({
                ...prev,
                familyTurnIndex:
                  (prev.familyTurnIndex + 1) % Math.max(1, prev.familyReaders.length),
              }))
            }
            onNavigateView={(view) => {
              setFocusMode(false);
              setActiveView(view);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeView === 'map' && (
          <StoryMap
            currentNodeId={progress.currentNodeId}
            visitedNodes={progress.visitedNodes}
            unlockedEndings={progress.unlockedEndings}
            collectedKeepsakes={progress.collectedKeepsakes}
            onJumpToNode={handleJumpFromMapOrKeepsake}
          />
        )}

        {activeView === 'keepsakes' && (
          <KeepsakesGallery
            collectedKeepsakes={progress.collectedKeepsakes}
            visitedNodes={progress.visitedNodes}
            onJumpToNode={handleJumpFromMapOrKeepsake}
          />
        )}

        {activeView === 'bookmarks' && (
          <BookmarksView
            bookmarks={progress.bookmarks}
            currentNodeId={progress.currentNodeId}
            onJumpToBookmark={handleJumpToBookmark}
            onRemoveBookmark={handleRemoveBookmark}
            onBackToStory={() => {
              setShowCover(false);
              setActiveView('story');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenMap={() => {
              setActiveView('map');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeView === 'original' && <OriginalEssay />}
      </main>

      {!isPureFocus && (
        <footer className="relative z-10 border-t border-stone-200/80 dark:border-slate-800/80 py-6 mt-12">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-500 dark:text-stone-400">
            <p>
              Adapted from{' '}
              <span className="font-medium text-stone-700 dark:text-stone-300">
                “The Magical Ride to the Christmas Market”
              </span>{' '}
              by Todd E. Jones (StoryVault by Copyflight, Dec 2025)
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => void handleExportHtml()}
                disabled={Boolean(exportProgress)}
                className="hover:text-red-800 dark:hover:text-red-400 underline-offset-4 hover:underline transition-colors cursor-pointer disabled:opacity-60"
              >
                {exportProgress ?? 'Export Self-Contained HTML'}
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={handleResetAllArchive}
                className="hover:text-red-800 dark:hover:text-red-400 underline-offset-4 hover:underline transition-colors cursor-pointer"
              >
                Reset Discovered Endings &amp; Keepsakes
              </button>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
