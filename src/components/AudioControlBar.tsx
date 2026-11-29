import React from 'react';
import { Music, Volume2 } from 'lucide-react';
import { SOUND_MOODS, SoundMood } from '../data/storyData';

export type SoundSourceMode = 'ambient' | 'lyria';

interface AudioControlBarProps {
  soundEnabled: boolean;
  soundMode: SoundSourceMode;
  activeMood: SoundMood;
  volume: number;
  onChangeMode: (mode: SoundSourceMode) => void;
  onChangeVolume: (vol: number) => void;
}

export const AudioControlBar: React.FC<AudioControlBarProps> = ({
  soundEnabled,
  soundMode,
  activeMood,
  volume,
  onChangeMode,
  onChangeVolume,
}) => {
  if (!soundEnabled) return null;

  const moodInfo = SOUND_MOODS[activeMood];

  return (
    <div className="border-b border-stone-200/70 dark:border-slate-800/80 bg-[#F4F0E8]/80 dark:bg-[#111922]/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-stone-700 dark:text-stone-300">
          <Music className="w-3.5 h-3.5 text-red-800 dark:text-red-400 shrink-0" aria-hidden="true" />
          <span className="font-medium text-stone-900 dark:text-stone-100">
            {moodInfo.label}
          </span>
          <span aria-hidden="true" className="text-stone-400 dark:text-slate-600">
            ·
          </span>
          <span className="text-stone-500 dark:text-stone-400">
            {soundMode === 'lyria' ? 'Pre-Recorded Instrumental Score' : moodInfo.instruments}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center p-0.5 rounded-lg border border-stone-200 dark:border-slate-700 bg-white/75 dark:bg-slate-800/75">
            <button
              type="button"
              onClick={() => onChangeMode('ambient')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                soundMode === 'ambient'
                  ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                  : 'text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white'
              }`}
            >
              Ambient Chimes
            </button>
            <button
              type="button"
              onClick={() => onChangeMode('lyria')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                soundMode === 'lyria'
                  ? 'bg-red-800 text-white dark:bg-red-700 dark:text-white'
                  : 'text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white'
              }`}
            >
              Instrumental Score
            </button>
          </div>

          <label className="inline-flex items-center gap-2 text-stone-600 dark:text-stone-300">
            <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="sr-only">Soundscape volume</span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(volume * 100)}
              onChange={(e) => onChangeVolume(Number(e.target.value) / 100)}
              className="w-20 accent-red-800 dark:accent-red-500 cursor-pointer"
            />
            <span className="w-8 text-right tabular-nums text-[11px] text-stone-500 dark:text-stone-400">
              {Math.round(volume * 100)}%
            </span>
          </label>
        </div>
      </div>
    </div>
  );
};
