import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Users, X } from 'lucide-react';

interface FamilyTurnsModalProps {
  enabled: boolean;
  readers: string[];
  onSave: (enabled: boolean, readers: string[]) => void;
  onClose: () => void;
}

export const FamilyTurnsModal: React.FC<FamilyTurnsModalProps> = ({
  enabled,
  readers,
  onSave,
  onClose,
}) => {
  const [draftEnabled, setDraftEnabled] = useState(enabled);
  const [draftReaders, setDraftReaders] = useState<string[]>(
    readers.length >= 2 ? readers : ['Reader 1', 'Reader 2']
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleNameChange = (index: number, value: string) => {
    setDraftReaders((prev) => prev.map((r, i) => (i === index ? value : r)));
  };

  const handleAddReader = () => {
    if (draftReaders.length >= 6) return;
    setDraftReaders((prev) => [...prev, `Reader ${prev.length + 1}`]);
  };

  const handleRemoveReader = (index: number) => {
    if (draftReaders.length <= 2) return;
    setDraftReaders((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draftReaders.map((name, idx) => name.trim() || `Reader ${idx + 1}`);
    onSave(draftEnabled, cleaned);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="family-turns-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-stone-950/70 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-stone-200 dark:border-slate-700 bg-[#FBF9F5] dark:bg-[#141C25] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-stone-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Users className="w-4 h-4 text-red-800 dark:text-red-400" aria-hidden="true" />
            <div>
              <p className="text-[11px] font-medium uppercase tracking-widest text-red-800 dark:text-red-400">
                Read Together Mode
              </p>
              <h2
                id="family-turns-title"
                className="font-[family-name:var(--font-display)] text-lg font-semibold text-stone-900 dark:text-stone-100"
              >
                Family Turns Setup
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close family turns setup"
            className="p-2 rounded-lg text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 hover:bg-stone-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
            Take turns deciding what Todd does next while reading aloud on the same screen. Every
            choice is credited to its reader in your route and on your ending Keepsake Postcard.
          </p>

          <div className="flex items-center justify-between gap-4 p-3.5 rounded-lg border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900/60">
            <div>
              <p className="text-sm font-medium text-stone-900 dark:text-stone-100">
                Enable Family Turns
              </p>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Rotate the active reader automatically after each story choice
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={draftEnabled}
              onClick={() => setDraftEnabled((prev) => !prev)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-800 ${
                draftEnabled ? 'bg-red-800 dark:bg-red-600' : 'bg-stone-300 dark:bg-slate-700'
              }`}
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform ${
                  draftEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                Readers ({draftReaders.length} / 6)
              </label>
              {draftReaders.length < 6 && (
                <button
                  type="button"
                  onClick={handleAddReader}
                  className="inline-flex items-center gap-1 text-xs font-medium text-red-800 dark:text-red-400 hover:underline cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add Reader</span>
                </button>
              )}
            </div>

            <div className="space-y-2">
              {draftReaders.map((reader, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="text-xs font-mono text-stone-400 dark:text-stone-500 w-6 text-right tabular-nums shrink-0">
                    {idx + 1}.
                  </span>
                  <input
                    type="text"
                    maxLength={28}
                    value={reader}
                    onChange={(e) => handleNameChange(idx, e.target.value)}
                    placeholder={`Reader ${idx + 1}`}
                    aria-label={`Reader ${idx + 1} name`}
                    className="flex-1 min-h-[40px] px-3 py-2 rounded-lg border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-800"
                  />
                  {draftReaders.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveReader(idx)}
                      aria-label={`Remove Reader ${idx + 1}`}
                      className="p-2 rounded-lg text-stone-400 hover:text-red-700 dark:hover:text-red-400 hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-stone-200 dark:border-slate-800 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-stone-300 dark:border-slate-700 text-xs font-medium text-stone-700 dark:text-stone-200 hover:border-stone-500 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-red-800 hover:bg-red-900 dark:bg-red-700 dark:hover:bg-red-600 text-stone-50 text-xs font-medium transition-colors cursor-pointer"
            >
              Save Family Turns
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
