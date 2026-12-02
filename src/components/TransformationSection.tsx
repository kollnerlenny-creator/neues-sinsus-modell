import {
  ArrowDownRight,
  Box,
  Compass,
  GitCompareArrows,
  GitFork,
  Hash,
  Layers,
  MoveVertical,
  Scale,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { useSiteContent } from '../context/ContentContext';
import { PASTEL_MINT, hexToRgba } from '../utils/pastelColor';
import { EditableText } from './EditableText';

type MatrixFocus = 'both' | '2026' | '2035';

const ARGUMENT_ICONS = [Layers, MoveVertical, GitCompareArrows];
const DIMENSION_ICONS = [Box, Hash, GitFork, Compass, Scale];

export function TransformationSection() {
  const { content, updateSectionDraft } = useSiteContent();
  const { transformation } = content;
  const [focus, setFocus] = useState<MatrixFocus>('both');

  return (
    <section
      id="transformation"
      className="section-anchor border-t border-white/[0.07] py-18 sm:py-24"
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
          className="linear-fade-window mt-10 grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.08] overflow-hidden rounded-3xl"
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
                className="p-7 sm:p-8 flex flex-col justify-between transition-colors hover:bg-white/[0.015]"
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

        {/* Interactive Comparison Matrix (2026 vs. 2035) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="linear-fade-window mt-8 overflow-hidden rounded-3xl"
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

            <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
              <a
                href="#verteilung"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#cbd5e1] hover:text-white transition-colors whitespace-nowrap"
              >
                <span>Zu den Prozentwerten</span>
                <ArrowDownRight className="h-4 w-4 text-[#9ea4b0]" aria-hidden="true" />
              </a>

              <div
                role="group"
                aria-label="Vergleichsspalte hervorheben"
                className="inline-flex items-center gap-1 rounded-full border border-white/[0.1] bg-[#08090a] p-1"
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
      </div>
    </section>
  );
}
