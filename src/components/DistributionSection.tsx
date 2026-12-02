import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  Cpu,
  ExternalLink,
  Flame,
  GitMerge,
  Layers,
  TrendingDown,
  TrendingUp,
  Users,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { useSiteContent } from '../context/ContentContext';
import { getMilieuIcon } from '../utils/milieuIcons';
import { PASTEL_AMBER, PASTEL_MINT, hexToRgba, toPastelHex } from '../utils/pastelColor';
import { EditableNumber, EditableText } from './EditableText';

const SHIFT_ICONS = [Users, Cpu, Flame, Layers];

export function DistributionSection() {
  const { content, updateSectionDraft, updateMilieu2035Field } = useSiteContent();
  const { distribution } = content;
  const milieus = content.milieus_2035.milieus;
  const [expandedShifts, setExpandedShifts] = useState<Record<string, boolean>>({
    '01': true,
  });

  const sorted2035 = useMemo(
    () => [...milieus].sort((a, b) => b.share2035 - a.share2035),
    [milieus],
  );
  const maxScale = useMemo(
    () =>
      Math.max(
        1,
        ...sorted2035.flatMap((m) => [m.share2035, m.share2026]),
      ),
    [sorted2035],
  );
  const totalShare2035 = useMemo(
    () => Math.round(milieus.reduce((s, m) => s + m.share2035, 0) * 10) / 10,
    [milieus],
  );

  const toggleShift = (num: string) => {
    setExpandedShifts((prev) => ({ ...prev, [num]: !prev[num] }));
  };

  return (
    <section
      id="verteilung"
      className="section-anchor border-t border-white/[0.07] py-8 sm:py-12"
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
                value={distribution.eyebrow}
                onCommit={(val) =>
                  updateSectionDraft('distribution', (p) => ({
                    ...p,
                    eyebrow: val,
                  }))
                }
              />
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[#f7f8f8] text-balance leading-[1.12]">
              <EditableText
                value={distribution.headline}
                multiline
                onCommit={(val) =>
                  updateSectionDraft('distribution', (p) => ({
                    ...p,
                    headline: val,
                  }))
                }
              />
            </h2>
          </div>
          <p className="lg:col-span-5 text-base sm:text-[17px] leading-relaxed text-[#b4bac4]">
            <EditableText
              value={distribution.description}
              multiline
              onCommit={(val) =>
                updateSectionDraft('distribution', (p) => ({
                  ...p,
                  description: val,
                }))
              }
            />
          </p>
        </motion.div>

        {/* Unified Proportional Pastel Distribution Comparison (shared baseline, always 100% visible) */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="linear-fade-window mt-10 overflow-hidden rounded-3xl p-6 sm:p-9"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
            <div>
              <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#f7f8f8]">
                <EditableText
                  value={
                    distribution.distCompareHeadline ??
                    'Prozentverteilung 2026 vs. 2035 im Direktvergleich'
                  }
                  onCommit={(val) =>
                    updateSectionDraft('distribution', (p) => ({
                      ...p,
                      distCompareHeadline: val,
                    }))
                  }
                />
              </h3>
              <p className="mt-1 text-sm text-[#9ea4b0]">
                <EditableText
                  value={
                    distribution.distCompareSubtitle ??
                    'Gemeinsame Skala bis zum Höchstwert – Markierungsstrich zeigt den Stand 2026'
                  }
                  onCommit={(val) =>
                    updateSectionDraft('distribution', (p) => ({
                      ...p,
                      distCompareSubtitle: val,
                    }))
                  }
                />{' '}
                <span className="tabular-nums text-[#cbd5e1]">
                  (Max: {maxScale} %)
                </span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-4 rounded-2xl border border-white/[0.09] bg-white/[0.03] px-3.5 py-2 text-xs sm:text-sm text-[#cbd5e1]">
                <span className="inline-flex items-center gap-2">
                  <span
                    className="h-3.5 w-[3px] rounded-full bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.6)]"
                    aria-hidden="true"
                  />
                  <span>Stand 2026</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <span
                    className="h-2.5 w-4 rounded-sm"
                    style={{ backgroundColor: PASTEL_MINT }}
                    aria-hidden="true"
                  />
                  <span>2035</span>
                </span>
              </div>
              <div
                className="rounded-2xl border px-3.5 py-2 text-sm font-semibold tabular-nums"
                style={{
                  borderColor: hexToRgba(PASTEL_MINT, 0.3),
                  backgroundColor: hexToRgba(PASTEL_MINT, 0.1),
                  color: PASTEL_MINT,
                }}
              >
                Summe 2035: {totalShare2035} %
              </div>
            </div>
          </div>

          {/* Compact 100% Stacked Overview Bar */}
          <div className="mt-5">
            <div
              className="flex h-8 sm:h-9 w-full overflow-hidden rounded-xl border border-white/[0.12] bg-white/[0.04] p-1 gap-1"
              aria-label="Prozentverteilung der 6 Zukunfts-Milieus 2035 (Summe 100 %)"
            >
              {sorted2035.map((m) => {
                const pastel = toPastelHex(m.colorHex);
                const segPct =
                  totalShare2035 > 0 ? (m.share2035 / totalShare2035) * 100 : 16.6;
                return (
                  <div
                    key={`stack-${m.id}`}
                    title={`${m.shortName}: ${m.share2035} %`}
                    className="flex h-full items-center justify-center first:rounded-l-lg last:rounded-r-lg rounded-sm transition-opacity hover:opacity-90 overflow-hidden px-1.5"
                    style={{
                      width: `${segPct}%`,
                      backgroundColor: pastel,
                    }}
                  >
                    {segPct >= 9 && (
                      <span className="tabular-nums text-xs font-semibold text-[#07090c] truncate">
                        {m.shortName.split(' ')[0]} · {m.share2035} %
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 space-y-5">
            {sorted2035.map((m) => {
              const Icon = getMilieuIcon(m.id);
              const pastel = toPastelHex(m.colorHex);
              const diff = Math.round((m.share2035 - m.share2026) * 10) / 10;
              const diffLabel =
                diff > 0 ? `+${diff} %` : diff < 0 ? `${diff} %` : '±0 %';
              const fillPct2026 = Math.min(
                100,
                Math.max(8, (m.share2026 / maxScale) * 100),
              );
              const fillPct2035 = Math.min(
                100,
                Math.max(8, (m.share2035 / maxScale) * 100),
              );

              return (
                <div
                  key={m.id}
                  className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-center sm:gap-5"
                >
                  {/* Milieu Label + 2026 Baseline */}
                  <div className="sm:col-span-5 lg:col-span-4 flex items-center gap-3.5 min-w-0">
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border"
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
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-base font-semibold leading-snug break-words text-[#f7f8f8]">
                          <EditableText
                            value={m.shortName}
                            onCommit={(val) =>
                              updateMilieu2035Field(m.id, { shortName: val })
                            }
                          />
                        </div>
                        <span
                          className="sm:hidden tabular-nums text-lg font-semibold shrink-0"
                          style={{ color: pastel }}
                        >
                          <EditableNumber
                            value={m.share2035}
                            min={0}
                            max={100}
                            step={0.5}
                            suffix=" %"
                            onCommit={(val) =>
                              updateMilieu2035Field(m.id, { share2035: val })
                            }
                          />
                        </span>
                      </div>
                      <div className="mt-0.5 tabular-nums text-sm text-[#9ea4b0]">
                        2026:{' '}
                        <EditableNumber
                          value={m.share2026}
                          min={0}
                          max={100}
                          step={0.5}
                          suffix=" %"
                          onCommit={(val) =>
                            updateMilieu2035Field(m.id, { share2026: val })
                          }
                        />{' '}
                        · <span className="font-medium" style={{ color: pastel }}>{diffLabel}</span>
                      </div>
                    </div>
                  </div>

                  {/* Single Fat 2035 Pastel Bar with Direct 2026 Marker Line */}
                  <div className="sm:col-span-5 lg:col-span-6">
                    <div
                      className="relative h-8 sm:h-9 w-full overflow-visible rounded-xl border"
                      style={{
                        borderColor: hexToRgba(pastel, 0.24),
                        backgroundColor: hexToRgba(pastel, 0.09),
                      }}
                    >
                      {/* Subtle gray extent up to 2026 when a milieu shrank vs 2026 */}
                      {m.share2026 > m.share2035 && (
                        <div
                          aria-hidden="true"
                          style={{ width: `${fillPct2026}%` }}
                          className="absolute inset-y-0 left-0 rounded-xl bg-white/[0.11] transition-[width] duration-500 ease-out"
                        />
                      )}

                      {/* Fat 2035 Pastel Bar */}
                      <div
                        style={{
                          width: `${fillPct2035}%`,
                          backgroundColor: pastel,
                        }}
                        className="relative z-10 flex h-full items-center justify-start rounded-xl pl-3.5 transition-[width] duration-500 ease-out"
                      >
                        <span className="tabular-nums text-xs sm:text-sm font-semibold text-[#07090c]">
                          {m.share2035} %
                        </span>
                      </div>

                      {/* Crisp Vertical Marker for 2026 Value */}
                      <div
                        title={`Stand 2026: ${m.share2026} %`}
                        aria-label={`Markierung 2026: ${m.share2026} %`}
                        style={{
                          left: `clamp(4px, ${fillPct2026}%, calc(100% - 4px))`,
                        }}
                        className="pointer-events-none absolute -top-1 -bottom-1 z-20 -translate-x-1/2 flex flex-col items-center justify-between"
                      >
                        <span className="h-1.5 w-2.5 rounded-full bg-white shadow-[0_0_0_1.5px_rgba(7,9,12,0.9)]" />
                        <span className="w-[3px] flex-1 bg-white shadow-[0_0_0_1.5px_rgba(7,9,12,0.85)]" />
                        <span className="h-1.5 w-2.5 rounded-full bg-white shadow-[0_0_0_1.5px_rgba(7,9,12,0.9)]" />
                      </div>
                    </div>
                  </div>

                  {/* Right Editable 2035 Share */}
                  <div
                    className="hidden sm:flex sm:col-span-2 items-center justify-end tabular-nums text-2xl font-semibold"
                    style={{ color: pastel }}
                  >
                    <EditableNumber
                      value={m.share2035}
                      min={0}
                      max={100}
                      step={0.5}
                      suffix=" %"
                      onCommit={(val) =>
                        updateMilieu2035Field(m.id, { share2035: val })
                      }
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Clean Architectural Causal Ledger */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          data-testid="distribution-ledger"
          className="linear-fade-window relative mt-8 divide-y divide-white/[0.08] overflow-hidden rounded-3xl"
        >
          {distribution.causalShifts.map((item, idx) => {
            const ShiftIcon = SHIFT_ICONS[idx % SHIFT_ICONS.length];
            const accent = toPastelHex(item.accentColor);
            const TrendIcon =
              item.trend === 'up'
                ? TrendingUp
                : item.trend === 'down'
                  ? TrendingDown
                  : GitMerge;

            return (
              <motion.div
                key={`shift-${idx}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{
                  duration: 0.5,
                  delay: idx * 0.05,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="grid grid-cols-1 gap-6 p-7 sm:p-10 lg:grid-cols-12 lg:gap-12 transition-colors hover:bg-white/[0.015]"
              >
                {/* Left index, pastel icon & metric */}
                <div className="lg:col-span-5 flex flex-col justify-between gap-5">
                  <div>
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border"
                        style={{
                          borderColor: hexToRgba(accent, 0.34),
                          backgroundColor: hexToRgba(accent, 0.12),
                        }}
                      >
                        <ShiftIcon
                          className="h-5 w-5"
                          style={{ color: accent }}
                          aria-hidden="true"
                        />
                      </div>
                      <div className="flex items-center gap-2 text-sm font-medium text-[#9ea4b0]">
                        <span className="tabular-nums font-semibold" style={{ color: accent }}>
                          <EditableText
                            value={item.number}
                            onCommit={(val) =>
                              updateSectionDraft('distribution', (p) => ({
                                ...p,
                                causalShifts: p.causalShifts.map((c, i) =>
                                  i === idx ? { ...c, number: val } : c,
                                ),
                              }))
                            }
                          />
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#cbd5e1]">
                          <EditableText
                            value={item.tag}
                            onCommit={(val) =>
                              updateSectionDraft('distribution', (p) => ({
                                ...p,
                                causalShifts: p.causalShifts.map((c, i) =>
                                  i === idx ? { ...c, tag: val } : c,
                                ),
                              }))
                            }
                          />
                        </span>
                      </div>
                    </div>

                    <h3 className="mt-4 font-display text-xl sm:text-2xl font-semibold leading-snug text-[#f7f8f8]">
                      <EditableText
                        value={item.question}
                        multiline
                        onCommit={(val) =>
                          updateSectionDraft('distribution', (p) => ({
                            ...p,
                            causalShifts: p.causalShifts.map((c, i) =>
                              i === idx ? { ...c, question: val } : c,
                            ),
                          }))
                        }
                      />
                    </h3>
                  </div>

                  <div
                    className="inline-flex flex-wrap items-center gap-3 self-start rounded-2xl border px-4 py-2.5"
                    style={{
                      borderColor: hexToRgba(accent, 0.24),
                      backgroundColor: hexToRgba(accent, 0.08),
                    }}
                  >
                    <span className="tabular-nums text-base font-semibold text-[#f7f8f8]">
                      <EditableText
                        value={item.transition}
                        onCommit={(val) =>
                          updateSectionDraft('distribution', (p) => ({
                            ...p,
                            causalShifts: p.causalShifts.map((c, i) =>
                              i === idx ? { ...c, transition: val } : c,
                            ),
                          }))
                        }
                      />
                    </span>
                    <span className="text-white/25" aria-hidden="true">
                      ·
                    </span>
                    <span
                      className="inline-flex items-center gap-1.5 tabular-nums text-sm sm:text-[15px] font-semibold"
                      style={{ color: accent }}
                    >
                      <TrendIcon className="h-4 w-4" aria-hidden="true" />
                      <EditableText
                        value={item.delta}
                        onCommit={(val) =>
                          updateSectionDraft('distribution', (p) => ({
                            ...p,
                            causalShifts: p.causalShifts.map((c, i) =>
                              i === idx ? { ...c, delta: val } : c,
                            ),
                          }))
                        }
                      />
                    </span>
                  </div>
                </div>

                {/* Right clean sociological & mathematical derivation */}
                <div className="lg:col-span-7 flex flex-col justify-center">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-medium text-[#9ea4b0]">
                      {item.subGroups
                        ? '3 Gruppen-Verschmelzungen im Detail'
                        : 'Ausgangslage 2026 & Kausalkette 2035'}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleShift(item.number)}
                      aria-expanded={Boolean(expandedShifts[item.number])}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.04] px-3.5 py-1.5 text-sm font-medium text-[#e2e8f0] hover:bg-white/[0.09] hover:text-white cursor-pointer transition-colors"
                    >
                      <span>
                        {expandedShifts[item.number] ? 'Einklappen' : 'Begründung zeigen'}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform duration-200 ${
                          expandedShifts[item.number] ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <AnimatePresence initial={false}>
                    {expandedShifts[item.number] && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="pt-4">
                          {item.subGroups ? (
                            <div className="space-y-4">
                              {item.subGroups.map((sg, sgIdx) => {
                                const SgIcon = getMilieuIcon(sg.milieuId);
                                const sgColor = toPastelHex(sg.color);
                                return (
                                  <div
                                    key={`sg-${sgIdx}`}
                                    style={{
                                      borderColor: hexToRgba(sgColor, 0.24),
                                      backgroundColor: hexToRgba(sgColor, 0.065),
                                    }}
                                    className="rounded-2xl border p-4 sm:p-5"
                                  >
                                    <div className="flex items-center justify-between gap-3">
                                      <div className="flex items-center gap-2.5">
                                        <SgIcon
                                          className="h-4.5 w-4.5 shrink-0"
                                          style={{ color: sgColor }}
                                          aria-hidden="true"
                                        />
                                        <span className="text-base font-semibold text-[#f7f8f8]">
                                          <EditableText
                                            value={sg.name}
                                            onCommit={(val) =>
                                              updateSectionDraft('distribution', (p) => ({
                                                ...p,
                                                causalShifts: p.causalShifts.map((c, i) =>
                                                  i === idx && c.subGroups
                                                    ? {
                                                        ...c,
                                                        subGroups: c.subGroups.map(
                                                          (sub, sI) =>
                                                            sI === sgIdx
                                                              ? { ...sub, name: val }
                                                              : sub,
                                                        ),
                                                      }
                                                    : c,
                                                ),
                                              }))
                                            }
                                          />
                                        </span>
                                      </div>
                                      <span
                                        className="tabular-nums text-lg font-semibold"
                                        style={{ color: sgColor }}
                                      >
                                        <EditableText
                                          value={sg.share}
                                          onCommit={(val) =>
                                            updateSectionDraft('distribution', (p) => ({
                                              ...p,
                                              causalShifts: p.causalShifts.map((c, i) =>
                                                i === idx && c.subGroups
                                                  ? {
                                                      ...c,
                                                      subGroups: c.subGroups.map(
                                                        (sub, sI) =>
                                                          sI === sgIdx
                                                            ? { ...sub, share: val }
                                                            : sub,
                                                      ),
                                                    }
                                                  : c,
                                              ),
                                            }))
                                          }
                                        />
                                      </span>
                                    </div>
                                    <p className="mt-2 text-[15px] leading-relaxed text-[#d1d5db]">
                                      <EditableText
                                        value={sg.text}
                                        multiline
                                        onCommit={(val) =>
                                          updateSectionDraft('distribution', (p) => ({
                                            ...p,
                                            causalShifts: p.causalShifts.map((c, i) =>
                                              i === idx && c.subGroups
                                                ? {
                                                    ...c,
                                                    subGroups: c.subGroups.map(
                                                      (sub, sI) =>
                                                        sI === sgIdx
                                                          ? { ...sub, text: val }
                                                          : sub,
                                                    ),
                                                  }
                                                : c,
                                            ),
                                          }))
                                        }
                                      />
                                    </p>
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <div className="space-y-4">
                              <div>
                                <div className="flex items-center gap-2 text-sm sm:text-[15px] font-semibold text-[#e2e8f0]">
                                  <ArrowRight
                                    className="h-4 w-4 text-[#8a8f98]"
                                    aria-hidden="true"
                                  />
                                  <span>Ausgangslage 2026</span>
                                </div>
                                <p className="mt-1.5 text-[15px] sm:text-base leading-relaxed text-[#b4bac4]">
                                  <EditableText
                                    value={item.baseline2026 ?? ''}
                                    multiline
                                    onCommit={(val) =>
                                      updateSectionDraft('distribution', (p) => ({
                                        ...p,
                                        causalShifts: p.causalShifts.map((c, i) =>
                                          i === idx ? { ...c, baseline2026: val } : c,
                                        ),
                                      }))
                                    }
                                  />
                                </p>
                              </div>

                              <div className="border-t border-white/[0.08] pt-4">
                                <div
                                  className="text-sm sm:text-[15px] font-semibold"
                                  style={{ color: accent }}
                                >
                                  <EditableText
                                    value={item.developmentLabel ?? ''}
                                    onCommit={(val) =>
                                      updateSectionDraft('distribution', (p) => ({
                                        ...p,
                                        causalShifts: p.causalShifts.map((c, i) =>
                                          i === idx
                                            ? { ...c, developmentLabel: val }
                                            : c,
                                        ),
                                      }))
                                    }
                                  />
                                </div>
                                <p className="mt-1.5 text-[15px] sm:text-base leading-relaxed text-[#d1d5db]">
                                  <EditableText
                                    value={item.development2035 ?? ''}
                                    multiline
                                    onCommit={(val) =>
                                      updateSectionDraft('distribution', (p) => ({
                                        ...p,
                                        causalShifts: p.causalShifts.map((c, i) =>
                                          i === idx
                                            ? { ...c, development2035: val }
                                            : c,
                                        ),
                                      }))
                                    }
                                  />
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            );
          })}

          {/* Clean bottom sum verification footer inside the ledger */}
          <div className="flex flex-col gap-3 bg-white/[0.025] px-7 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-10">
            <span className="text-sm sm:text-[15px] font-medium text-[#9ea4b0]">
              <EditableText
                value={distribution.ledgerFooterLabel}
                onCommit={(val) =>
                  updateSectionDraft('distribution', (p) => ({
                    ...p,
                    ledgerFooterLabel: val,
                  }))
                }
              />
            </span>
            <div className="tabular-nums text-sm sm:text-base font-medium text-[#e2e8f0]">
              {sorted2035.map((m) => `${m.share2035} %`).join(' + ')} ={' '}
              <strong
                style={{
                  color:
                    Math.abs(totalShare2035 - 100) < 0.05
                      ? PASTEL_MINT
                      : PASTEL_AMBER,
                }}
              >
                {totalShare2035} %
              </strong>
            </div>
          </div>
        </motion.div>

        {/* Sources & Data Foundation Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          data-testid="distribution-sources"
          className="linear-fade-window mt-8 overflow-hidden rounded-3xl p-6 sm:p-8"
        >
          <div className="flex items-start gap-3.5 border-b border-white/[0.08] pb-4">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border"
              style={{
                borderColor: hexToRgba(PASTEL_MINT, 0.32),
                backgroundColor: hexToRgba(PASTEL_MINT, 0.1),
                color: PASTEL_MINT,
              }}
            >
              <BookOpen className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-lg sm:text-xl font-semibold text-[#f7f8f8]">
                Quellen &amp; Datengrundlage
              </h3>
              <p className="mt-1 text-sm text-[#9ea4b0]">
                Worauf sich die Prognose-Zahlen und Verschiebungen von 2026 nach 2035 stützen
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4 sm:p-5">
              <a
                href="https://www.destatis.de/DE/Themen/Gesellschaft-Bevoelkerung/Bevoelkerung/Vorausberechnung-Bevoelkerung/_inhalt.html"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#f7f8f8] hover:text-[#7BE0B8] transition-colors"
              >
                <span>Statistisches Bundesamt (Destatis)</span>
                <ExternalLink className="h-3.5 w-3.5 text-[#9ea4b0]" aria-hidden="true" />
              </a>
              <p className="mt-1.5 text-sm leading-relaxed text-[#b4bac4]">
                15. koordinierte Bevölkerungsvorausberechnung &amp; Mikrozensus: Grundlage für den starken Anstieg der Altersgruppe 65+ (ca. 27 % im Jahr 2035 durch die Babyboomer-Jahrgänge 1955–1969).
              </p>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4 sm:p-5">
              <a
                href="https://www.sinus-institut.de/sinus-milieus"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#f7f8f8] hover:text-[#7BE0B8] transition-colors"
              >
                <span>SINUS-Institut Deutschland (2024 / 2025)</span>
                <ExternalLink className="h-3.5 w-3.5 text-[#9ea4b0]" aria-hidden="true" />
              </a>
              <p className="mt-1.5 text-sm leading-relaxed text-[#b4bac4]">
                Basismodell der 10 klassischen Sinus-Milieus in Deutschland (je ca. 8–12 % Bevölkerungsanteil) sowie deren Grundachsen zu sozialer Lage und Werteorientierung.
              </p>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4 sm:p-5">
              <a
                href="https://www.iab.de"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#f7f8f8] hover:text-[#7BE0B8] transition-colors"
              >
                <span>IAB &amp; OECD · Arbeitsmarkt &amp; KI-Wandel</span>
                <ExternalLink className="h-3.5 w-3.5 text-[#9ea4b0]" aria-hidden="true" />
              </a>
              <p className="mt-1.5 text-sm leading-relaxed text-[#b4bac4]">
                Forschungen des Instituts für Arbeitsmarkt- und Berufsforschung (IAB) und der OECD zum Wandel von Routine- und Büroberufen durch KI sowie wachsender Nachfrage nach digitalen Fachkräften.
              </p>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4 sm:p-5">
              <a
                href="https://www.diw.de/de/diw_01.c.883398.de/themen_nachrichten/energie_und_klima.html"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#f7f8f8] hover:text-[#7BE0B8] transition-colors"
              >
                <span>DIW Berlin · Wohn-, Energie- &amp; Klimakosten</span>
                <ExternalLink className="h-3.5 w-3.5 text-[#9ea4b0]" aria-hidden="true" />
              </a>
              <p className="mt-1.5 text-sm leading-relaxed text-[#b4bac4]">
                Analysen des Deutschen Instituts für Wirtschaftsforschung zur ungleichen Belastung durch Mieten, Heizkosten und CO₂-Preise bei Haushalten ohne eigene Rücklagen oder Eigentum.
              </p>
            </div>
          </div>

          <p className="mt-4 border-t border-white/[0.07] pt-4 text-xs sm:text-sm leading-relaxed text-[#9ea4b0]">
            Hinweis zur Einordnung: Die Prozentwerte für 2035 (6 Gruppen, Summe 100 %) sind ein anschauliches Prognose- und Unterrichtsmodell auf Basis dieser Realdaten – keine offizielle amtliche Vorausberechnung des SINUS-Instituts.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
