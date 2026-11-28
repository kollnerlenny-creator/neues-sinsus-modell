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

export interface RawMilieuTransition {
  sourceId: ClassicMilieu2026Id;
  targetId: MilieuId;
  /** Percentage points of total population (defaults sum to 100 % both sides) */
  points: number;
  kind: 'continuity' | 'merge' | 'split_up' | 'split_down' | 'demographic';
  reason: string;
}

export const CANONICAL_MILIEU_TRANSITIONS: readonly RawMilieuTransition[] = [
  // 1. Konservativ-Gehoben (11 %)
  {
    sourceId: 'c2026_konservativ_gehoben',
    targetId: 'konservativ',
    points: 11,
    kind: 'continuity',
    reason: 'Vermögens- und Bildungselite bleibt weitgehend stabil erhalten.',
  },
  // 2. Performer (10 %) -> spaltet sich auf
  {
    sourceId: 'c2026_performer',
    targetId: 'konservativ',
    points: 3,
    kind: 'split_up',
    reason: 'Wohlhabende, aber veränderungsskeptische Besitzstandswahrer.',
  },
  {
    sourceId: 'c2026_performer',
    targetId: 'digital_adaptiv',
    points: 7,
    kind: 'merge',
    reason: 'KI-affine Leistungsträger in digitalen Zukunftsbranchen.',
  },
  // 3. Expeditiv (10 %) -> spaltet sich in 3 Richtungen
  {
    sourceId: 'c2026_expeditiv',
    targetId: 'digital_adaptiv',
    points: 5,
    kind: 'merge',
    reason: 'Unternehmerische Tech- und Digital-Aufsteiger.',
  },
  {
    sourceId: 'c2026_expeditiv',
    targetId: 'avantgarde',
    points: 2,
    kind: 'merge',
    reason: 'Kreativ-ökologische Gründer und Systemgestalter.',
  },
  {
    sourceId: 'c2026_expeditiv',
    targetId: 'erodierte_mitte',
    points: 3,
    kind: 'split_down',
    reason: 'Unsichere Projekt- und Kreativjobs unter Verdrängungsdruck.',
  },
  // 4. Postmateriell (12 %)
  {
    sourceId: 'c2026_postmateriell',
    targetId: 'avantgarde',
    points: 9,
    kind: 'merge',
    reason: 'Kern der neuen Leitkultur aus Bildung, Klima- & Digitalkompetenz.',
  },
  {
    sourceId: 'c2026_postmateriell',
    targetId: 'senioren',
    points: 3,
    kind: 'demographic',
    reason: 'Ältere Kohorten mit stärkerem Ruhestands- & Sicherheitsfokus.',
  },
  // 5. Neo-Ökologisch (8 %)
  {
    sourceId: 'c2026_neo_oekologisch',
    targetId: 'avantgarde',
    points: 5,
    kind: 'merge',
    reason: 'Treibende Kraft der klimaneutralen Technologietransformation.',
  },
  {
    sourceId: 'c2026_neo_oekologisch',
    targetId: 'erodierte_mitte',
    points: 3,
    kind: 'split_down',
    reason: 'Mittlere Einkommen unter Wohn- & Transformationskostendruck.',
  },
  // 6. Adaptiv-Pragmatische Mitte (12 %) -> stärkste 4-fach-Aufspaltung
  {
    sourceId: 'c2026_adaptiv_pragmatisch',
    targetId: 'digital_adaptiv',
    points: 3,
    kind: 'split_up',
    reason: 'Digitale Aufsteiger durch aktive Weiterbildung und KI-Nutzung.',
  },
  {
    sourceId: 'c2026_adaptiv_pragmatisch',
    targetId: 'erodierte_mitte',
    points: 3,
    kind: 'split_down',
    reason: 'Büro- & Routineberufe unter Automatisierungs- und Preisdruck.',
  },
  {
    sourceId: 'c2026_adaptiv_pragmatisch',
    targetId: 'senioren',
    points: 4,
    kind: 'demographic',
    reason: 'Babyboomer-Jahrgänge der Mitte wechseln bis 2035 in Rente.',
  },
  {
    sourceId: 'c2026_adaptiv_pragmatisch',
    targetId: 'prekariat',
    points: 2,
    kind: 'split_down',
    reason: 'Abstieg durch Reallohnverlust, Mieten und fehlende Rücklagen.',
  },
  // 7. Nostalgisch-Bürgerlich (11 %)
  {
    sourceId: 'c2026_nostalgisch_buergerlich',
    targetId: 'erodierte_mitte',
    points: 3,
    kind: 'split_down',
    reason: 'Jüngere Verunsicherte zwischen Statusverlust und Zukunftsangst.',
  },
  {
    sourceId: 'c2026_nostalgisch_buergerlich',
    targetId: 'senioren',
    points: 8,
    kind: 'demographic',
    reason: 'Ältere Jahrgänge gehen in die traditionelle Senioren-Mehrheit über.',
  },
  // 8. Traditionell (9 %)
  {
    sourceId: 'c2026_traditionell',
    targetId: 'senioren',
    points: 9,
    kind: 'continuity',
    reason: 'Direktes Kernfundament der Traditionellen Senioren-Mehrheit.',
  },
  // 9. Konsum-Hedonistisch (8 %)
  {
    sourceId: 'c2026_konsum_hedonistisch',
    targetId: 'erodierte_mitte',
    points: 3,
    kind: 'split_down',
    reason: 'Kaufkraftverlust in der konsumorientierten unteren Mitte.',
  },
  {
    sourceId: 'c2026_konsum_hedonistisch',
    targetId: 'prekariat',
    points: 5,
    kind: 'split_down',
    reason: 'Hohe Energie-, Miet- & CO₂-Kosten ohne eigenes Vermögenspolster.',
  },
  // 10. Prekär (9 %)
  {
    sourceId: 'c2026_prekaer',
    targetId: 'prekariat',
    points: 9,
    kind: 'continuity',
    reason: 'Verfestigung am unteren Rand mangels digitaler & finanzieller Puffer.',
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
  reason: string;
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

export function computeSankeyLayout(
  classicMilieus: ClassicMilieu2026Spec[],
  milieus2035: MilieuSpec[],
  options?: {
    topY?: number;
    bottomY?: number;
    leftGap?: number;
    rightGap?: number;
  },
): SankeyDiagramLayout {
  const topY = options?.topY ?? 36;
  const bottomY = options?.bottomY ?? 616;
  const leftGap = options?.leftGap ?? 9;
  const rightGap = options?.rightGap ?? 14;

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

  // Left node geometry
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
      y0: curLeftY,
      y1: curLeftY + h,
      height: h,
      isSplit: rowLinks.length > 1,
      outgoingCount: rowLinks.length,
    };
    curLeftY += h + leftGap;
    return node;
  });

  // Right node geometry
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
      y0: curRightY,
      y1: curRightY + h,
      height: h,
      incomingCount: colLinks.length,
    };
    curRightY += h + rightGap;
    return node;
  });

  // Track stacking offsets inside each source & target node
  const node2026Map = new Map(nodes2026.map((n) => [n.id, n]));
  const node2035Map = new Map(nodes2035.map((n) => [n.id, n]));
  const sourceCursor = new Map(nodes2026.map((n) => [n.id, n.y0]));
  const targetCursor = new Map(nodes2035.map((n) => [n.id, n.y0]));

  // Sort links cleanly by target vertical order within each source vertical order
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

  // First compute source vertical slices in source-sorted order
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

  // Next compute target vertical slices ordered cleanly by source position so ribbons never twist at target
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
      reason: raw.reason,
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
