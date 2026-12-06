import { Menu, Share2, X } from 'lucide-react';
import { motion, useScroll } from 'motion/react';
import { useState } from 'react';
import { useSiteContent } from '../context/ContentContext';
import { EditableText } from './EditableText';

interface NavbarProps {
  activeHref: string;
  onNavigateHref: (href: string) => void;
  onOpenShare: () => void;
}

export function Navbar({
  activeHref,
  onNavigateHref,
  onOpenShare,
}: NavbarProps) {
  const { content, isAdminEditMode, updateSectionDraft } = useSiteContent();
  const { meta } = content;
  const [mobileOpen, setMobileOpen] = useState(false);
  const { scrollYProgress } = useScroll();

  const hasDirectVerteilungLink = meta.navLinks.some((l) => l.href === '#verteilung');
  const isLinkActive = (href: string) =>
    activeHref === href ||
    (!hasDirectVerteilungLink && href === '#transformation' && activeHref === '#verteilung');

  return (
    <header
      className={`sticky ${
        isAdminEditMode ? 'top-14' : 'top-3'
      } z-40 px-3.5 sm:px-6 lg:px-8 pointer-events-none transition-[top] duration-200`}
    >
      <div className="pointer-events-auto relative mx-auto flex h-13 sm:h-14 max-w-[1220px] items-center justify-between gap-4 sm:gap-8 overflow-hidden rounded-full border border-white/[0.11] bg-[#090a0d]/95 px-4 sm:px-6 shadow-[0_1px_0_0_rgba(255,255,255,0.07)_inset,0_14px_32px_rgba(0,0,0,0.72)]">
        {/* Subtle Linear scroll progress hairline at bottom of header */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX: scrollYProgress, transformOrigin: 'left center' }}
          className="pointer-events-none absolute inset-x-4 bottom-0 h-[1.5px] bg-gradient-to-r from-white/40 via-[#7BE0B8] to-[#93C0FC] opacity-85"
        />

        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#einstieg"
          onClick={(e) => {
            e.preventDefault();
            setMobileOpen(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-[15px] font-semibold tracking-tight text-[#f7f8f8] whitespace-nowrap shrink-0 pl-1 hover:text-white transition-colors"
        >
          <EditableText
            value={meta.navBrand}
            onCommit={(val) =>
              updateSectionDraft('meta', (p) => ({ ...p, navBrand: val }))
            }
          />
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Hauptnavigation"
          className="hidden md:flex items-center gap-6 lg:gap-7 text-sm font-medium text-[#9ea4b0]"
        >
          {meta.navLinks.map((link, idx) => {
            const isActive = isLinkActive(link.href);
            return (
              <a
                key={`${link.href}-${idx}`}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateHref(link.href);
                }}
                aria-current={isActive ? 'location' : undefined}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors duration-150 ${
                  isActive
                    ? 'text-[#f7f8f8] font-semibold'
                    : 'text-[#9ea4b0] hover:text-[#f7f8f8]'
                }`}
              >
                <EditableText
                  value={link.label}
                  onCommit={(val) =>
                    updateSectionDraft('meta', (p) => ({
                      ...p,
                      navLinks: p.navLinks.map((l, i) =>
                        i === idx ? { ...l, label: val } : l,
                      ),
                    }))
                  }
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Share + 1 primary CTA + mobile menu toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenShare}
            aria-label="Link-Vorschau teilen"
            title="Link teilen"
            className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.1] bg-white/[0.03] text-[#cbd5e1] hover:bg-white/[0.08] hover:text-white transition-colors cursor-pointer"
          >
            <Share2 className="h-4 w-4" aria-hidden="true" />
          </button>

          <a
            href="#selbsttest"
            onClick={(e) => {
              e.preventDefault();
              setMobileOpen(false);
              onNavigateHref('#selbsttest');
            }}
            className="inline-flex items-center justify-center rounded-full bg-[#f7f8f8] px-4 sm:px-5 py-2 text-[13px] font-semibold text-[#040406] hover:bg-white transition-colors whitespace-nowrap shrink-0 shadow-sm"
          >
            <EditableText
              value={meta.navCtaLabel}
              onCommit={(val) =>
                updateSectionDraft('meta', (p) => ({ ...p, navCtaLabel: val }))
              }
            />
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Navigation schließen' : 'Navigation öffnen'}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.1] text-[#cbd5e1] hover:bg-white/[0.08] hover:text-white md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="pointer-events-auto mx-auto mt-2 max-w-[1220px] rounded-2xl border border-white/[0.1] bg-[#0a0b0e]/98 p-2.5 shadow-2xl md:hidden"
        >
          <div className="flex flex-col gap-1">
            {meta.navLinks.map((link, idx) => {
              const isActive = isLinkActive(link.href);
              return (
                <a
                  key={`${link.href}-${idx}`}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    setMobileOpen(false);
                    onNavigateHref(link.href);
                  }}
                  aria-current={isActive ? 'location' : undefined}
                  className={`rounded-xl px-4 py-3 text-[15px] font-medium transition-colors ${
                    isActive
                      ? 'bg-white/[0.08] text-[#f7f8f8] font-semibold'
                      : 'text-[#cbd5e1] hover:bg-white/[0.06] hover:text-[#f7f8f8]'
                  }`}
                >
                  <EditableText
                    value={link.label}
                    onCommit={(val) =>
                      updateSectionDraft('meta', (p) => ({
                        ...p,
                        navLinks: p.navLinks.map((l, i) =>
                          i === idx ? { ...l, label: val } : l,
                        ),
                      }))
                    }
                  />
                </a>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenShare();
              }}
              className="flex items-center gap-2.5 rounded-xl border-t border-white/[0.07] mt-1 px-4 py-3 text-left text-[15px] font-medium text-[#cbd5e1] hover:bg-white/[0.06]"
            >
              <Share2 className="h-4 w-4 text-[#9ea4b0]" aria-hidden="true" />
              <span>Vorschau-Link teilen</span>
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
