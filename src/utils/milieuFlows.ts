import type { ClassicMilieu2026Spec, MilieuId, MilieuSpec } from '../data/milieus';

export type ClassicMilieu2026Id =
  | 'c2026_konservativ_gehoben'
  | 'c2026_performer'
  | 'c2026_expeditiv'
  | 'c2026_postmateriell'
  | 'c2026_neo_oekologisch'
  | 'c2026_adaptiv_pragmatisch'
  | 'c2026_nostalgisch_buergerlich'
  | 'c2026_traditionell'
  | 'c2026_konsum_hedonistisch'
  | 'c2026_prekaer';

/** Top-to-bottom vertical order minimizing ribbon crossings across 2026 → 2035 */
export const ORDERED_2026_IDS: readonly ClassicMilieu2026Id[] = [
  'c2026_konservativ_gehoben',
  'c2026_performer',
  'c2026_expeditiv',
  'c2026_postmateriell',
  'c2026_neo_oekologisch',
  'c2026_adaptiv_pragmatisch',
  'c2026_nostalgisch_buergerlich',
  'c2026_traditionell',
  'c2026_konsum_hedonistisch',
  'c2026_prekaer',
] as const;

/** Top-to-bottom vertical order of 2035 structural blocks aligned to 2026 inflow strata */
export const ORDERED_2035_IDS: readonly MilieuId[] = [
  'konservativ',
  'digital_adaptiv',
  'avantgarde',
  'erodierte_mitte',
  'senioren',
  'prekariat',
] as const;

/** Overall "Warum passiert das?" causal explanation when viewing a 2026 milieu splitting into 2035 */
export const MILIEU_2026_SPLIT_SUMMARY: Record<ClassicMilieu2026Id, string> = {
  c2026_konservativ_gehoben:
    'Erspartes und eigene Häuser wirken wie ein Schutzschild – die ganze Gruppe bleibt zusammen.',
  c2026_performer:
    'Wer KI aktiv im Job nutzt, wechselt ins Digital-Adaptive Milieu; wer Besitz sichern will, geht zu den Bewahrern.',
  c2026_expeditiv:
    'Tech-Profis steigen auf, während klassische Text- oder Medienjobs durch KI unter Druck geraten.',
  c2026_postmateriell:
    'Drei Viertel wechseln in die Tech-Öko Avantgarde; ältere Jahrgänge gehen bis 2035 in die Senioren-Mehrheit.',
  c2026_neo_oekologisch:
    'Fachleute in grüner Technik steigen auf; ohne eigenes Polster bremsen teure Mieten in die Mitte ab.',
  c2026_adaptiv_pragmatisch:
    'Die Mitte teilt sich in vier Richtungen: Aufstieg durch KI, Druck im Büro, Babyboomer-Rente oder Abstieg durch hohe Kosten.',
  c2026_nostalgisch_buergerlich:
    'Ältere gehen geschlossen in Rente, Jüngere landen zwischen Preisdruck und Wandel in der Erodierten Mitte.',
  c2026_traditionell:
    'Dieses ältere, sicherheitsliebende Milieu wechselt geschlossen in die Senioren-Mehrheit von 2035.',
  c2026_konsum_hedonistisch:
    'Ohne Erspartes drücken Miete, Heizung und CO₂-Preise die Mehrheit bis 2035 ins Prekariat.',
  c2026_prekaer:
    'Ohne Rücklagen und sanierte Wohnung bleibt diese Gruppe auch 2035 ganz unten.',
};

/** Overall "Wie entsteht diese Gruppe?" explanation when viewing a 2035 milieu merging from 2026 */
export const MILIEU_2035_MERGE_SUMMARY: Record<MilieuId, string> = {
  konservativ:
    'Wohlhabende Konservative und vermögende Performer schließen sich zusammen, um ihren Besitz zu schützen.',
  digital_adaptiv:
    'Aufsteiger aus drei Gruppen, die durch KI-Wissen und gefragte Technik-Jobs weiterkommen.',
  avantgarde:
    'Postmaterielle, Neo-Ökologische und Expeditive wachsen hier durch hohe Bildung, grüne Technik und sanierte Wohnungen ganz oben zusammen.',
  erodierte_mitte:
    'Aus fünf Gruppen geraten hier Menschen durch wegfallende Bürojobs und teure Mieten unter Druck.',
  senioren:
    'Durch die Babyboomer-Rente wächst diese Gruppe aus vier Milieus auf 24 % an.',
  prekariat:
    'Niedrige Löhne und hohe Heiz- und Mietkosten ziehen Absteiger in die untere Schicht.',
};

export interface RawMilieuTransition {
  sourceId: ClassicMilieu2026Id;
  targetId: MilieuId;
  /** Percentage points of total population (defaults sum to 100 % both sides) */
  points: number;
  kind: 'continuity' | 'merge' | 'split_up' | 'split_down' | 'demographic';
  /** Clear causal sentence explaining why this part of the 2026 milieu moves here (10 -> 6) */
  splitReason: string;
  /** Clear causal sentence explaining what this 2026 group contributes to the 2035 block (6 <- 10) */
  mergeReason: string;
}

export const CANONICAL_MILIEU_TRANSITIONS: readonly RawMilieuTransition[] = [
  // 1. Konservativ-Gehoben (11 %)
  {
    sourceId: 'c2026_konservativ_gehoben',
    targetId: 'konservativ',
    points: 11,
    kind: 'continuity',
    splitReason:
      'Eigene Häuser und Vermögen sichern den gewohnten Wohlstand komplett ab.',
    mergeReason:
      'Kern (11 %): wohlhabende Familien mit Fokus auf Ordnung und Eigentum.',
  },
  // 2. Performer (10 %) -> spaltet sich auf
  {
    sourceId: 'c2026_performer',
    targetId: 'konservativ',
    points: 3,
    kind: 'split_up',
    splitReason:
      'Der reichere Teil will vor allem sichern, was er schon hat.',
    mergeReason:
      'Bringt Firmenanteile und größere Geldpolster mit.',
  },
  {
    sourceId: 'c2026_performer',
    targetId: 'digital_adaptiv',
    points: 7,
    kind: 'merge',
    splitReason:
      'Die Mehrheit nutzt KI und Tech aktiv für Job und Karriere.',
    mergeReason:
      'Größter Anteil (7 %): leistungsorientierte Profis mit KI-Fokus.',
  },
  // 3. Expeditiv (10 %) -> spaltet sich in 3 Richtungen
  {
    sourceId: 'c2026_expeditiv',
    targetId: 'digital_adaptiv',
    points: 5,
    kind: 'merge',
    splitReason:
      'Die Hälfte macht aus Kreativität gut bezahlte Tech- und Software-Jobs.',
    mergeReason:
      'Bringt Tempo, frische Ideen und schnelles digitales Lernen mit.',
  },
  {
    sourceId: 'c2026_expeditiv',
    targetId: 'avantgarde',
    points: 2,
    kind: 'merge',
    splitReason:
      'Gründerinnen mit Fokus auf Klimatechnik steigen ganz nach oben auf.',
    mergeReason:
      'Liefert Gründergeist und internationale Tech-Kontakte.',
  },
  {
    sourceId: 'c2026_expeditiv',
    targetId: 'erodierte_mitte',
    points: 3,
    kind: 'split_down',
    splitReason:
      'Klassische Text-, Design- und Medienjobs verlieren durch KI viele Aufträge.',
    mergeReason:
      'Projekt- und Medienleute unter KI- und Mietdruck.',
  },
  // 4. Postmateriell (12 %)
  {
    sourceId: 'c2026_postmateriell',
    targetId: 'avantgarde',
    points: 9,
    kind: 'merge',
    splitReason:
      'Gute Abschlüsse und sanierte Wohnungen halten drei Viertel ganz oben.',
    mergeReason:
      'Rückgrat (9 %): Bildung, Umweltschutz und hohe Gehälter.',
  },
  {
    sourceId: 'c2026_postmateriell',
    targetId: 'senioren',
    points: 3,
    kind: 'demographic',
    splitReason:
      'Ältere Babyboomer gehen in Rente und achten stärker auf Sicherheit.',
    mergeReason:
      'Ältere Akademiker, denen Verlässlichkeit im Ruhestand wichtig ist.',
  },
  // 5. Neo-Ökologisch (8 %)
  {
    sourceId: 'c2026_neo_oekologisch',
    targetId: 'avantgarde',
    points: 5,
    kind: 'merge',
    splitReason:
      'Profis der Energiewende verdienen direkt am Klimaschutz-Umbau mit.',
    mergeReason:
      'Bringt Klimaschutz-Praxis und grüne Technik mit.',
  },
  {
    sourceId: 'c2026_neo_oekologisch',
    targetId: 'erodierte_mitte',
    points: 3,
    kind: 'split_down',
    splitReason:
      'Ohne eigene Wohnung bremsen teure Mieten und Preise stark aus.',
    mergeReason:
      'Umweltbewusste Mieter unter steigendem Kostendruck.',
  },
  // 6. Adaptiv-Pragmatische Mitte (12 %) -> stärkste 4-fach-Aufspaltung
  {
    sourceId: 'c2026_adaptiv_pragmatisch',
    targetId: 'digital_adaptiv',
    points: 3,
    kind: 'split_up',
    splitReason:
      'Ein Viertel lernt im Bereich KI oder Klimatechnik dazu und steigt auf.',
    mergeReason:
      'Praxisnahe Fachkräfte mit Aufstieg durch Weiterbildung.',
  },
  {
    sourceId: 'c2026_adaptiv_pragmatisch',
    targetId: 'erodierte_mitte',
    points: 3,
    kind: 'split_down',
    splitReason:
      'Software ersetzt einfache Bürojobs, während Mieten und Preise weiter steigen.',
    mergeReason:
      'Büroangestellte zwischen KI-Wandel und teuren Mieten.',
  },
  {
    sourceId: 'c2026_adaptiv_pragmatisch',
    targetId: 'senioren',
    points: 4,
    kind: 'demographic',
    splitReason:
      'Ein Drittel (Babyboomer 1955–1969) geht bis 2035 in Rente.',
    mergeReason:
      'Fachkräfte im Ruhestand aus den Babyboomer-Jahren.',
  },
  {
    sourceId: 'c2026_adaptiv_pragmatisch',
    targetId: 'prekariat',
    points: 2,
    kind: 'split_down',
    splitReason:
      'Ohne Erspartes rutschen einige bei Jobwegfall und hohen Mieten ab.',
    mergeReason:
      'Absteiger aus der Mitte nach Jobverlust und hohen Fixkosten.',
  },
  // 7. Nostalgisch-Bürgerlich (11 %)
  {
    sourceId: 'c2026_nostalgisch_buergerlich',
    targetId: 'erodierte_mitte',
    points: 3,
    kind: 'split_down',
    splitReason:
      'Jüngere spüren, dass eigenes Haus und sicherer Job schwerer erreichbar sind.',
    mergeReason:
      'Bodenständige Arbeitnehmer, verunsichert durch steigende Preise.',
  },
  {
    sourceId: 'c2026_nostalgisch_buergerlich',
    targetId: 'senioren',
    points: 8,
    kind: 'demographic',
    splitReason:
      'Fast drei Viertel gehen in Rente und wünschen sich sichere Verhältnisse.',
    mergeReason:
      'Größter Zuwachs (8 %): sicherheitsliebende neue Rentner.',
  },
  // 8. Traditionell (9 %)
  {
    sourceId: 'c2026_traditionell',
    targetId: 'senioren',
    points: 9,
    kind: 'continuity',
    splitReason:
      'Geht geschlossen in die Senioren-Mehrheit von 2035 über.',
    mergeReason:
      'Basis (9 %): sparsame Senioren mit festen Renten.',
  },
  // 9. Konsum-Hedonistisch (8 %)
  {
    sourceId: 'c2026_konsum_hedonistisch',
    targetId: 'erodierte_mitte',
    points: 3,
    kind: 'split_down',
    splitReason:
      'Feste Servicejobs schützen vorm Abrutschen, doch das Geld wird knapper.',
    mergeReason:
      'Unteres Mittelfeld, dem am Monatsende weniger bleibt.',
  },
  {
    sourceId: 'c2026_konsum_hedonistisch',
    targetId: 'prekariat',
    points: 5,
    kind: 'split_down',
    splitReason:
      'Ohne Erspartes treffen Heiz-, CO₂- und Mietkosten die Mehrheit voll.',
    mergeReason:
      'Vom Konsum-Milieu ohne Polster durch Wohn- und Energiekosten abgerutscht.',
  },
  // 10. Prekär (9 %)
  {
    sourceId: 'c2026_prekaer',
    targetId: 'prekariat',
    points: 9,
    kind: 'continuity',
    splitReason:
      'Ohne Weiterbildung oder Geldpolster bleibt die Lage ganz unten unverändert.',
    mergeReason:
      'Kern (9 %): niedrige Löhne und sehr hohe Miet- und Heizkosten.',
  },
] as const;

export interface FlowNode2026 {
  id: ClassicMilieu2026Id;
  name: string;
  shortName: string;
  share2026: number;
  colorHex: string;
  socialLayer: string;
  evolvesInto: string;
  splitSummary: string;
  y0: number;
  y1: number;
  height: number;
  isSplit: boolean;
  outgoingCount: number;
}

export interface FlowNode2035 {
  id: MilieuId;
  name: string;
  shortName: string;
  share2035: number;
  computedFlowShare: number;
  colorHex: string;
  socialLayerLabel: string;
  originFrom2026: string;
  mergeSummary: string;
  y0: number;
  y1: number;
  height: number;
  incomingCount: number;
}

export interface ComputedFlowLink {
  id: string;
  sourceId: ClassicMilieu2026Id;
  targetId: MilieuId;
  points: number;
  pctOfSource: number;
  pctOfTarget: number;
  kind: RawMilieuTransition['kind'];
  splitReason: string;
  mergeReason: string;
  sourceY0: number;
  sourceY1: number;
  targetY0: number;
  targetY1: number;
  sourceColorHex: string;
  targetColorHex: string;
}

export interface SankeyDiagramLayout {
  nodes2026: FlowNode2026[];
  nodes2035: FlowNode2035[];
  links: ComputedFlowLink[];
  totalPoints: number;
}

export interface FlowTransitionTextOverride {
  splitReason: string;
  mergeReason: string;
}

export function computeSankeyLayout(
  classicMilieus: ClassicMilieu2026Spec[],
  milieus2035: MilieuSpec[],
  options?: {
    topY?: number;
    bottomY?: number;
    leftGap?: number;
    rightGap?: number;
    transitionOverrides?: Record<string, FlowTransitionTextOverride>;
  },
): SankeyDiagramLayout {
  const topY = options?.topY ?? 36;
  const bottomY = options?.bottomY ?? 616;
  const leftGap = options?.leftGap ?? 9;
  const rightGap = options?.rightGap ?? 14;
  const transitionOverrides = options?.transitionOverrides ?? {};

  const map2026 = new Map(classicMilieus.map((m) => [m.id, m]));
  const map2035 = new Map(milieus2035.map((m) => [m.id, m]));

  // Build weighted transitions scaled proportionally if admin edited 2026 shares
  const scaledLinksRaw = ORDERED_2026_IDS.flatMap((srcId) => {
    const spec2026 = map2026.get(srcId);
    const outgoingRaw = CANONICAL_MILIEU_TRANSITIONS.filter(
      (t) => t.sourceId === srcId,
    );
    const canonicalRowSum = outgoingRaw.reduce((s, t) => s + t.points, 0);
    const targetRowSum = spec2026?.share2026 ?? canonicalRowSum;
    const scale = canonicalRowSum > 0 ? targetRowSum / canonicalRowSum : 1;

    return outgoingRaw.map((t) => ({
      ...t,
      points: Math.round(t.points * scale * 10) / 10,
    }));
  });

  const totalPoints = Math.max(
    1,
    scaledLinksRaw.reduce((s, l) => s + l.points, 0),
  );

  // Left/top node geometry
  const leftAvailHeight = bottomY - topY - leftGap * (ORDERED_2026_IDS.length - 1);
  let curLeftY = topY;
  const nodes2026: FlowNode2026[] = ORDERED_2026_IDS.map((id) => {
    const spec = map2026.get(id);
    const rowLinks = scaledLinksRaw.filter((l) => l.sourceId === id);
    const rowPoints = rowLinks.reduce((s, l) => s + l.points, 0);
    const h = Math.max(8, (rowPoints / totalPoints) * leftAvailHeight);
    const node: FlowNode2026 = {
      id,
      name: spec?.name ?? id,
      shortName: spec?.shortName ?? id,
      share2026: Math.round(rowPoints * 10) / 10,
      colorHex: spec?.colorHex ?? '#94a3b8',
      socialLayer: spec?.socialLayer ?? '',
      evolvesInto: spec?.evolvesInto ?? '',
      splitSummary: spec?.splitSummary ?? MILIEU_2026_SPLIT_SUMMARY[id],
      y0: curLeftY,
      y1: curLeftY + h,
      height: h,
      isSplit: rowLinks.length > 1,
      outgoingCount: rowLinks.length,
    };
    curLeftY += h + leftGap;
    return node;
  });

  // Right/bottom node geometry
  const rightAvailHeight = bottomY - topY - rightGap * (ORDERED_2035_IDS.length - 1);
  let curRightY = topY;
  const nodes2035: FlowNode2035[] = ORDERED_2035_IDS.map((id) => {
    const spec = map2035.get(id);
    const colLinks = scaledLinksRaw.filter((l) => l.targetId === id);
    const colPoints = colLinks.reduce((s, l) => s + l.points, 0);
    const h = Math.max(12, (colPoints / totalPoints) * rightAvailHeight);
    const node: FlowNode2035 = {
      id,
      name: spec?.name ?? id,
      shortName: spec?.shortName ?? id,
      share2035: spec?.share2035 ?? Math.round(colPoints * 10) / 10,
      computedFlowShare: Math.round(colPoints * 10) / 10,
      colorHex: spec?.colorHex ?? '#94a3b8',
      socialLayerLabel: spec?.socialLayerLabel ?? '',
      originFrom2026: spec?.originFrom2026 ?? '',
      mergeSummary: spec?.mergeSummary ?? MILIEU_2035_MERGE_SUMMARY[id],
      y0: curRightY,
      y1: curRightY + h,
      height: h,
      incomingCount: colLinks.length,
    };
    curRightY += h + rightGap;
    return node;
  });

  const node2026Map = new Map(nodes2026.map((n) => [n.id, n]));
  const node2035Map = new Map(nodes2035.map((n) => [n.id, n]));
  const sourceCursor = new Map(nodes2026.map((n) => [n.id, n.y0]));
  const targetCursor = new Map(nodes2035.map((n) => [n.id, n.y0]));

  const targetOrderIdx = new Map(ORDERED_2035_IDS.map((id, i) => [id, i]));
  const sourceOrderIdx = new Map(ORDERED_2026_IDS.map((id, i) => [id, i]));

  const sortedRaw = [...scaledLinksRaw].sort((a, b) => {
    const sDiff =
      (sourceOrderIdx.get(a.sourceId) ?? 0) - (sourceOrderIdx.get(b.sourceId) ?? 0);
    if (sDiff !== 0) return sDiff;
    return (
      (targetOrderIdx.get(a.targetId) ?? 0) - (targetOrderIdx.get(b.targetId) ?? 0)
    );
  });

  const sourceSlices = new Map<string, { y0: number; y1: number }>();
  for (const raw of sortedRaw) {
    const srcNode = node2026Map.get(raw.sourceId)!;
    const srcTotal = Math.max(0.01, srcNode.share2026);
    const sliceH = (raw.points / srcTotal) * srcNode.height;
    const y0 = sourceCursor.get(raw.sourceId)!;
    const y1 = y0 + sliceH;
    sourceCursor.set(raw.sourceId, y1);
    sourceSlices.set(`${raw.sourceId}->${raw.targetId}`, { y0, y1 });
  }

  const sortedByTargetThenSource = [...scaledLinksRaw].sort((a, b) => {
    const tDiff =
      (targetOrderIdx.get(a.targetId) ?? 0) - (targetOrderIdx.get(b.targetId) ?? 0);
    if (tDiff !== 0) return tDiff;
    return (
      (sourceOrderIdx.get(a.sourceId) ?? 0) - (sourceOrderIdx.get(b.sourceId) ?? 0)
    );
  });

  const targetSlices = new Map<string, { y0: number; y1: number }>();
  for (const raw of sortedByTargetThenSource) {
    const tgtNode = node2035Map.get(raw.targetId)!;
    const tgtTotal = Math.max(0.01, tgtNode.computedFlowShare);
    const sliceH = (raw.points / tgtTotal) * tgtNode.height;
    const y0 = targetCursor.get(raw.targetId)!;
    const y1 = y0 + sliceH;
    targetCursor.set(raw.targetId, y1);
    targetSlices.set(`${raw.sourceId}->${raw.targetId}`, { y0, y1 });
  }

  const links: ComputedFlowLink[] = sortedRaw.map((raw) => {
    const key = `${raw.sourceId}->${raw.targetId}`;
    const srcNode = node2026Map.get(raw.sourceId)!;
    const tgtNode = node2035Map.get(raw.targetId)!;
    const srcSlice = sourceSlices.get(key)!;
    const tgtSlice = targetSlices.get(key)!;
    const override = transitionOverrides[key];
    return {
      id: key,
      sourceId: raw.sourceId,
      targetId: raw.targetId,
      points: raw.points,
      pctOfSource: Math.round((raw.points / Math.max(0.01, srcNode.share2026)) * 100),
      pctOfTarget: Math.round(
        (raw.points / Math.max(0.01, tgtNode.computedFlowShare)) * 100,
      ),
      kind: raw.kind,
      splitReason: override?.splitReason?.trim() ? override.splitReason : raw.splitReason,
      mergeReason: override?.mergeReason?.trim() ? override.mergeReason : raw.mergeReason,
      sourceY0: srcSlice.y0,
      sourceY1: srcSlice.y1,
      targetY0: tgtSlice.y0,
      targetY1: tgtSlice.y1,
      sourceColorHex: srcNode.colorHex,
      targetColorHex: tgtNode.colorHex,
    };
  });

  return {
    nodes2026,
    nodes2035,
    links,
    totalPoints: Math.round(totalPoints * 10) / 10,
  };
}
