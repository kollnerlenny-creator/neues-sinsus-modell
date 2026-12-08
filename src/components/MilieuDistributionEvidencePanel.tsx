import { ArrowRight, ExternalLink } from 'lucide-react';
import { useMemo } from 'react';
import { useSiteContent } from '../context/ContentContext';
import type { MilieuId } from '../data/milieus';
import { hexToRgba, toPastelHex } from '../utils/pastelColor';
import { EditableNumber, EditableText } from './EditableText';

export interface SourceLinkSpec {
  label: string;
  stat: string;
  url: string;
}

export const SHIFT_VERIFIED_SOURCES: Record<string, SourceLinkSpec[]> = {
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
      stat: '16,1 % armutsgefährdet (13,3 Mio. Menschen; 11,2 % durch Miete stark belastet)',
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

export const SUBGROUP_VERIFIED_SOURCES: Partial<Record<MilieuId, SourceLinkSpec[]>> = {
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

export const MILIEU_EQUATION_LABELS: Record<MilieuId, string> = {
  senioren: '9 % Traditionell + 8 % Nost.-Bürg. + 4 % Mitte + 3 % Postmat. = 24 %',
  avantgarde: '9 % Postmateriell + 5 % Neo-Öko + 2 % Expeditiv = 16 % (−3 % Rente)',
  prekariat: '9 % Prekär + 5 % Konsum-Hedon. + 2 % Absteiger Mitte = 16 %',
  digital_adaptiv: '7 % Performer + 5 % Expeditiv + 3 % Aufsteiger Mitte = 15 %',
  erodierte_mitte: '3 % Mitte + je 3 % aus 4 Nachbargruppen = 15 % (−9 % Abfluss)',
  konservativ: '11 % Konservativ-Gehoben + 3 % vermögende Performer = 14 %',
};

const DIRECT_SHIFT_INDEX_BY_MILIEU: Partial<Record<MilieuId, number>> = {
  senioren: 0,
  erodierte_mitte: 1,
  prekariat: 2,
};

const SUBGROUP_TAG_BY_MILIEU: Partial<Record<MilieuId, string>> = {
  avantgarde: 'Bildung & Abschlüsse · Destatis',
  digital_adaptiv: 'KI & Fachkräfte · IAB-Forum',
  konservativ: 'Vermögen & Eigentum · Bundesbank (2025)',
};

export function MilieuDistributionEvidencePanel({ milieuId }: { milieuId: MilieuId }) {
  const { content, updateSectionDraft, updateMilieu2035Field } = useSiteContent();
  const { distribution } = content;
  const milieus = content.milieus_2035.milieus;

  const milieu = useMemo(
    () => milieus.find((m) => m.id === milieuId),
    [milieus, milieuId],
  );

  const maxScale = useMemo(
    () => Math.max(1, ...milieus.flatMap((m) => [m.share2035, m.share2026])),
    [milieus],
  );

  if (!milieu) return null;

  const pastel = toPastelHex(milieu.colorHex);
  const diff = Math.round((milieu.share2035 - milieu.share2026) * 10) / 10;
  const diffLabel =
    diff > 0 ? `+${diff} Pkt.` : diff < 0 ? `${diff} Pkt.` : '±0 Pkt.';
  const fillPct2026 = Math.min(100, Math.max(8, (milieu.share2026 / maxScale) * 100));
  const fillPct2035 = Math.min(100, Math.max(8, (milieu.share2035 / maxScale) * 100));

  const directShiftIdx = DIRECT_SHIFT_INDEX_BY_MILIEU[milieu.id];
  const directShift =
    directShiftIdx !== undefined
      ? distribution.causalShifts[directShiftIdx]
      : undefined;

  const upperGroupShift = distribution.causalShifts[3];
  const subGroupIdx =
    directShiftIdx === undefined && upperGroupShift?.subGroups
      ? upperGroupShift.subGroups.findIndex((sg) => sg.milieuId === milieu.id)
      : -1;
  const subGroup =
    subGroupIdx >= 0 && upperGroupShift?.subGroups
      ? upperGroupShift.subGroups[subGroupIdx]
      : undefined;

  const sources: SourceLinkSpec[] = directShift
    ? SHIFT_VERIFIED_SOURCES[directShift.number] ?? []
    : SUBGROUP_VERIFIED_SOURCES[milieu.id] ?? [];

  const tagLabel = directShift
    ? directShift.tag
    : SUBGROUP_TAG_BY_MILIEU[milieu.id] ?? '';

  return (
    <div
      className="mt-5 border-t border-white/[0.08] pt-5 space-y-5"
      data-testid="milieu-evidence-panel"
    >
      {/* 1. Direct 2026 vs. 2035 Comparison Bar */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-center lg:gap-5">
        <div className="lg:col-span-5 space-y-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-[#9ea4b0]">
            <span>Anteil 2026 → 2035 im Vergleich</span>
            {tagLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#cbd5e1]">{tagLabel}</span>
              </>
            )}
          </div>
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 tabular-nums text-sm text-[#e2e8f0]">
            <span>
              Basis 2026:{' '}
              <EditableNumber
                value={milieu.share2026}
                min={0}
                max={100}
                step={0.5}
                suffix=" %"
                onCommit={(val) => updateMilieu2035Field(milieu.id, { share2026: val })}
              />
            </span>
            <span aria-hidden="true" className="text-white/30">
              →
            </span>
            <span className="font-semibold" style={{ color: pastel }}>
              2035:{' '}
              <EditableNumber
                value={milieu.share2035}
                min={0}
                max={100}
                step={0.5}
                suffix=" %"
                onCommit={(val) => updateMilieu2035Field(milieu.id, { share2035: val })}
              />
            </span>
            <span className="font-medium" style={{ color: pastel }}>
              ({diffLabel})
            </span>
          </div>
          <p className="tabular-nums text-xs text-[#9ea4b0]">
            {MILIEU_EQUATION_LABELS[milieu.id]}
          </p>
        </div>

        <div className="lg:col-span-7 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#9ea4b0]">
            <div className="inline-flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-3 w-[3px] rounded-full bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.6)]"
                  aria-hidden="true"
                />
                <span>Startwert 2026 ({milieu.share2026} %)</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2.5 w-3.5 rounded-sm"
                  style={{ backgroundColor: pastel }}
                  aria-hidden="true"
                />
                <span>2035 ({milieu.share2035} %)</span>
              </span>
            </div>
            <span className="tabular-nums text-[#8a8f98]">Skala bis {maxScale} %</span>
          </div>

          <div
            className="relative h-8 sm:h-9 w-full overflow-visible rounded-xl border"
            style={{
              borderColor: hexToRgba(pastel, 0.28),
              backgroundColor: hexToRgba(pastel, 0.09),
            }}
          >
            {milieu.share2026 > milieu.share2035 && (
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
                {milieu.share2035} %
              </span>
            </div>

            <div
              title={`Basis 2026: ${milieu.share2026} %`}
              aria-label={`Markierung 2026: ${milieu.share2026} %`}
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
      </div>

      {/* 2. Explanation of Why This Percentage Happens */}
      <div className="border-t border-white/[0.06] pt-4 space-y-4">
        {directShift && directShiftIdx !== undefined ? (
          <>
            <h5 className="font-display text-base sm:text-lg font-semibold text-[#f7f8f8]">
              <EditableText
                value={directShift.question}
                multiline
                onCommit={(val) =>
                  updateSectionDraft('distribution', (p) => ({
                    ...p,
                    causalShifts: p.causalShifts.map((c, i) =>
                      i === directShiftIdx ? { ...c, question: val } : c,
                    ),
                  }))
                }
              />
            </h5>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
              <div className="md:col-span-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#e2e8f0]">
                  <ArrowRight className="h-4 w-4 text-[#8a8f98]" aria-hidden="true" />
                  <span>Startwert 2026</span>
                </div>
                <p className="mt-1.5 text-[15px] leading-relaxed text-[#b4bac4]">
                  <EditableText
                    value={directShift.baseline2026 ?? ''}
                    multiline
                    onCommit={(val) =>
                      updateSectionDraft('distribution', (p) => ({
                        ...p,
                        causalShifts: p.causalShifts.map((c, i) =>
                          i === directShiftIdx ? { ...c, baseline2026: val } : c,
                        ),
                      }))
                    }
                  />
                </p>
              </div>

              <div className="md:col-span-7 md:border-l md:border-white/[0.07] md:pl-5">
                <div className="text-sm font-semibold" style={{ color: pastel }}>
                  <EditableText
                    value={directShift.developmentLabel ?? ''}
                    onCommit={(val) =>
                      updateSectionDraft('distribution', (p) => ({
                        ...p,
                        causalShifts: p.causalShifts.map((c, i) =>
                          i === directShiftIdx ? { ...c, developmentLabel: val } : c,
                        ),
                      }))
                    }
                  />
                </div>
                <p className="mt-1.5 text-[15px] leading-relaxed text-[#d1d5db]">
                  <EditableText
                    value={directShift.development2035 ?? ''}
                    multiline
                    onCommit={(val) =>
                      updateSectionDraft('distribution', (p) => ({
                        ...p,
                        causalShifts: p.causalShifts.map((c, i) =>
                          i === directShiftIdx ? { ...c, development2035: val } : c,
                        ),
                      }))
                    }
                  />
                </p>
              </div>
            </div>
          </>
        ) : subGroup && subGroupIdx >= 0 ? (
          <>
            <h5
              className="font-display text-base sm:text-lg font-semibold"
              style={{ color: pastel }}
            >
              {milieu.id === 'digital_adaptiv'
                ? `Warum wächst diese Gruppe auf ${milieu.share2035} %?`
                : milieu.id === 'avantgarde'
                  ? `Warum bleibt diese Gruppe trotz Rentenabgang bei ${milieu.share2035} %?`
                  : `Warum bleibt diese Gruppe stabil bei ${milieu.share2035} %?`}
            </h5>
            <p className="text-[15px] leading-relaxed text-[#d1d5db]">
              <EditableText
                value={subGroup.text}
                multiline
                onCommit={(val) =>
                  updateSectionDraft('distribution', (p) => ({
                    ...p,
                    causalShifts: p.causalShifts.map((c, i) =>
                      i === 3 && c.subGroups
                        ? {
                            ...c,
                            subGroups: c.subGroups.map((sub, sI) =>
                              sI === subGroupIdx ? { ...sub, text: val } : sub,
                            ),
                          }
                        : c,
                    ),
                  }))
                }
              />
            </p>
          </>
        ) : null}

        {/* 3. Verified Scientific Source Links */}
        {sources.length > 0 && (
          <div className="border-t border-white/[0.06] pt-3.5 space-y-2">
            <div className="text-xs font-medium tracking-wide text-[#9ea4b0]">
              Studien &amp; Zahlen zum Nachlesen
            </div>
            {sources.map((src) => (
              <div
                key={src.url}
                className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3 text-xs sm:text-sm"
              >
                <span className="tabular-nums text-[#cbd5e1]">{src.stat}</span>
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
    </div>
  );
}
