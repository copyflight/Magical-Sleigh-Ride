import React from 'react';
import { FileText } from 'lucide-react';
import { ORIGINAL_ESSAY_SECTIONS } from '../data/storyData';

export const OriginalEssay: React.FC = () => {
  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 lg:py-14">
      <header className="pb-8 border-b border-stone-200 dark:border-slate-800">
        <p className="text-xs font-medium uppercase tracking-widest text-red-800 dark:text-red-400">
          Original StoryVault Publication · Dec 20, 2025
        </p>

        <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-stone-900 dark:text-stone-50 [text-wrap:balance]">
          The Magical Ride to the Christmas Market
        </h1>

        <p className="mt-3 font-[family-name:var(--font-serif)] italic text-lg text-stone-600 dark:text-stone-300">
          The Night I Rode Santa’s Sleigh to Germany — by Todd E. Jones
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 text-xs text-stone-500 dark:text-stone-400">
          <span>StoryVault by Copyflight · Linear Edition</span>
          <a
            href="/assets/aistudio/StoryVault_by_Copyflight_-_The_Magical_Ride_to_the_Christmas_Market_579dc701.pdf"
            download="StoryVault_The_Magical_Ride_to_the_Christmas_Market.pdf"
            className="inline-flex items-center gap-1.5 font-medium text-red-800 dark:text-red-400 hover:underline"
          >
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Download Original PDF Archive</span>
          </a>
        </div>
      </header>

      <div className="mt-10 space-y-12">
        {ORIGINAL_ESSAY_SECTIONS.map((section, sectionIdx) => (
          <section key={section.heading}>
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-stone-900 dark:text-stone-100">
              {section.heading}
            </h2>

            <div className="mt-4 space-y-4 font-[family-name:var(--font-serif)] text-base sm:text-[1.06rem] leading-[1.8] text-stone-800 dark:text-stone-200">
              {section.paragraphs.map((p, pIdx) => (
                <p key={pIdx} className={sectionIdx === 0 && pIdx === 0 ? 'editorial-dropcap' : ''}>
                  {p}
                </p>
              ))}
            </div>

            {section.image && (
              <figure className="my-8">
                <div className="overflow-hidden rounded-xl border border-stone-200 dark:border-slate-800 bg-stone-100 dark:bg-slate-900">
                  <img
                    src={section.image.src}
                    alt={section.image.caption}
                    referrerPolicy="no-referrer"
                    className="w-full max-h-[460px] object-cover object-center"
                  />
                </div>
                <figcaption className="mt-2 text-xs font-[family-name:var(--font-serif)] italic text-stone-500 dark:text-stone-400">
                  {section.image.caption}
                </figcaption>
              </figure>
            )}
          </section>
        ))}
      </div>
    </article>
  );
};
