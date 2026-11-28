import {
  ArrowDownRight,
  Box,
  Compass,
  Cpu,
  Flame,
  GitCompareArrows,
  GitFork,
  Hash,
  Layers,
  MoveVertical,
  Scale,
  TrendingUp,
  Users,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { useSiteContent } from '../context/ContentContext';
import type { MilieuId } from '../data/milieus';
import { getMilieuIcon } from '../utils/milieuIcons';
import { PASTEL_MINT, hexToRgba, toPastelHex } from '../utils/pastelColor';
import { EditableNumber, EditableText } from './EditableText';

type MatrixFocus = 'both' | '2026' | '2035';
type DetailTab = 'calculation' | 'comparison';

const ARGUMENT_ICONS = [Layers, MoveVertical, GitCompareArrows];
const CALC_STEP_ICONS = [Users, Cpu, Flame, TrendingUp];
const DIMENSION_ICONS = [Box, Hash, GitFork, Compass, Scale];

export function TransformationSection() {
  const { content, updateSectionDraft } = useSiteContent();
  const { transformation } = content;
  const milieus = content.milieus_2035.milieus;
  const [focus, setFocus] = useState<MatrixFocus>('both');
  const [activeTab, setActiveTab] = useState<DetailTab>('calculation');

  const updateMilieu = (
    id: MilieuId,
    patch: Partial<{ shortName: string; share2035: number }>,
  ) => {
    updateSectionDraft('milieus_2035', (p) => ({
      ...p,
      milieus: p.milieus.map((item) =>
        item.id === id ? { ...item, ...patch } : item,
      ),
    }));
  };

  const shareSegments = useMemo(
    () => [...milieus].sort((a, b) => b.share2035 - a.share2035),
    [milieus],
  );
  const totalShare2035 = useMemo(
    () => Math.round(milieus.reduce((s, m) => s + m.share2035, 0) * 10) / 10,
    [milieus],
  );

  return (
    <section
      id="transformation"
      className="section-anchor border-t border-white/[0.07] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end"
        >
          <div className="lg:col-span-7">
            <p className="text-sm font-medium tracking-wide text-[#9ea4b0]">
              <EditableText
                value={transformation.eyebrow}
                onCommit={(val) =>
                  updateSectionDraft('transformation', (p) => ({
                    ...p,
                    eyebrow: val,
                  }))
                }
              />
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[#f7f8f8] text-balance leading-[1.12]">
              <EditableText
                value={transformation.headline}
                multiline
                onCommit={(val) =>
                  updateSectionDraft('transformation', (p) => ({
                    ...p,
                    headline: val,
                  }))
                }
              />
            </h2>
          </div>
          <p className="lg:col-span-5 text-base sm:text-[17px] leading-relaxed text-[#b4bac4]">
            <EditableText
              value={transformation.description}
              multiline
              onCommit={(val) =>
                updateSectionDraft('transformation', (p) => ({
                  ...p,
                  description: val,
                }))
              }
            />
          </p>
        </motion.div>

        {/* Clean 3-column architectural thesis card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="linear-fade-window mt-12 grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.08] overflow-hidden rounded-3xl"
        >
          {transformation.arguments.map((arg, idx) => {
            const ArgIcon = ARGUMENT_ICONS[idx % ARGUMENT_ICONS.length];
            const cardTint =
              idx === 0
                ? '#C4B0FC'
                : idx === 1
                  ? PASTEL_MINT
                  : '#93C0FC';
            return (
              <motion.div
                key={arg.number}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: 0.5,
                  delay: 0.08 + idx * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="p-7 sm:p-9 flex flex-col justify-between transition-colors hover:bg-white/[0.015]"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-2xl border"
                      style={{
                        borderColor: hexToRgba(cardTint, 0.32),
                        backgroundColor: hexToRgba(cardTint, 0.12),
                        color: cardTint,
                      }}
                    >
                      <ArgIcon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span
                      className="tabular-nums text-sm font-semibold"
                      style={{ color: cardTint }}
                    >
                      <EditableText
                        value={arg.number}
                        onCommit={(val) =>
                          updateSectionDraft('transformation', (p) => ({
                            ...p,
                            arguments: p.arguments.map((a, i) =>
                              i === idx ? { ...a, number: val } : a,
                            ),
                          }))
                        }
                      />
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-xl font-semibold leading-snug text-[#f7f8f8]">
                    <EditableText
                      value={arg.title}
                      onCommit={(val) =>
                        updateSectionDraft('transformation', (p) => ({
                          ...p,
                          arguments: p.arguments.map((a, i) =>
                            i === idx ? { ...a, title: val } : a,
                          ),
                        }))
                      }
                    />
                  </h3>
                  <p className="mt-3 text-[15px] sm:text-base leading-relaxed text-[#b4bac4]">
                    <EditableText
                      value={arg.body}
                      multiline
                      onCommit={(val) =>
                        updateSectionDraft('transformation', (p) => ({
                          ...p,
                          arguments: p.arguments.map((a, i) =>
                            i === idx ? { ...a, body: val } : a,
                          ),
                        }))
                      }
                    />
                  </p>
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Clean Tabbed Deep-Dive Selector */}
        <div className="mt-10 flex justify-center sm:justify-start">
          <div
            role="tablist"
            aria-label="Analyse-Ansicht wählen"
            className="inline-flex items-center gap-1 rounded-full border border-white/[0.1] bg-[#0b0d11] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'calculation'}
              onClick={() => setActiveTab('calculation')}
              className={`rounded-full px-4.5 py-2 text-sm font-medium transition-colors cursor-pointer ${
                activeTab === 'calculation'
                  ? 'bg-[#f7f8f8] text-[#08090a] font-semibold'
                  : 'text-[#9ea4b0] hover:text-white'
              }`}
            >
              Rechenweg 2035 (100 %)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'comparison'}
              onClick={() => setActiveTab('comparison')}
              className={`rounded-full px-4.5 py-2 text-sm font-medium transition-colors cursor-pointer ${
                activeTab === 'comparison'
                  ? 'bg-[#f7f8f8] text-[#08090a] font-semibold'
                  : 'text-[#9ea4b0] hover:text-white'
              }`}
            >
              Systemvergleich 2026 vs. 2035
            </button>
          </div>
        </div>

        {/* Calculation Infobox */}
        {activeTab === 'calculation' && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            data-testid="calculation-infobox"
            className="linear-fade-window mt-5 overflow-hidden rounded-3xl p-7 sm:p-9"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-medium text-[#9ea4b0]">
                  <EditableText
                    value={transformation.calcEyebrow}
                    onCommit={(val) =>
                      updateSectionDraft('transformation', (p) => ({
                        ...p,
                        calcEyebrow: val,
                      }))
                    }
                  />
                </p>
                <h3 className="mt-1 font-display text-xl sm:text-2xl font-semibold text-[#f7f8f8]">
                  <EditableText
                    value={transformation.calcHeadline}
                    onCommit={(val) =>
                      updateSectionDraft('transformation', (p) => ({
                        ...p,
                        calcHeadline: val,
                      }))
                    }
                  />
                </h3>
              </div>
              <div className="flex items-center gap-4">
                <span
                  className="tabular-nums text-sm sm:text-base font-semibold"
                  style={{ color: PASTEL_MINT }}
                >
                  Gesamtsumme = {totalShare2035} %
                </span>
                <a
                  href="#verteilung"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#e2e8f0] hover:text-white transition-colors"
                >
                  <span>Kausalketten im Detail</span>
                  <ArrowDownRight className="h-4 w-4 text-[#9ea4b0]" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Fat Visual 100% Stacked Pastel Distribution Bar */}
            <div className="mt-7">
              <div
                className="flex h-10 sm:h-12 w-full overflow-hidden rounded-2xl border border-white/[0.12] bg-white/[0.04] p-1 gap-1"
                aria-label="Prozentverteilung der 6 Zukunfts-Milieus 2035 (Summe 100 %)"
              >
                {shareSegments.map((m) => {
                  const pastel = toPastelHex(m.colorHex);
                  const segPct =
                    totalShare2035 > 0 ? (m.share2035 / totalShare2035) * 100 : 16.6;
                  return (
                    <div
                      key={m.id}
                      title={`${m.shortName}: ${m.share2035} %`}
                      className="flex h-full items-center justify-center first:rounded-l-xl last:rounded-r-xl rounded-md transition-opacity hover:opacity-90 overflow-hidden px-1"
                      style={{
                        width: `${segPct}%`,
                        backgroundColor: pastel,
                      }}
                    >
                      {segPct >= 9 && (
                        <span className="tabular-nums text-xs sm:text-sm font-semibold text-[#07090c] truncate">
                          {m.share2035} %
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {shareSegments.map((m) => {
                  const MIcon = getMilieuIcon(m.id);
                  const pastel = toPastelHex(m.colorHex);
                  return (
                    <div
                      key={m.id}
                      style={{
                        borderColor: hexToRgba(pastel, 0.24),
                        backgroundColor: hexToRgba(pastel, 0.065),
                      }}
                      className="flex items-center justify-between gap-2.5 rounded-2xl border px-3.5 py-2.5"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <MIcon
                          className="h-4.5 w-4.5 shrink-0"
                          style={{ color: pastel }}
                          aria-hidden="true"
                        />
                        <span className="truncate text-sm font-medium text-[#e2e8f0]">
                          <EditableText
                            value={m.shortName}
                            onCommit={(val) =>
                              updateMilieu(m.id, { shortName: val })
                            }
                          />
                        </span>
                      </div>
                      <span
                        className="tabular-nums text-base font-semibold shrink-0"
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
                  );
                })}
              </div>
            </div>

            {/* 4 calculation items */}
            <div className="mt-7 grid grid-cols-1 gap-x-8 gap-y-6 border-t border-white/[0.08] pt-7 md:grid-cols-2">
              {transformation.calcSteps.map((item, idx) => {
                const StepIcon = CALC_STEP_ICONS[idx % CALC_STEP_ICONS.length];
                const stepPastel = toPastelHex(item.color);
                return (
                  <motion.div
                    key={item.number}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.12 }}
                    transition={{
                      duration: 0.45,
                      delay: idx * 0.07,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="flex items-start gap-4"
                  >
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border"
                      style={{
                        borderColor: hexToRgba(stepPastel, 0.34),
                        backgroundColor: hexToRgba(stepPastel, 0.12),
                      }}
                    >
                      <StepIcon
                        className="h-5 w-5"
                        style={{ color: stepPastel }}
                        aria-hidden="true"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-2.5">
                        <span className="tabular-nums text-sm font-semibold text-[#8a8f98]">
                          <EditableText
                            value={item.number}
                            onCommit={(val) =>
                              updateSectionDraft('transformation', (p) => ({
                                ...p,
                                calcSteps: p.calcSteps.map((s, i) =>
                                  i === idx ? { ...s, number: val } : s,
                                ),
                              }))
                            }
                          />
                        </span>
                        <span className="text-base font-semibold text-[#f7f8f8]">
                          <EditableText
                            value={item.title}
                            onCommit={(val) =>
                              updateSectionDraft('transformation', (p) => ({
                                ...p,
                                calcSteps: p.calcSteps.map((s, i) =>
                                  i === idx ? { ...s, title: val } : s,
                                ),
                              }))
                            }
                          />
                        </span>
                        <span
                          className="tabular-nums text-sm sm:text-[15px] font-semibold"
                          style={{ color: stepPastel }}
                        >
                          <EditableText
                            value={item.delta}
                            onCommit={(val) =>
                              updateSectionDraft('transformation', (p) => ({
                                ...p,
                                calcSteps: p.calcSteps.map((s, i) =>
                                  i === idx ? { ...s, delta: val } : s,
                                ),
                              }))
                            }
                          />
                        </span>
                      </div>
                      <p className="mt-1.5 text-[15px] leading-relaxed text-[#b4bac4]">
                        <EditableText
                          value={item.summary}
                          multiline
                          onCommit={(val) =>
                            updateSectionDraft('transformation', (p) => ({
                              ...p,
                              calcSteps: p.calcSteps.map((s, i) =>
                                i === idx ? { ...s, summary: val } : s,
                              ),
                            }))
                          }
                        />
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Interactive Comparison Matrix */}
        {activeTab === 'comparison' && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="linear-fade-window mt-5 overflow-hidden rounded-3xl"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-white/[0.08] px-6 py-6 sm:px-8">
              <div>
                <h3 className="font-display text-xl font-semibold text-[#f7f8f8]">
                  <EditableText
                    value={transformation.compHeadline}
                    onCommit={(val) =>
                      updateSectionDraft('transformation', (p) => ({
                        ...p,
                        compHeadline: val,
                      }))
                    }
                  />
                </h3>
                <p className="mt-1 text-sm sm:text-[15px] text-[#9ea4b0]">
                  <EditableText
                    value={transformation.compDescription}
                    multiline
                    onCommit={(val) =>
                      updateSectionDraft('transformation', (p) => ({
                        ...p,
                        compDescription: val,
                      }))
                    }
                  />
                </p>
              </div>

              <div
                role="group"
                aria-label="Vergleichsspalte hervorheben"
                className="inline-flex items-center gap-1 rounded-full border border-white/[0.1] bg-[#08090a] p-1 self-start sm:self-auto"
              >
                {[
                  { id: 'both', label: 'Direktvergleich' },
                  { id: '2026', label: '2026 Fokus' },
                  { id: '2035', label: '2035 Fokus' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFocus(tab.id as MatrixFocus)}
                    className={`relative rounded-full px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      focus === tab.id
                        ? 'text-[#f7f8f8]'
                        : 'text-[#8a8f98] hover:text-[#f7f8f8]'
                    }`}
                  >
                    {focus === tab.id && (
                      <motion.span
                        layoutId="matrix-focus-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-full bg-white/[0.14]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Mobile stacked comparison cards */}
            <div className="divide-y divide-white/[0.06] md:hidden">
              {transformation.comparisonRows.map((row, idx) => {
                const DimIcon = DIMENSION_ICONS[idx % DIMENSION_ICONS.length];
                return (
                  <div key={`${row.criterion}-${idx}`} className="p-5 space-y-3">
                    <div className="flex items-center gap-2.5">
                      <DimIcon className="h-4.5 w-4.5 text-[#8a8f98]" aria-hidden="true" />
                      <span className="text-base font-semibold text-[#f7f8f8]">
                        <EditableText
                          value={row.criterion}
                          onCommit={(val) =>
                            updateSectionDraft('transformation', (p) => ({
                              ...p,
                              comparisonRows: p.comparisonRows.map((r, i) =>
                                i === idx ? { ...r, criterion: val } : r,
                              ),
                            }))
                          }
                        />
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-3 text-[15px]">
                      <div
                        className={`rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 transition-opacity ${
                          focus === '2035' ? 'opacity-35' : 'opacity-100'
                        }`}
                      >
                        <div className="text-sm font-medium text-[#9ea4b0]">
                          2026 · 2D-Modell (10 Milieus)
                        </div>
                        <p className="mt-1 leading-relaxed text-[#cbd5e1]">
                          <EditableText
                            value={row.model2026}
                            multiline
                            onCommit={(val) =>
                              updateSectionDraft('transformation', (p) => ({
                                ...p,
                                comparisonRows: p.comparisonRows.map((r, i) =>
                                  i === idx ? { ...r, model2026: val } : r,
                                ),
                              }))
                            }
                          />
                        </p>
                      </div>
                      <div
                        style={{
                          borderColor: hexToRgba(PASTEL_MINT, 0.24),
                          backgroundColor: hexToRgba(PASTEL_MINT, 0.06),
                        }}
                        className={`rounded-2xl border p-4 transition-opacity ${
                          focus === '2026' ? 'opacity-35' : 'opacity-100'
                        }`}
                      >
                        <div
                          className="text-sm font-semibold"
                          style={{ color: PASTEL_MINT }}
                        >
                          2035 · Schwebendes 3D-Modell (6 Milieus)
                        </div>
                        <p className="mt-1 leading-relaxed text-[#f7f8f8]">
                          <EditableText
                            value={row.model2035}
                            multiline
                            onCommit={(val) =>
                              updateSectionDraft('transformation', (p) => ({
                                ...p,
                                comparisonRows: p.comparisonRows.map((r, i) =>
                                  i === idx ? { ...r, model2035: val } : r,
                                ),
                              }))
                            }
                          />
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop 3-column comparison table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-[15px]">
                <thead>
                  <tr className="border-b border-white/[0.08] text-sm font-semibold text-[#9ea4b0]">
                    <th className="py-4 pl-6 sm:pl-8 pr-4 w-[26%]">Dimension</th>
                    <th
                      className={`py-4 px-5 w-[37%] transition-opacity duration-200 ${
                        focus === '2035' ? 'opacity-40' : 'opacity-100'
                      }`}
                    >
                      2026 · Klassisches 2D-Modell (10 Milieus)
                    </th>
                    <th
                      className={`py-4 pl-5 pr-6 sm:pr-8 w-[37%] bg-white/[0.025] text-[#f7f8f8] transition-opacity duration-200 ${
                        focus === '2026' ? 'opacity-40' : 'opacity-100'
                      }`}
                    >
                      2035 · Schwebendes 3D-Modell (6 Milieus)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {transformation.comparisonRows.map((row, idx) => {
                    const DimIcon = DIMENSION_ICONS[idx % DIMENSION_ICONS.length];
                    return (
                      <tr
                        key={`${row.criterion}-${idx}`}
                        className="align-top transition-colors hover:bg-white/[0.025]"
                      >
                        <td className="py-5 pl-6 sm:pl-8 pr-4">
                          <div className="flex items-center gap-3">
                            <DimIcon
                              className="h-4.5 w-4.5 shrink-0 text-[#8a8f98]"
                              aria-hidden="true"
                            />
                            <span className="font-semibold text-[#f7f8f8]">
                              <EditableText
                                value={row.criterion}
                                onCommit={(val) =>
                                  updateSectionDraft('transformation', (p) => ({
                                    ...p,
                                    comparisonRows: p.comparisonRows.map((r, i) =>
                                      i === idx ? { ...r, criterion: val } : r,
                                    ),
                                  }))
                                }
                              />
                            </span>
                          </div>
                        </td>
                        <td
                          className={`py-5 px-5 leading-relaxed text-[#b4bac4] transition-opacity duration-200 ${
                            focus === '2035' ? 'opacity-35' : 'opacity-100'
                          }`}
                        >
                          <EditableText
                            value={row.model2026}
                            multiline
                            onCommit={(val) =>
                              updateSectionDraft('transformation', (p) => ({
                                ...p,
                                comparisonRows: p.comparisonRows.map((r, i) =>
                                  i === idx ? { ...r, model2026: val } : r,
                                ),
                              }))
                            }
                          />
                        </td>
                        <td
                          className={`py-5 pl-5 pr-6 sm:pr-8 leading-relaxed bg-white/[0.025] text-[#f7f8f8] transition-opacity duration-200 ${
                            focus === '2026' ? 'opacity-35' : 'opacity-100'
                          }`}
                        >
                          <EditableText
                            value={row.model2035}
                            multiline
                            onCommit={(val) =>
                              updateSectionDraft('transformation', (p) => ({
                                ...p,
                                comparisonRows: p.comparisonRows.map((r, i) =>
                                  i === idx ? { ...r, model2035: val } : r,
                                ),
                              }))
                            }
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
