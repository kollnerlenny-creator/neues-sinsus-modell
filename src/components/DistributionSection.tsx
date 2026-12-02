import {
  ArrowRight,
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
import type { MilieuId } from '../data/milieus';
import { getMilieuIcon } from '../utils/milieuIcons';
import { PASTEL_AMBER, PASTEL_MINT, hexToRgba, toPastelHex } from '../utils/pastelColor';
import { EditableNumber, EditableText } from './EditableText';

const SHIFT_ICONS = [Users, Cpu, Flame, Layers];

interface SourceLinkSpec {
  label: string;
  stat: string;
  url: string;
}

const SHIFT_VERIFIED_SOURCES: Record<string, SourceLinkSpec[]> = {
  '01': [
    {
      label: 'Destatis (Dez. 2025): 16. Bevölkerungsvorausberechnung',
      stat: '2035 ist ca. jede 4. Person (~25 %) 67+ Jahre alt (mind. 20,0 Mio.)',
      url: 'https://www.destatis.de/DE/Presse/Pressemitteilungen/2025/12/PD25_446_12.html',
    },
    {
      label: 'Destatis: 15. koordinierte Bevölkerungsvorausberechnung',
      stat: '+4 Mio. ältere Menschen ab 67 Jahren bis Mitte der 2030er',
      url: 'https://www.destatis.de/DE/Presse/Pressemitteilungen/2022/12/PD22_511_124.html',
    },
    {
      label: 'SINUS-Institut: Basismodell der 10 Milieus (100 %)',
      stat: 'Liefert die aktuellen Startwerte von je 8 % bis 12 % für 2026',
      url: 'https://www.sinus-institut.de/sinus-milieus/sinus-milieus-deutschland',
    },
  ],
  '02': [
    {
      label: 'IAB-Kurzbericht 5/2024 (PDF): Technologischer Wandel',
      stat: '38 % der Beschäftigten arbeiten in Jobs mit >70 % Automatisierbarkeit',
      url: 'https://doku.iab.de/kurzber/2024/kb2024-05.pdf',
    },
    {
      label: 'IAB Presseinfo: Digitalisierung & Büroberufe',
      stat: 'Stärkster Anstieg der KI-Ersetzbarkeit in Büro-, Daten- & Wissensjobs',
      url: 'https://iab.de/presseinfo/digitalisierung-bringt-grosse-umwaelzungen-am-arbeitsmarkt/',
    },
  ],
  '03': [
    {
      label: 'Destatis EU-SILC (Feb. 2026): Armutsgefährdungsquote',
      stat: '16,1 % armutsgefährdet (13,3 Mio. Menschen; Wohnkostenüberlast 11,2 %)',
      url: 'https://www.destatis.de/DE/Presse/Pressemitteilungen/2026/02/PD26_039_63.html',
    },
    {
      label: 'DIW Wochenbericht 41/2024: Mietbelastung in Deutschland',
      stat: 'Unterste 20 % der Mieter zahlen Ø 36 % ihres Einkommens fürs Wohnen',
      url: 'https://www.diw.de/de/diw_01.c.916094.de/publikationen/wochenberichte/2024_41_1/mietbelastung_in_deutschland__in_den_letzten_jahren_nicht_gestiegen__aber_ungleich_verteilt.html',
    },
    {
      label: 'Hans-Böckler-Stiftung: Miete & Existenzminimum',
      stat: '12,9 % (~1,1 Mio. Großstadt-Haushalte) nach Warmmiete unter Existenzminimum',
      url: 'https://www.boeckler.de/de/pressemitteilungen-2675-13-prozent-haushalte-stadten-miete-existenzminimum-34612.htm',
    },
    {
      label: 'DIW Wochenbericht 6/2025: CO₂-Preise & Klimageld',
      stat: 'Ohne Klimageld treffen steigende CO₂-Preise Mieterhaushalte besonders hart',
      url: 'https://www.diw.de/de/diw_01.c.935747.de/publikationen/wochenberichte/2025_06_1/mehr_klarheit_schaffen__klimageld_als_sozialer_ausgleich_bei_hoeheren_co___-preisen.html',
    },
  ],
};

const SUBGROUP_VERIFIED_SOURCES: Partial<Record<MilieuId, SourceLinkSpec[]>> = {
  avantgarde: [
    {
      label: 'Destatis Bildungsindikatoren: Höherqualifizierte (30–34 J.)',
      stat: '56,6 % (2024) bis 60,0 % (2025) · 527.600 Hochschulabschlüsse',
      url: 'https://www.destatis.de/DE/Themen/Gesellschaft-Umwelt/Bildung-Forschung-Kultur/Bildungsindikatoren/akademisch-qualifizierte-tabelle.html',
    },
  ],
  digital_adaptiv: [
    {
      label: 'IAB-Forum: KI-Chancen & Fachkräfte',
      stat: 'Hohe Nachfrage nach KI-Kompetenz zieht 3 % aus der Mitte nach oben',
      url: 'https://iab-forum.de/es-geht-nicht-darum-was-ki-uns-wegnehmen-koennte-sondern-welche-chancen-entstehen/',
    },
  ],
  konservativ: [
    {
      label: 'Deutsche Bundesbank: PHF-Vermögensstudie (April 2025)',
      stat: 'Median-Nettovermögen 103.200 € · Top 10 % besitzen >54 % des Vermögens',
      url: 'https://www.bundesbank.de/de/bundesbank/forschung/studie-zur-wirtschaftlichen-lage-privater-haushalte-phf/ergebnisse-604886',
    },
  ],
};

const MILIEU_EQUATION_LABELS: Record<MilieuId, string> = {
  senioren: '9 % Traditionell + 8 % Nost.-Bürg. + 4 % Mitte + 3 % Postmat. = 24 %',
  avantgarde: '9 % Postmateriell + 5 % Neo-Öko + 2 % Expeditiv = 16 % (−3 % Rente)',
  prekariat: '9 % Prekär + 5 % Konsum-Hedon. + 2 % Absteiger Mitte = 16 %',
  digital_adaptiv: '7 % Performer + 5 % Expeditiv + 3 % Aufsteiger Mitte = 15 %',
  erodierte_mitte: '3 % Mitte + je 3 % aus 4 Nachbarmilieus = 15 % (−9 % Abfluss)',
  konservativ: '11 % Konservativ-Gehoben + 3 % vermögende Performer = 14 %',
};

export function DistributionSection() {
  const { content, updateSectionDraft, updateMilieu2035Field } = useSiteContent();
  const { distribution } = content;
  const milieus = content.milieus_2035.milieus;
  const [expandedShifts, setExpandedShifts] = useState<Record<string, boolean>>({
    '01': true,
    '02': true,
    '03': true,
    '04': true,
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
      className="section-anchor border-t border-white/[0.07] py-12 sm:py-16"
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

        {/* Unified Proportional Pastel Distribution Comparison */}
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
                    'Gemeinsame Skala bis zum Höchstwert – weißer Strich zeigt die rechnerische 2026-Basis'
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
                  <span>Basis 2026</span>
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
                      <span className="tabular-nums text-[11px] sm:text-xs font-semibold text-[#07090c] truncate">
                        <span className="hidden sm:inline">
                          {m.shortName.split(' ')[0]} ·{' '}
                        </span>
                        {m.share2035} %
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
                diff > 0 ? `+${diff} Pkt.` : diff < 0 ? `${diff} Pkt.` : '±0 Pkt.';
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
                  className="grid grid-cols-1 gap-3 border-b border-white/[0.05] pb-4 last:border-b-0 last:pb-0 sm:grid-cols-12 sm:items-center sm:gap-5"
                >
                  {/* Milieu Label + 2026 Baseline + Direct Equation */}
                  <div className="sm:col-span-5 lg:col-span-5 flex items-start gap-3.5 min-w-0">
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border mt-0.5"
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
                        Basis 2026:{' '}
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
                      <p className="mt-1 tabular-nums text-xs text-[#9ea4b0]">
                        {MILIEU_EQUATION_LABELS[m.id]}
                      </p>
                    </div>
                  </div>

                  {/* Single Fat 2035 Pastel Bar with Direct 2026 Marker Line */}
                  <div className="sm:col-span-5 lg:col-span-5">
                    <div
                      className="relative h-8 sm:h-9 w-full overflow-visible rounded-xl border"
                      style={{
                        borderColor: hexToRgba(pastel, 0.24),
                        backgroundColor: hexToRgba(pastel, 0.09),
                      }}
                    >
                      {m.share2026 > m.share2035 && (
                        <div
                          aria-hidden="true"
                          style={{ width: `${fillPct2026}%` }}
                          className="absolute inset-y-0 left-0 rounded-xl bg-white/[0.11] transition-[width] duration-500 ease-out"
                        />
                      )}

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

                      <div
                        title={`Basis 2026: ${m.share2026} %`}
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

        {/* Clean Architectural Causal Ledger with Direct Empirical Evidence Links */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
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
            const directSources = SHIFT_VERIFIED_SOURCES[item.number] ?? [];

            return (
              <motion.div
                key={`shift-${idx}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{
                  duration: 0.5,
                  delay: idx * 0.04,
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
                      <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-[#9ea4b0]">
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

                {/* Right clean sociological & mathematical derivation + verified primary source links */}
                <div className="lg:col-span-7 flex flex-col justify-center">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-medium text-[#9ea4b0]">
                      {item.subGroups
                        ? 'Warum diese 3 Gruppen so groß sind (mit Quellen)'
                        : 'Startwert 2026 & so entsteht 2035 (mit Quellen)'}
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
                                const sgSources = SUBGROUP_VERIFIED_SOURCES[sg.milieuId] ?? [];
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

                                    {sgSources.length > 0 && (
                                      <div className="mt-3 border-t border-white/[0.08] pt-3 space-y-1.5">
                                        {sgSources.map((src) => (
                                          <div
                                            key={src.url}
                                            className="flex flex-wrap items-baseline justify-between gap-2 text-xs sm:text-sm"
                                          >
                                            <span className="tabular-nums text-[#9ea4b0]">
                                              {src.stat}
                                            </span>
                                            <a
                                              href={src.url}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              className="inline-flex items-center gap-1 font-medium text-[#f7f8f8] underline decoration-white/25 underline-offset-4 hover:text-[#7BE0B8] hover:decoration-[#7BE0B8] transition-colors"
                                            >
                                              <span>{src.label}</span>
                                              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                            </a>
                                          </div>
                                        ))}
                                      </div>
                                    )}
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
                                  <span>Startwert 2026</span>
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

                              {directSources.length > 0 && (
                                <div className="border-t border-white/[0.08] pt-3.5 space-y-2">
                                  <div className="text-xs font-medium tracking-wide text-[#9ea4b0]">
                                    Studien &amp; Zahlen zum Nachlesen
                                  </div>
                                  {directSources.map((src) => (
                                    <div
                                      key={src.url}
                                      className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3 text-xs sm:text-sm"
                                    >
                                      <span className="tabular-nums text-[#cbd5e1]">
                                        {src.stat}
                                      </span>
                                      <a
                                        href={src.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex shrink-0 items-center gap-1 font-medium text-[#f7f8f8] underline decoration-white/25 underline-offset-4 hover:text-[#7BE0B8] hover:decoration-[#7BE0B8] transition-colors"
                                      >
                                        <span>{src.label}</span>
                                        <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                      </a>
                                    </div>
                                  ))}
                                </div>
                              )}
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
      </div>
    </section>
  );
}
