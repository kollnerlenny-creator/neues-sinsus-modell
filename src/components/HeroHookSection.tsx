import { ArrowDown, Compass, Layers, MoveVertical, Users } from 'lucide-react';
import { motion } from 'motion/react';
import { useSiteContent } from '../context/ContentContext';
import { PASTEL_MINT, hexToRgba, toPastelHex } from '../utils/pastelColor';
import { EditableText } from './EditableText';

const SHIFT_ICONS = [Layers, MoveVertical, Users];

export function HeroHookSection() {
  const { content, updateSectionDraft } = useSiteContent();
  const { meta } = content;

  return (
    <section
      id="einstieg"
      className="section-anchor relative flex flex-col justify-center overflow-hidden pt-12 pb-14 sm:pt-18 sm:pb-18"
    >
      {/* Subtle fading architectural grid backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: [
            'linear-gradient(to top, #040406 0%, rgba(4,4,6,0.4) 30%, rgba(4,4,6,0) 75%)',
            'radial-gradient(840px circle at 50% 12%, rgba(255, 255, 255, 0.075), transparent 68%)',
            'linear-gradient(to right, rgba(255, 255, 255, 0.025) 1px, transparent 1px)',
            'linear-gradient(to bottom, rgba(255, 255, 255, 0.025) 1px, transparent 1px)',
          ].join(', '),
          backgroundSize: '100% 100%, 100% 100%, 72px 72px, 72px 72px',
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-[1260px] px-4 sm:px-6 lg:px-8">
        {/* Editorial Hero Thesis Hook */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-4xl text-center"
        >
          <p className="text-sm font-medium tracking-wide text-[#9ea4b0]">
            <EditableText
              value={meta.heroEyebrow}
              onCommit={(val) =>
                updateSectionDraft('meta', (p) => ({ ...p, heroEyebrow: val }))
              }
            />
          </p>

          <h1 className="mt-4 font-display text-4xl sm:text-6xl lg:text-[64px] font-semibold tracking-tight text-[#f7f8f8] leading-[1.05] text-balance">
            <EditableText
              value={meta.heroHeadline}
              multiline
              onCommit={(val) =>
                updateSectionDraft('meta', (p) => ({ ...p, heroHeadline: val }))
              }
            />
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base sm:text-xl leading-relaxed text-[#b4bac4]">
            <EditableText
              value={meta.heroLead}
              multiline
              onCommit={(val) =>
                updateSectionDraft('meta', (p) => ({ ...p, heroLead: val }))
              }
            />
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <a
              href="#modell-3d"
              data-testid="hook-explore-3d-btn"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#f7f8f8] px-7 py-3.5 text-sm sm:text-[15px] font-semibold text-[#040406] hover:bg-white transition-all shadow-[0_0_32px_rgba(255,255,255,0.16)] whitespace-nowrap"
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
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href="#selbsttest"
              data-testid="hook-selftest-btn"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.03] px-7 py-3.5 text-sm sm:text-[15px] font-medium text-[#e2e8f0] hover:border-white/[0.26] hover:bg-white/[0.07] hover:text-white transition-colors whitespace-nowrap"
            >
              <Compass
                className="h-4.5 w-4.5"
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
            </a>
          </div>
        </motion.div>

        {/* Compact Single-Row Key Metrics Strip (avoids duplicating full thesis cards) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          className="mt-12 grid grid-cols-1 divide-y md:grid-cols-3 md:divide-y-0 md:divide-x divide-white/[0.08] border-y border-white/[0.08]"
        >
          {meta.heroShifts.map((item, idx) => {
            const Icon = SHIFT_ICONS[idx % SHIFT_ICONS.length];
            const accent = toPastelHex(item.accent);
            return (
              <div
                key={`shift-${idx}`}
                className="flex items-center gap-3.5 px-4 py-4 sm:px-6 sm:py-5"
              >
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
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
                    className="tabular-nums text-xs sm:text-sm font-semibold"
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
                  <div className="font-display text-sm sm:text-base font-semibold text-[#f7f8f8] truncate">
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
                </div>
              </div>
            );
          })}
        </motion.div>

        {/* Scroll Down Cue */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-6 flex justify-center"
        >
          <a
            href="#aufspaltung"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#8a8f98] hover:text-[#f7f8f8] transition-colors"
          >
            <EditableText
              value={meta.heroScrollCue}
              onCommit={(val) =>
                updateSectionDraft('meta', (p) => ({ ...p, heroScrollCue: val }))
              }
            />
            <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </a>
        </motion.div>
      </div>
    </section>
  );
}
