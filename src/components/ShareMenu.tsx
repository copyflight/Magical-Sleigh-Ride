import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ExternalLink,
  Link2,
  Mail,
  MessageCircle,
  Send,
  Share2,
} from 'lucide-react';

interface ShareMenuProps {
  title: string;
  message: string;
  url: string;
  buttonLabel?: string;
  variant?: 'primary' | 'secondary';
  placement?: 'top' | 'bottom';
  align?: 'left' | 'right';
  shareCount?: number;
  onShare?: () => void;
}

export const ShareMenu: React.FC<ShareMenuProps> = ({
  title,
  message,
  url,
  buttonLabel = 'Share To',
  variant = 'primary',
  placement = 'top',
  align = 'right',
  shareCount,
  onShare,
}) => {
  const [open, setOpen] = useState(false);
  const [copiedType, setCopiedType] = useState<'link' | 'summary' | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setOpen(false);
    setCopiedType(null);
  }, [url, message]);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const copyText = async (text: string, type: 'link' | 'summary') => {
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
      setCopiedType(type);
      onShare?.();
      window.setTimeout(() => setCopiedType(null), 2200);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handlePlatformClick = () => {
    onShare?.();
    setOpen(false);
  };

  const fullText = `${message} ${url}`.trim();
  const emailHref = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(
    `${message}\n\nRead here: ${url}`
  )}`;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(fullText)}`;
  const telegramHref = `https://t.me/share/url?url=${encodeURIComponent(
    url
  )}&text=${encodeURIComponent(message)}`;
  const xHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    message
  )}&url=${encodeURIComponent(url)}`;
  const facebookHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    url
  )}&quote=${encodeURIComponent(message)}`;
  const linkedinHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
    url
  )}`;
  const threadsHref = `https://www.threads.net/intent/post?text=${encodeURIComponent(fullText)}`;
  const blueskyHref = `https://bsky.app/intent/compose?text=${encodeURIComponent(fullText)}`;
  const redditHref = `https://www.reddit.com/submit?url=${encodeURIComponent(
    url
  )}&title=${encodeURIComponent(message)}`;

  const buttonClasses =
    variant === 'primary'
      ? 'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-red-800 hover:bg-red-900 dark:bg-red-700 dark:hover:bg-red-600 text-stone-50 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-red-800'
      : 'inline-flex items-center gap-2 px-4 py-3 rounded-lg border border-stone-300 dark:border-slate-700 hover:border-stone-500 text-sm font-medium text-stone-700 dark:text-stone-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-red-800';

  const positionClasses = [
    placement === 'top' ? 'bottom-full mb-2' : 'top-full mt-2',
    align === 'right' ? 'right-0' : 'left-0',
  ].join(' ');

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={
          typeof shareCount === 'number'
            ? `${buttonLabel} (${shareCount} shared from this device)`
            : buttonLabel
        }
        className={buttonClasses}
      >
        <Share2 className={variant === 'primary' ? 'w-3.5 h-3.5' : 'w-4 h-4'} aria-hidden="true" />
        <span>{buttonLabel}</span>
        {typeof shareCount === 'number' && (
          <span
            title="Your shares from this device"
            className={`px-1.5 py-0.5 rounded text-[11px] font-semibold leading-none tabular-nums ${
              variant === 'primary'
                ? 'bg-white/20 text-white'
                : 'bg-stone-200/80 dark:bg-slate-700/80 text-stone-800 dark:text-stone-100'
            }`}
          >
            {shareCount}
          </span>
        )}
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Share options"
          className={`absolute ${positionClasses} w-72 sm:w-80 rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-[#141C25] shadow-xl p-3 z-40 text-xs`}
        >
          <div className="px-2 py-1 flex items-center justify-between gap-2">
            <p className="font-medium text-stone-900 dark:text-stone-100">
              Share This Story
            </p>
            {typeof shareCount === 'number' && (
              <span className="text-[11px] text-stone-500 dark:text-stone-400 tabular-nums">
                {shareCount} {shareCount === 1 ? 'share' : 'shares'}
              </span>
            )}
          </div>
          <p className="px-2 pb-2.5 text-[11px] text-stone-500 dark:text-stone-400 leading-relaxed line-clamp-3">
            {message}
          </p>

          {/* Messaging & Email */}
          <div className="border-t border-stone-200 dark:border-slate-800 pt-2">
            <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-stone-400 dark:text-stone-500">
              Direct &amp; Messaging
            </p>
            <div className="grid grid-cols-1 gap-0.5">
              <a
                href={emailHref}
                role="menuitem"
                onClick={handlePlatformClick}
                className="flex items-center justify-between px-2.5 py-2 rounded-lg text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors"
              >
                <span className="inline-flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-red-800 dark:text-red-400" aria-hidden="true" />
                  <span>Email</span>
                </span>
                <ExternalLink className="w-3 h-3 text-stone-400" aria-hidden="true" />
              </a>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                role="menuitem"
                onClick={handlePlatformClick}
                className="flex items-center justify-between px-2.5 py-2 rounded-lg text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors"
              >
                <span className="inline-flex items-center gap-2">
                  <MessageCircle
                    className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                  <span>WhatsApp</span>
                </span>
                <ExternalLink className="w-3 h-3 text-stone-400" aria-hidden="true" />
              </a>

              <a
                href={telegramHref}
                target="_blank"
                rel="noopener noreferrer"
                role="menuitem"
                onClick={handlePlatformClick}
                className="flex items-center justify-between px-2.5 py-2 rounded-lg text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors"
              >
                <span className="inline-flex items-center gap-2">
                  <Send className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                  <span>Telegram</span>
                </span>
                <ExternalLink className="w-3 h-3 text-stone-400" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Social Platforms */}
          <div className="border-t border-stone-200 dark:border-slate-800 mt-2 pt-2">
            <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-stone-400 dark:text-stone-500">
              Social Platforms
            </p>
            <div className="grid grid-cols-2 gap-1">
              <a
                href={xHref}
                target="_blank"
                rel="noopener noreferrer"
                role="menuitem"
                onClick={handlePlatformClick}
                className="flex items-center justify-between px-2.5 py-2 rounded-lg text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors"
              >
                <span>X (Twitter)</span>
                <ExternalLink className="w-3 h-3 text-stone-400 shrink-0" aria-hidden="true" />
              </a>

              <a
                href={facebookHref}
                target="_blank"
                rel="noopener noreferrer"
                role="menuitem"
                onClick={handlePlatformClick}
                className="flex items-center justify-between px-2.5 py-2 rounded-lg text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors"
              >
                <span>Facebook</span>
                <ExternalLink className="w-3 h-3 text-stone-400 shrink-0" aria-hidden="true" />
              </a>

              <a
                href={linkedinHref}
                target="_blank"
                rel="noopener noreferrer"
                role="menuitem"
                onClick={handlePlatformClick}
                className="flex items-center justify-between px-2.5 py-2 rounded-lg text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors"
              >
                <span>LinkedIn</span>
                <ExternalLink className="w-3 h-3 text-stone-400 shrink-0" aria-hidden="true" />
              </a>

              <a
                href={threadsHref}
                target="_blank"
                rel="noopener noreferrer"
                role="menuitem"
                onClick={handlePlatformClick}
                className="flex items-center justify-between px-2.5 py-2 rounded-lg text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors"
              >
                <span>Threads</span>
                <ExternalLink className="w-3 h-3 text-stone-400 shrink-0" aria-hidden="true" />
              </a>

              <a
                href={blueskyHref}
                target="_blank"
                rel="noopener noreferrer"
                role="menuitem"
                onClick={handlePlatformClick}
                className="flex items-center justify-between px-2.5 py-2 rounded-lg text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors"
              >
                <span>Bluesky</span>
                <ExternalLink className="w-3 h-3 text-stone-400 shrink-0" aria-hidden="true" />
              </a>

              <a
                href={redditHref}
                target="_blank"
                rel="noopener noreferrer"
                role="menuitem"
                onClick={handlePlatformClick}
                className="flex items-center justify-between px-2.5 py-2 rounded-lg text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors"
              >
                <span>Reddit</span>
                <ExternalLink className="w-3 h-3 text-stone-400 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Copy & Native Device Share */}
          <div className="border-t border-stone-200 dark:border-slate-800 mt-2 pt-2 space-y-1">
            <button
              type="button"
              role="menuitem"
              onClick={() => void copyText(url, 'link')}
              className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <span>{copiedType === 'link' ? 'Link Copied!' : 'Copy Direct Link'}</span>
              {copiedType === 'link' ? (
                <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
              ) : (
                <Link2 className="w-3.5 h-3.5 text-stone-400" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => void copyText(fullText, 'summary')}
              className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <span>
                {copiedType === 'summary' ? 'Message & Link Copied!' : 'Copy Message & Link'}
              </span>
              {copiedType === 'summary' ? (
                <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
              ) : (
                <Link2 className="w-3.5 h-3.5 text-stone-400" aria-hidden="true" />
              )}
            </button>

            {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  void navigator
                    .share({
                      title,
                      text: message,
                      url,
                    })
                    .then(() => {
                      onShare?.();
                      setOpen(false);
                    })
                    .catch(() => {
                      // User cancelled share sheet
                    });
                }}
                className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <span>More Apps (Device Share)</span>
                <Share2 className="w-3.5 h-3.5 text-stone-400" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
