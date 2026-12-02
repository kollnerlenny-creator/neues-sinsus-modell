import {
  ArrowUpRight,
  Briefcase,
  ChevronDown,
  GitBranch,
  ShieldCheck,
  Swords,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { useSiteContent } from '../context/ContentContext';
import type { MilieuId, MilieuSpec } from '../data/milieus';
import { getMilieuIcon } from '../utils/milieuIcons';
import { hexToRgba, toPastelHex } from '../utils/pastelColor';
import { EditableNumber, EditableText } from './EditableText';

interface MilieusGridSectionProps {
  onFocusIn3D: (id: MilieuId) => void;
  onFocusInFlow?: (target: { side: '2026' | '2035'; id: string }) => void;
}

type MilieuFilter = 'all' | 'high' | 'pressure';

export function MilieusGridSection({
  onFocusIn3D,
  onFocusInFlow,
}: MilieusGridSectionProps) {
  const { content, updateSectionDraft, updateMilieu2035Field } = useSiteContent();
  const { meta } = content;
  const milieus = content.milieus_2035.milieus;
  const [filter, setFilter] = useState<MilieuFilter>('all');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const updateMilieu = (
    id: MilieuId,
    patch: Partial<MilieuSpec>,
  ) => {
    updateMilieu2035Field(id, patch);
  };

  const visibleMilieus = milieus.filter((m) => {
    if (filter === 'high') return m.resilienceScore >= 50;
    if (filter === 'pressure') return m.resilienceScore < 50;
    return true;
  });

  const allExpanded = visibleMilieus.every((m) => Boolean(expandedIds[m.id]));

  const toggleCard = (id: MilieuId) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleAll = () => {
    if (allExpanded) {
      setExpandedIds({});
    } else {
      const next: Record<string, boolean> = {};
      for (const m of visibleMilieus) next[m.id] = true;
      setExpandedIds(next);
    }
  };

  return (
    <section
      id="milieus-detail"
      className="section-anchor border-t border-white/[0.07] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="max-w-3xl">
            <p className="text-sm font-medium tracking-wide text-[#9ea4b0]">
              <EditableText
                value={meta.gridEyebrow}
                onCommit={(val) =>
                  updateSectionDraft('meta', (p) => ({ ...p, gridEyebrow: val }))
                }
              />
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[#f7f8f8] text-balance leading-[1.12]">
              <EditableText
                value={meta.gridHeadline}
                multiline
                onCommit={(val) =>
                  updateSectionDraft('meta', (p) => ({
                    ...p,
                    gridHeadline: val,
                  }))
                }
              />
            </h2>
            <p className="mt-3.5 text-base sm:text-[17px] leading-relaxed text-[#b4bac4]">
              <EditableText
                value={meta.gridDescription}
                multiline
                onCommit={(val) =>
                  updateSectionDraft('meta', (p) => ({
                    ...p,
                    gridDescription: val,
                  }))
                }
              />
            </p>
          </div>

          <button
            type="button"
            onClick={toggleAll}
            data-testid="toggle-all-milieus-btn"
            className="self-start lg:self-auto rounded-full border border-white/[0.14] bg-white/[0.04] px-4.5 py-2.5 text-sm font-medium text-[#e2e8f0] hover:bg-white/[0.09] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            {allExpanded ? 'Kompaktansicht' : 'Alle Vertiefungen öffnen'}
          </button>
        </motion.div>

        {/* Clean Resilience Filter Bar */}
        <div
          role="group"
          aria-label="Milieus nach Resilienz filtern"
          className="mt-7 inline-flex flex-wrap items-center gap-1.5 rounded-full border border-white/[0.09] bg-[#0b0d11] p-1"
        >
          {[
            { id: 'all', label: 'Alle (6)' },
            { id: 'high', label: 'Hohe Resilienz (Z ≥ 50)' },
            { id: 'pressure', label: 'Unter Druck (Z < 50)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as MilieuFilter)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                filter === tab.id
                  ? 'bg-[#f7f8f8] text-[#08090a] font-semibold'
                  : 'text-[#9ea4b0] hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {visibleMilieus.map((m, idx) => {
            const isExpanded = Boolean(expandedIds[m.id]);
            const Icon = getMilieuIcon(m.id);
            const pastel = toPastelHex(m.colorHex);

            return (
              <motion.article
                key={m.id}
                data-testid={`detail-card-${m.id}`}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{
                  duration: 0.42,
                  delay: (idx % 2) * 0.05,
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{
                  borderColor: hexToRgba(pastel, 0.24),
                  background: `radial-gradient(460px circle at 8% 0%, ${hexToRgba(pastel, 0.09)}, transparent 65%), linear-gradient(180deg, rgba(20, 23, 30, 0.9) 0%, rgba(11, 13, 18, 0.96) 100%)`,
                }}
                className="linear-surface-interactive flex flex-col justify-between overflow-hidden rounded-3xl border p-7 sm:p-8"
              >
                <div>
                  {/* Clean Header with Pastel Icon Tile & Unboxed Metrics */}
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border"
                        style={{
                          borderColor: hexToRgba(pastel, 0.34),
                          backgroundColor: hexToRgba(pastel, 0.12),
                        }}
                      >
                        <Icon
                          className="h-5 w-5"
                          style={{ color: pastel }}
                          aria-hidden="true"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-[#9ea4b0]">
                          <span style={{ color: pastel }}>
                            <EditableText
                              value={m.badge2035}
                              onCommit={(val) =>
                                updateMilieu(m.id, { badge2035: val })
                              }
                            />
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            <EditableText
                              value={m.socialLayerLabel}
                              onCommit={(val) =>
                                updateMilieu(m.id, { socialLayerLabel: val })
                              }
                            />
                          </span>
                        </div>
                        <h3 className="mt-1 font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#f7f8f8]">
                          <EditableText
                            value={m.name}
                            onCommit={(val) => updateMilieu(m.id, { name: val })}
                          />
                        </h3>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 text-sm tabular-nums shrink-0">
                      <span className="text-[#9ea4b0]">
                        Z{' '}
                        <strong className="font-semibold text-[#f7f8f8]">
                          <EditableNumber
                            value={m.resilienceScore}
                            min={0}
                            max={100}
                            suffix="/100"
                            onCommit={(val) =>
                              updateMilieu(m.id, { resilienceScore: val })
                            }
                          />
                        </strong>
                      </span>
                      <span className="text-white/25" aria-hidden="true">
                        ·
                      </span>
                      <span
                        className="text-lg font-semibold"
                        style={{ color: pastel }}
                      >
                        <EditableNumber
                          value={m.share2035}
                          min={0}
                          max={100}
                          step={0.5}
                          suffix=" %"
                          onCommit={(val) =>
                            updateMilieu(m.id, { share2035: val })
                          }
                        />
                      </span>
                    </div>
                  </div>

                  {/* Fatter Pastel Resilience Meter */}
                  <div
                    className="mt-5 h-3.5 sm:h-4 w-full overflow-hidden rounded-full"
                    style={{ backgroundColor: hexToRgba(pastel, 0.13) }}
                  >
                    <div
                      style={{
                        width: `${m.resilienceScore}%`,
                        backgroundColor: pastel,
                      }}
                      className="h-full rounded-full transition-[width] duration-500 ease-out"
                    />
                  </div>

                  <p className="mt-5 text-[15px] sm:text-base leading-relaxed text-[#e2e8f0]">
                    <EditableText
                      value={m.causalChainSummary}
                      multiline
                      onCommit={(val) =>
                        updateMilieu(m.id, { causalChainSummary: val })
                      }
                    />
                  </p>

                  {/* Smooth on-demand deep-dive */}
                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="mt-5 space-y-4 border-t border-white/[0.08] pt-5">
                          <div className="flex flex-wrap items-start justify-between gap-2 text-sm leading-relaxed text-[#9ea4b0]">
                            <div className="flex items-start gap-2.5 flex-1 min-w-[200px]">
                              <GitBranch
                                className="mt-1 h-4 w-4 shrink-0"
                                style={{ color: hexToRgba(pastel, 0.85) }}
                                aria-hidden="true"
                              />
                              <p>
                                <span className="font-semibold text-[#e2e8f0]">
                                  Herkunft 2026:
                                </span>{' '}
                                <EditableText
                                  value={m.originFrom2026}
                                  multiline
                                  onCommit={(val) =>
                                    updateMilieu(m.id, { originFrom2026: val })
                                  }
                                />
                              </p>
                            </div>
                            {onFocusInFlow && (
                              <button
                                type="button"
                                onClick={() =>
                                  onFocusInFlow({ side: '2035', id: m.id })
                                }
                                className="inline-flex items-center gap-1 text-xs font-medium text-[#cbd5e1] hover:text-white underline underline-offset-4 cursor-pointer shrink-0 whitespace-nowrap"
                              >
                                <span>Im Flussdiagramm zeigen</span>
                                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            )}
                          </div>

                          <p className="text-[15px] leading-relaxed text-[#cbd5e1]">
                            <EditableText
                              value={m.detailedProfile}
                              multiline
                              onCommit={(val) =>
                                updateMilieu(m.id, { detailedProfile: val })
                              }
                            />
                          </p>

                          <div>
                            <div className="flex items-center gap-2 text-sm sm:text-[15px] font-semibold text-[#f7f8f8]">
                              <ShieldCheck
                                className="h-4 w-4"
                                style={{ color: pastel }}
                                aria-hidden="true"
                              />
                              <span>
                                Resilienz-Mechanismus 2035 (
                                <EditableText
                                  value={m.resilienceRatingLabel}
                                  onCommit={(val) =>
                                    updateMilieu(m.id, {
                                      resilienceRatingLabel: val,
                                    })
                                  }
                                />
                                )
                              </span>
                            </div>
                            <p className="mt-1.5 text-[15px] leading-relaxed text-[#b4bac4]">
                              <EditableText
                                value={m.resilienceMechanism}
                                multiline
                                onCommit={(val) =>
                                  updateMilieu(m.id, {
                                    resilienceMechanism: val,
                                  })
                                }
                              />
                            </p>
                          </div>

                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 border-t border-white/[0.07] pt-4">
                            <div>
                              <div className="flex items-center gap-2 text-sm font-semibold text-[#f7f8f8]">
                                <Briefcase
                                  className="h-4 w-4 text-[#8a8f98]"
                                  aria-hidden="true"
                                />
                                <span>Typische Lebensrealität</span>
                              </div>
                              <p className="mt-1.5 text-sm leading-relaxed text-[#9ea4b0]">
                                <EditableText
                                  value={m.everydayExamples}
                                  multiline
                                  onCommit={(val) =>
                                    updateMilieu(m.id, {
                                      everydayExamples: val,
                                    })
                                  }
                                />
                              </p>
                            </div>
                            <div>
                              <div className="flex items-center gap-2 text-sm font-semibold text-[#f7f8f8]">
                                <Swords
                                  className="h-4 w-4 text-[#8a8f98]"
                                  aria-hidden="true"
                                />
                                <span>Gesellschaftliche Konfliktlinie</span>
                              </div>
                              <p className="mt-1.5 text-sm leading-relaxed text-[#9ea4b0]">
                                <EditableText
                                  value={m.conflictLine}
                                  multiline
                                  onCommit={(val) =>
                                    updateMilieu(m.id, { conflictLine: val })
                                  }
                                />
                              </p>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-5">
                  <button
                    type="button"
                    onClick={() => toggleCard(m.id)}
                    aria-expanded={isExpanded}
                    data-testid={`expand-card-${m.id}`}
                    className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[#9ea4b0] hover:text-[#f7f8f8] cursor-pointer transition-colors"
                  >
                    <span>
                      {isExpanded
                        ? 'Vertiefung einklappen'
                        : 'Resilienz & Alltag einblenden'}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-200 ${
                        isExpanded ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => onFocusIn3D(m.id)}
                    style={{
                      borderColor: hexToRgba(pastel, 0.34),
                      backgroundColor: hexToRgba(pastel, 0.1),
                    }}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold text-[#f7f8f8] hover:brightness-110 cursor-pointer transition-all"
                  >
                    <span>Im 3D-Modell fokussieren</span>
                    <ArrowUpRight
                      className="h-4 w-4"
                      style={{ color: pastel }}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
