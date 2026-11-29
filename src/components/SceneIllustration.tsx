import React, { useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import { StoryImagePlate, VignetteType } from '../data/storyData';

interface SceneIllustrationProps {
  image: StoryImagePlate;
  vignette?: VignetteType;
  location: string;
}

const VignetteArtwork: React.FC<{ type: VignetteType }> = ({ type }) => {
  switch (type) {
    case 'mall':
    case 'pocket_watch':
      return (
        <svg viewBox="0 0 320 140" className="w-full h-36 text-stone-700 dark:text-stone-300" fill="none">
          <circle cx="160" cy="76" r="40" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="160" cy="76" r="33" stroke="currentColor" strokeWidth="0.8" strokeDasharray="2 3" />
          <path d="M154 30h12v6h-12z" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="160" cy="24" r="7" stroke="currentColor" strokeWidth="1.2" />
          <path d="M160 76V52M160 76l16 10" stroke="#991B1B" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="160" cy="76" r="2.5" fill="currentColor" />
          <path d="M40 124h240" stroke="currentColor" strokeWidth="0.7" opacity="0.35" />
        </svg>
      );
    case 'covered_bridge':
    case 'snow_driveway':
      return (
        <svg viewBox="0 0 320 140" className="w-full h-36 text-stone-700 dark:text-stone-300" fill="none">
          <path d="M32 108h256" stroke="currentColor" strokeWidth="1" opacity="0.4" />
          <path d="M84 108V66l76-26 76 26v42" stroke="currentColor" strokeWidth="1.4" />
          <path d="M74 68l86-30 86 30" stroke="currentColor" strokeWidth="1.5" />
          <path d="M138 108V76a22 22 0 0 1 44 0v32" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="256" cy="36" r="10" stroke="#991B1B" strokeWidth="1.2" />
          <path d="M48 44l3 3m44-18l2 2m175 18l3 3m-40-26l2 2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.65" />
        </svg>
      );
    case 'reindeer_bells':
      return (
        <svg viewBox="0 0 320 140" className="w-full h-36 text-stone-700 dark:text-stone-300" fill="none">
          <path d="M52 104c42-22 86-22 108 0 22-22 66-22 108 0" stroke="currentColor" strokeWidth="1.2" opacity="0.45" />
          <path d="M135 58c0-15 11-26 25-26s25 11 25 26l8 24h-66l8-24z" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="160" cy="89" r="5" fill="#991B1B" />
          <path d="M150 32c-4-9 2-15 10-15s14 6 10 15" stroke="currentColor" strokeWidth="1.2" />
          <path d="M110 52l-14-8m114 8l14-8" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" opacity="0.6" />
        </svg>
      );
    case 'manhattan':
    case 'atlantic_dawn':
      return (
        <svg viewBox="0 0 320 140" className="w-full h-36 text-stone-700 dark:text-stone-300" fill="none">
          <path d="M24 114h272" stroke="currentColor" strokeWidth="0.9" opacity="0.4" />
          <rect x="64" y="64" width="22" height="50" stroke="currentColor" strokeWidth="1.2" />
          <rect x="94" y="48" width="28" height="66" stroke="currentColor" strokeWidth="1.2" />
          <path d="M148 114V38h24v76M154 38V24h12v14M160 24V12" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="160" cy="12" r="2.5" fill="#991B1B" />
          <rect x="182" y="58" width="26" height="56" stroke="currentColor" strokeWidth="1.2" />
          <rect x="218" y="72" width="24" height="42" stroke="currentColor" strokeWidth="1.2" />
          <path d="M40 36c30-16 80-18 115-8" stroke="#991B1B" strokeWidth="1.2" strokeDasharray="4 4" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 320 140" className="w-full h-36 text-stone-700 dark:text-stone-300" fill="none">
          <path d="M36 112h248" stroke="currentColor" strokeWidth="0.9" opacity="0.4" />
          <path d="M74 112V68l26-22 26 22v44M138 112V56l22-24 22 24v56M196 112V72l24-20 24 20v40" stroke="currentColor" strokeWidth="1.3" />
          <path d="M160 32V18M154 24h12" stroke="#991B1B" strokeWidth="1.4" />
          <circle cx="88" cy="36" r="2" fill="currentColor" opacity="0.55" />
          <circle cx="228" cy="30" r="2" fill="currentColor" opacity="0.55" />
        </svg>
      );
  }
};

export const SceneIllustration: React.FC<SceneIllustrationProps> = ({
  image,
  vignette,
  location,
}) => {
  const [imgError, setImgError] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  if (!imgError) {
    return (
      <>
        <figure className="my-7">
          <div className="relative group overflow-hidden rounded-xl border border-stone-200 dark:border-slate-800 bg-stone-100 dark:bg-slate-900">
            <img
              src={image.src}
              alt={image.alt}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full max-h-[460px] object-cover object-center transition-transform duration-300 group-hover:scale-[1.015]"
            />
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label={`Inspect ${image.plateNumber} full size`}
              className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-stone-950/75 hover:bg-stone-950 text-stone-100 text-xs font-medium backdrop-blur-sm transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Inspect Plate</span>
            </button>
          </div>
          <figcaption className="mt-2.5 flex flex-wrap items-baseline justify-between gap-2 text-xs text-stone-500 dark:text-stone-400">
            <span className="font-[family-name:var(--font-serif)] italic">{image.caption}</span>
            <span className="font-medium tracking-wide uppercase text-[11px]">{image.plateNumber}</span>
          </figcaption>
        </figure>

        {lightboxOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={image.caption}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-50 bg-stone-950/88 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full bg-[#FBF9F5] dark:bg-[#131A22] rounded-xl border border-stone-300 dark:border-slate-700 p-3 sm:p-5 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close plate view"
                className="absolute top-3 right-3 z-10 p-2 rounded-lg bg-stone-900/80 hover:bg-stone-900 text-white cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <X className="w-4 h-4" />
              </button>
              <img
                src={image.src}
                alt={image.alt}
                referrerPolicy="no-referrer"
                className="w-full max-h-[75vh] object-contain rounded-lg bg-stone-900/5"
              />
              <p className="mt-3 text-sm font-[family-name:var(--font-serif)] italic text-stone-600 dark:text-stone-300 text-center">
                {image.plateNumber} — {image.caption}
              </p>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="my-6 rounded-xl border border-stone-200/80 dark:border-slate-800 bg-stone-100/60 dark:bg-slate-900/50 px-6 py-5 flex flex-col items-center">
      <VignetteArtwork type={vignette ?? 'mall'} />
      <span className="mt-1 text-[11px] tracking-widest uppercase text-stone-500 dark:text-stone-400">
        {location}
      </span>
    </div>
  );
};
