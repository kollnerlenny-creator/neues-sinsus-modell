import { ArrowRight, Compass, Layers, MoveVertical, Users } from 'lucide-react';
import { motion } from 'motion/react';
import { useSiteContent } from '../context/ContentContext';
import type { WorkspaceView } from '../types/workspace';
import { PASTEL_MINT, hexToRgba, toPastelHex } from '../utils/pastelColor';
import { EditableText } from './EditableText';

const SHIFT_ICONS = [Layers, MoveVertical, Users];

interface HeroHookSectionProps {
  onSelectView: (view: WorkspaceView) => void;
}

export function HeroHookSection({ onSelectView }: HeroHookSectionProps) {
  const { content, updateSectionDraft } = useSiteContent();
  const { meta } = content;

  return (
    <section
      id="einstieg"
      className="section-anchor relative flex flex-col justify-center overflow-hidden pt-6 pb-5 sm:pt-10 sm:pb-8"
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
        {/* Compact Editorial Hero Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-4xl text-center"
        >
          <p className="text-xs sm:text-sm font-medium tracking-wide text-[#9ea4b0]">
            <EditableText
              value={meta.heroEyebrow}
              onCommit={(val) =>
                updateSectionDraft('meta', (p) => ({ ...p, heroEyebrow: val }))
              }
            />
          </p>

          <h1 className="mt-3 font-display text-3xl sm:text-4xl lg:text-[44px] font-semibold tracking-tight text-[#f7f8f8] leading-[1.08] text-balance">
            <EditableText
              value={meta.heroHeadline}
              multiline
              onCommit={(val) =>
                updateSectionDraft('meta', (p) => ({ ...p, heroHeadline: val }))
              }
            />
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-[#b4bac4]">
            <EditableText
              value={meta.heroLead}
              multiline
              onCommit={(val) =>
                updateSectionDraft('meta', (p) => ({ ...p, heroLead: val }))
              }
            />
          </p>

          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onSelectView('3d')}
              data-testid="hook-explore-3d-btn"
              className="inline-flex min-h-[40px] w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#f7f8f8] px-5 py-2 text-sm font-semibold text-[#040406] hover:bg-white transition-all shadow-[0_0_28px_rgba(255,255,255,0.14)] cursor-pointer whitespace-nowrap"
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
              onClick={() => onSelectView('selftest')}
              data-testid="hook-selftest-btn"
              className="inline-flex min-h-[40px] w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.03] px-5 py-2 text-sm font-medium text-[#e2e8f0] hover:border-white/[0.26] hover:bg-white/[0.07] hover:text-white cursor-pointer transition-colors whitespace-nowrap"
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

        {/* Compact Single-Row Key Metrics Strip */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="mt-4 grid grid-cols-1 divide-y md:grid-cols-3 md:divide-y-0 md:divide-x divide-white/[0.08] border-y border-white/[0.08]"
        >
          {meta.heroShifts.map((item, idx) => {
            const Icon = SHIFT_ICONS[idx % SHIFT_ICONS.length];
            const accent = toPastelHex(item.accent);
            return (
              <div
                key={`shift-${idx}`}
                className="flex items-center gap-3 px-4 py-2 sm:px-5 sm:py-2.5"
              >
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border"
                  style={{
                    borderColor: hexToRgba(accent, 0.3),
                    backgroundColor: hexToRgba(accent, 0.1),
                  }}
                >
                  <Icon
                    className="h-4 w-4"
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
                  <div className="font-display text-sm font-semibold text-[#f7f8f8] truncate">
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
      </div>
    </section>
  );
}
