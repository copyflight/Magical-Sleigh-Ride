import React from 'react';
import {
  Bell,
  ChevronDown,
  Music,
  SlidersHorizontal,
  Sparkles,
  Users,
  Volume2,
  Wind,
} from 'lucide-react';
import { SOUND_MOODS, SoundMood } from '../data/storyData';
import { AmbientLayers } from '../audio/ambientEngine';

export type SoundSourceMode = 'ambient' | 'lyria';

interface AudioControlBarProps {
  soundEnabled: boolean;
  soundMode: SoundSourceMode;
  activeMood: SoundMood;
  volume: number;
  layers: AmbientLayers;
  settingsOpen: boolean;
  onToggleSound: () => void;
  onToggleSettings: () => void;
  onToggleLayer: (layer: keyof AmbientLayers) => void;
  onResetLayers: () => void;
  onChangeMode: (mode: SoundSourceMode) => void;
  onChangeVolume: (vol: number) => void;
}

const LAYER_CONTROLS: {
  id: keyof AmbientLayers;
  label: string;
  description: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}[] = [
  {
    id: 'wind',
    label: 'Wind',
    description: 'Winter air & snowfall breeze',
    icon: Wind,
  },
  {
    id: 'crowds',
    label: 'Crowds',
    description: 'Distant mall & market murmur',
    icon: Users,
  },
  {
    id: 'sleighBells',
    label: 'Sleigh Bells',
    description: 'Silver harness bell shimmer',
    icon: Bell,
  },
  {
    id: 'chimes',
    label: 'Chimes & Chords',
    description: 'Celesta notes & warm pad',
    icon: Sparkles,
  },
];

export const AudioControlBar: React.FC<AudioControlBarProps> = ({
  soundEnabled,
  soundMode,
  activeMood,
  volume,
  layers,
  settingsOpen,
  onToggleSound,
  onToggleSettings,
  onToggleLayer,
  onResetLayers,
  onChangeMode,
  onChangeVolume,
}) => {
  if (!soundEnabled && !settingsOpen) return null;

  const moodInfo = SOUND_MOODS[activeMood];
  const activeLayerCount = Object.values(layers).filter(Boolean).length;

  return (
    <div className="border-b border-stone-200/70 dark:border-slate-800/80 bg-[#F4F0E8]/80 dark:bg-[#111922]/80">
      {soundEnabled && (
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

            <button
              type="button"
              onClick={onToggleSettings}
              aria-expanded={settingsOpen}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                settingsOpen
                  ? 'border-red-800/40 dark:border-red-500/40 bg-red-50/70 dark:bg-red-950/30 text-red-900 dark:text-red-300'
                  : 'border-stone-200 dark:border-slate-700 bg-white/75 dark:bg-slate-800/75 text-stone-700 dark:text-stone-200 hover:border-stone-400 dark:hover:border-slate-500'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="tabular-nums">Sound Layers ({activeLayerCount}/4)</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${settingsOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      )}

      {settingsOpen && (
        <section
          aria-label="Granular ambient sound settings"
          className={`${
            soundEnabled ? 'border-t border-stone-200/70 dark:border-slate-800/80' : ''
          } bg-[#FBF9F5]/85 dark:bg-[#0E141B]/75`}
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-widest text-stone-700 dark:text-stone-200">
                  Ambient Layer Mixer
                </h2>
                <p className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
                  Toggle individual winter textures independently of master volume.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                {!soundEnabled && (
                  <button
                    type="button"
                    onClick={onToggleSound}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-800 hover:bg-red-900 dark:bg-red-700 dark:hover:bg-red-600 text-stone-50 font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Turn Soundscape On</span>
                  </button>
                )}
                {activeLayerCount < 4 && (
                  <button
                    type="button"
                    onClick={onResetLayers}
                    className="px-2.5 py-1.5 rounded-lg border border-stone-200 dark:border-slate-700 text-stone-600 dark:text-stone-300 hover:border-stone-400 hover:text-stone-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Enable All Layers
                  </button>
                )}
                <button
                  type="button"
                  onClick={onToggleSettings}
                  className="px-2.5 py-1.5 rounded-lg text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {LAYER_CONTROLS.map((layer) => {
                const Icon = layer.icon;
                const enabled = layers[layer.id];
                const isInstrumentalDucked = layer.id === 'chimes' && soundMode === 'lyria';

                return (
                  <button
                    key={layer.id}
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    onClick={() => onToggleLayer(layer.id)}
                    className={`flex items-center justify-between gap-3 p-3 rounded-xl border text-left transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-red-800 ${
                      enabled
                        ? 'border-red-800/35 dark:border-red-500/40 bg-white dark:bg-[#141C25]'
                        : 'border-stone-200 dark:border-slate-800 bg-stone-100/60 dark:bg-slate-900/40 opacity-75'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span
                        className={`mt-0.5 p-1.5 rounded-lg shrink-0 ${
                          enabled
                            ? 'bg-red-800/10 dark:bg-red-950/50 text-red-800 dark:text-red-400'
                            : 'bg-stone-200/80 dark:bg-slate-800 text-stone-500 dark:text-stone-400'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" aria-hidden={true} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-stone-900 dark:text-stone-100">
                          {layer.label}
                        </p>
                        <p className="text-[11px] text-stone-500 dark:text-stone-400 truncate">
                          {isInstrumentalDucked
                            ? 'Replaced by Instrumental Score'
                            : layer.description}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`text-[11px] font-medium shrink-0 ${
                        enabled
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-stone-400 dark:text-stone-500'
                      }`}
                    >
                      {enabled ? 'On' : 'Off'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
