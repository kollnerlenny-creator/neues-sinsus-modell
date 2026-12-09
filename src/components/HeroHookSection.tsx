import { ArrowRight, ChevronDown, Compass, Layers, MoveVertical, Users } from 'lucide-react';
import { motion } from 'motion/react';
import { useSiteContent } from '../context/ContentContext';
import { PASTEL_MINT, hexToRgba, toPastelHex } from '../utils/pastelColor';
import { EditableText } from './EditableText';

const SHIFT_ICONS = [Layers, MoveVertical, Users];

interface HeroHookSectionProps {
  onNavigateHref: (href: string) => void;
}

export function HeroHookSection({ onNavigateHref }: HeroHookSectionProps) {
  const { content, updateSectionDraft } = useSiteContent();
  const { meta } = content;

  return (
    <section
      id="einstieg"
      className="section-anchor relative flex flex-col justify-between overflow-hidden pt-7 pb-7 md:min-h-[calc(100svh-3.5rem)] md:pt-5 md:pb-5 xl:pt-6 xl:pb-6"
    >
      {/* Subtle fading architectural grid backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: [
            'linear-gradient(to top, #040406 0%, rgba(4,4,6,0.4) 30%, rgba(4,4,6,0) 75%)',
            'radial-gradient(960px circle at 50% 18%, rgba(255, 255, 255, 0.08), transparent 68%)',
            'linear-gradient(to right, rgba(255, 255, 255, 0.026) 1px, transparent 1px)',
            'linear-gradient(to bottom, rgba(255, 255, 255, 0.026) 1px, transparent 1px)',
          ].join(', '),
          backgroundSize: '100% 100%, 100% 100%, 72px 72px, 72px 72px',
        }}
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[1260px] flex-1 flex-col justify-between px-4 sm:px-6 lg:px-8">
        {/* Centered Editorial Hero Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto my-auto max-w-4xl py-3 md:py-4 text-center"
        >
          <p className="text-xs sm:text-sm font-medium tracking-wide text-[#9ea4b0]">
            <EditableText
              value={meta.heroEyebrow}
              onCommit={(val) =>
                updateSectionDraft('meta', (p) => ({ ...p, heroEyebrow: val }))
              }
            />
          </p>

          <h1 className="mt-3 sm:mt-4 font-display text-3xl sm:text-5xl lg:text-[52px] xl:text-[58px] 2xl:text-[64px] font-semibold tracking-tight text-[#f7f8f8] leading-[1.06] text-balance">
            <EditableText
              value={meta.heroHeadline}
              multiline
              onCommit={(val) =>
                updateSectionDraft('meta', (p) => ({ ...p, heroHeadline: val }))
              }
            />
          </h1>

          <p className="mx-auto mt-4 sm:mt-5 max-w-3xl text-sm sm:text-base lg:text-[17px] xl:text-[18px] leading-relaxed text-[#b4bac4]">
            <EditableText
              value={meta.heroLead}
              multiline
              onCommit={(val) =>
                updateSectionDraft('meta', (p) => ({ ...p, heroLead: val }))
              }
            />
          </p>

          <p
            data-testid="hero-presenters"
            className="mt-3 text-sm sm:text-[15px] font-medium text-[#cbd5e1]"
          >
            Präsentation von{' '}
            <span className="font-semibold text-[#f7f8f8]">
              Marie, Julia &amp; Lenny
            </span>
          </p>

          <div className="mt-5 sm:mt-6 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={() => onNavigateHref('#modell-3d')}
              data-testid="hook-explore-3d-btn"
              className="inline-flex min-h-[44px] sm:min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#f7f8f8] px-6 py-2.5 text-sm sm:text-[15px] font-semibold text-[#040406] hover:bg-white transition-all shadow-[0_0_30px_rgba(255,255,255,0.16)] cursor-pointer whitespace-nowrap"
            >
              <EditableText
                value={meta.heroExploreBtn}
                onCommit={(val) =>
                  updateSectionDraft('meta', (p) => ({
                    ...p,
                    heroExploreBtn: val,
                  }))
                }
              />
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onNavigateHref('#selbsttest')}
              data-testid="hook-selftest-btn"
              className="inline-flex min-h-[44px] sm:min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-white/[0.15] bg-white/[0.035] px-6 py-2.5 text-sm sm:text-[15px] font-medium text-[#e2e8f0] hover:border-white/[0.28] hover:bg-white/[0.08] hover:text-white cursor-pointer transition-colors whitespace-nowrap"
            >
              <Compass
                className="h-4 w-4"
                style={{ color: PASTEL_MINT }}
                aria-hidden="true"
              />
              <EditableText
                value={meta.heroSelftestBtn}
                onCommit={(val) =>
                  updateSectionDraft('meta', (p) => ({
                    ...p,
                    heroSelftestBtn: val,
                  }))
                }
              />
            </button>
          </div>
        </motion.div>

        {/* Bottom Structural Metrics Strip + Scroll Cue (fills bottom of initial laptop screen cleanly) */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 md:mt-2"
        >
          <div className="hidden md:flex items-center justify-between pb-2 text-xs font-medium tracking-wide text-[#8a8f98]">
            <span>
              <EditableText
                value={meta.heroShiftsBarTitle}
                onCommit={(val) =>
                  updateSectionDraft('meta', (p) => ({
                    ...p,
                    heroShiftsBarTitle: val,
                  }))
                }
              />
            </span>
            <span className="tabular-nums text-[#9ea4b0]">
              <EditableText
                value={meta.heroShiftsBarTag}
                onCommit={(val) =>
                  updateSectionDraft('meta', (p) => ({
                    ...p,
                    heroShiftsBarTag: val,
                  }))
                }
              />
            </span>
          </div>

          <div className="grid grid-cols-1 divide-y md:grid-cols-3 md:divide-y-0 md:divide-x divide-white/[0.08] border-y border-white/[0.08]">
            {meta.heroShifts.map((item, idx) => {
              const Icon = SHIFT_ICONS[idx % SHIFT_ICONS.length];
              const accent = toPastelHex(item.accent);
              return (
                <div
                  key={`shift-${idx}`}
                  className="flex items-start gap-3.5 px-4 py-3 sm:px-5 sm:py-3.5 xl:py-4"
                >
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border mt-0.5"
                    style={{
                      borderColor: hexToRgba(accent, 0.3),
                      backgroundColor: hexToRgba(accent, 0.1),
                    }}
                  >
                    <Icon
                      className="h-4.5 w-4.5"
                      style={{ color: accent }}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="min-w-0">
                    <div
                      className="tabular-nums text-xs font-semibold"
                      style={{ color: accent }}
                    >
                      <EditableText
                        value={item.metric}
                        onCommit={(val) =>
                          updateSectionDraft('meta', (p) => ({
                            ...p,
                            heroShifts: p.heroShifts.map((s, i) =>
                              i === idx ? { ...s, metric: val } : s,
                            ),
                          }))
                        }
                      />
                    </div>
                    <div className="mt-0.5 font-display text-sm sm:text-[15px] font-semibold text-[#f7f8f8]">
                      <EditableText
                        value={item.title}
                        onCommit={(val) =>
                          updateSectionDraft('meta', (p) => ({
                            ...p,
                            heroShifts: p.heroShifts.map((s, i) =>
                              i === idx ? { ...s, title: val } : s,
                            ),
                          }))
                        }
                      />
                    </div>
                    <p className="hidden md:block mt-1 text-xs lg:text-[13px] leading-relaxed text-[#9ea4b0]">
                      <EditableText
                        value={item.detail}
                        multiline
                        onCommit={(val) =>
                          updateSectionDraft('meta', (p) => ({
                            ...p,
                            heroShifts: p.heroShifts.map((s, i) =>
                              i === idx ? { ...s, detail: val } : s,
                            ),
                          }))
                        }
                      />
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 hidden md:flex justify-center">
            <button
              type="button"
              onClick={() => onNavigateHref('#aufspaltung')}
              className="group inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium text-[#8a8f98] hover:text-[#e2e8f0] transition-colors cursor-pointer"
            >
              <span>
                <EditableText
                  value={meta.heroScrollCue}
                  onCommit={(val) =>
                    updateSectionDraft('meta', (p) => ({
                      ...p,
                      heroScrollCue: val,
                    }))
                  }
                />
              </span>
              <ChevronDown
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-y-0.5"
                style={{ color: PASTEL_MINT }}
                aria-hidden="true"
              />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
