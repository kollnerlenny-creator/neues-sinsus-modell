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
    'Viel Erspartes und eigene Immobilien wirken bis 2035 wie ein starkes Sicherheitsnetz. Darum bleibt diese Gruppe fast komplett zusammen – nur die Meinungsverschiedenheiten mit der ökologisch-digitalen Avantgarde nehmen zu.',
  c2026_performer:
    'Die bisherige Leistungselite teilt sich je nachdem, wie sie mit KI und Technik umgeht: Wer KI aktiv im Job nutzt, bildet das Digital-Adaptive Milieu; wer vor allem seinen Wohlstand sichern will, rückt zu den Konservativ-Etablierten.',
  c2026_expeditiv:
    'Die kreative Szene teilt sich nach finanzieller Sicherheit: Tech-Gründer und gefragte Spezialisten steigen auf, während unsichere Medien- oder Textjobs durch KI-Programme unter Druck geraten.',
  c2026_postmateriell:
    'Gute Bildung, Klimawissen und sichere Einkommen bringen den Großteil an die Spitze der Tech-Öko Avantgarde. Ältere Jahrgänge gehen bis 2035 in Rente und schauen stärker auf Sicherheit.',
  c2026_neo_oekologisch:
    'Wer beruflich auf grüne Technik setzt und gut verdient, verschmilzt mit den Postmateriellen nach oben. Wer wenig Rücklagen hat, wird von hohen Mieten und Energiepreisen ausgebremst und rutscht in die Erodierte Mitte.',
  c2026_adaptiv_pragmatisch:
    'Die klassische Mitte wird in alle Richtungen auseinandergezogen: Weiterbildung ermöglicht Aufstieg, Software ersetzt einfache Bürojobs, Babyboomer gehen in Rente und hohe Mieten drücken Haushalte ohne Polster nach unten.',
  c2026_nostalgisch_buergerlich:
    'Hier entscheidet vor allem das Alter: Ältere wechseln in den Ruhestand zur Senioren-Mehrheit, während Jüngere zwischen steigenden Preisen und Unsicherheit in der Erodierten Mitte landen.',
  c2026_traditionell:
    'Bescheidenheit, Sparsamkeit und ein fester Wunsch nach Sicherheit sorgen dafür, dass diese Gruppe geschlossen in die wachsende Senioren-Mehrheit von 2035 übergeht.',
  c2026_konsum_hedonistisch:
    'Ohne eigenes Wohneigentum treffen steigende Mieten, Heizkosten und CO₂-Preise diese Gruppe hart: Ein kleinerer Teil hält sich in der Erodierten Mitte, die Mehrheit rutscht ins Prekariat.',
  c2026_prekaer:
    'Ohne Erspartes, mit unsanierten Mietwohnungen und fehlenden Weiterbildungs-Chancen bleibt diese Gruppe auch 2035 ganz unten in der Gesellschaft.',
};

/** Overall "Wie entsteht diese Gruppe?" explanation when viewing a 2035 milieu merging from 2026 */
export const MILIEU_2035_MERGE_SUMMARY: Record<MilieuId, string> = {
  konservativ:
    'Hier sammeln sich bis 2035 alle wohlhabenden Menschen, die ihren Besitz schützen wollen: Das klassische konservative Bürgertum nimmt jenen Teil der Performer auf, der lieber auf Bewährtes setzt.',
  digital_adaptiv:
    'Leistung und sicherer Umgang mit KI verbinden Aufsteiger aus drei Gruppen – hier zählen nicht Erbe oder Herkunft, sondern gefragtes technisches und digitales Können.',
  avantgarde:
    'Hohe Bildung, Klimaschutz und neue Technik kommen hier zusammen: Postmaterielle, Neo-Ökologen und erfolgreiche Kreative profitieren gemeinsam von KI-Wirtschaft und sanierten Wohnungen.',
  erodierte_mitte:
    'Aus fünf Gruppen landen hier Menschen unter Druck: Wenn KI klassische Büroarbeit übernimmt und Mieten sowie Alltagskosten die Löhne auffressen, entsteht eine tief verunsicherte Mitte.',
  senioren:
    'Weil bis 2035 alle Babyboomer (Jahrgänge 1955–1969) in Rente gehen, wachsen ältere, sicherheitsorientierte Menschen aus vier Gruppen auf fast ein Viertel der Bevölkerung an.',
  prekariat:
    'Zu den ohnehin schon wenig verdienenden Haushalten kommen Absteiger aus dem Konsum-Milieu und der unteren Mitte – weil alte Wohnungen, hohe Heizkosten und einfache Jobs keine Rücklagen mehr zulassen.',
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
      'Eigene Häuser, Erbe und gute Jobs sichern den Lebensstandard fast komplett ab – die Gruppe bleibt geschlossen zusammen.',
    mergeReason:
      'Bildet mit 11 % den festen Kern: wohlhabende Familien und Führungskräfte, denen Ordnung und Eigentum wichtig sind.',
  },
  // 2. Performer (10 %) -> spaltet sich auf
  {
    sourceId: 'c2026_performer',
    targetId: 'konservativ',
    points: 3,
    kind: 'split_up',
    splitReason:
      'Der wohlhabendere Teil setzt lieber auf den Schutz seines Vermögens als auf ständige Veränderung und schließt sich den Bewahrern an.',
    mergeReason:
      'Bringt unternehmerischen Besitz, Rücklagen und Vorsicht vor zu schnellem Wandel aus der Wirtschaft mit.',
  },
  {
    sourceId: 'c2026_performer',
    targetId: 'digital_adaptiv',
    points: 7,
    kind: 'merge',
    splitReason:
      'Die Mehrheit arbeitet sicher mit KI-Programmen und in Tech-Branchen – Leistung und Karriere bleiben ihr Antrieb.',
    mergeReason:
      'Stellt mit 7 % den größten Teil: ehrgeizige Fach- und Führungskräfte, die KI gezielt für ihren Erfolg nutzen.',
  },
  // 3. Expeditiv (10 %) -> spaltet sich in 3 Richtungen
  {
    sourceId: 'c2026_expeditiv',
    targetId: 'digital_adaptiv',
    points: 5,
    kind: 'merge',
    splitReason:
      'Die Hälfte macht aus ihrer Experimentierfreude gut bezahlte Jobs in Startups, Software oder digitaler Beratung.',
    mergeReason:
      'Bringt Tempo, neue Ideen und schnelles Lernen mit – hier treffen Kreativität und digitale Karriere zusammen.',
  },
  {
    sourceId: 'c2026_expeditiv',
    targetId: 'avantgarde',
    points: 2,
    kind: 'merge',
    splitReason:
      'Gründerinnen und Profis mit Fokus auf Klimaschutz und Firmenanteilen steigen bis ganz an die Spitze auf.',
    mergeReason:
      'Bringt frische Startup-Ideen und internationale Kontakte in die grüne, digitale Spitzengruppe ein.',
  },
  {
    sourceId: 'c2026_expeditiv',
    targetId: 'erodierte_mitte',
    points: 3,
    kind: 'split_down',
    splitReason:
      'Wer ohne Rücklagen in klassischen Text-, Design- oder Medienjobs arbeitet, verliert durch KI Aufträge und spürt teure Mieten.',
    mergeReason:
      'Früher flexible Projekt- und Medienleute, deren Jobs durch KI-Tools und hohe Großstadtmieten unsicher geworden sind.',
  },
  // 4. Postmateriell (12 %)
  {
    sourceId: 'c2026_postmateriell',
    targetId: 'avantgarde',
    points: 9,
    kind: 'merge',
    splitReason:
      'Hohe Bildung, sanierte Wohnungen und Einfluss in Medien, Forschung und Tech führen drei Viertel an die Spitze.',
    mergeReason:
      'Bildet mit 9 % das Rückgrat: Nachhaltigkeit, Kultur und gute Gehälter treffen hier aufeinander.',
  },
  {
    sourceId: 'c2026_postmateriell',
    targetId: 'senioren',
    points: 3,
    kind: 'demographic',
    splitReason:
      'Ältere Babyboomer dieser Gruppe gehen bis 2035 in Rente und achten stärker auf sichere Altersbezüge und Pflege.',
    mergeReason:
      'Ergänzt die Senioren-Mehrheit um ältere Akademiker, denen im Ruhestand Verlässlichkeit besonders wichtig wird.',
  },
  // 5. Neo-Ökologisch (8 %)
  {
    sourceId: 'c2026_neo_oekologisch',
    targetId: 'avantgarde',
    points: 5,
    kind: 'merge',
    splitReason:
      'Fachleute aus der Energiewende und grünen Technik verdienen direkt am Umbau mit und steigen nach oben auf.',
    mergeReason:
      'Steuert klaren Klimaschutz-Pragmatismus und große Offenheit für grüne Technologien bei.',
  },
  {
    sourceId: 'c2026_neo_oekologisch',
    targetId: 'erodierte_mitte',
    points: 3,
    kind: 'split_down',
    splitReason:
      'Menschen mit mittlerem Einkommen ohne eigene Wohnung werden durch hohe Mieten und Alltagskosten stark gebremst.',
    mergeReason:
      'Umweltbewusste Angestellte, deren Gehalt trotz Engagement von Wohn- und Lebenshaltungskosten aufgezehrt wird.',
  },
  // 6. Adaptiv-Pragmatische Mitte (12 %) -> stärkste 4-fach-Aufspaltung
  {
    sourceId: 'c2026_adaptiv_pragmatisch',
    targetId: 'digital_adaptiv',
    points: 3,
    kind: 'split_up',
    splitReason:
      'Ein Viertel bildet sich früh in KI, Robotik oder Klimatechnik weiter und steigt aus der Mitte beruflich auf.',
    mergeReason:
      'Praktische Fachkräfte, die durch Weiterbildung in Zukunftsberufen den Sprung nach oben schaffen.',
  },
  {
    sourceId: 'c2026_adaptiv_pragmatisch',
    targetId: 'erodierte_mitte',
    points: 3,
    kind: 'split_down',
    splitReason:
      'Büroangestellte und Sachbearbeiter spüren, dass Software Aufgaben übernimmt, während Fixkosten weiter steigen.',
    mergeReason:
      'Klassische Angestellte in Büro und Service, die zwischen KI-Wandel und teuren Mieten an Sicherheit verlieren.',
  },
  {
    sourceId: 'c2026_adaptiv_pragmatisch',
    targetId: 'senioren',
    points: 4,
    kind: 'demographic',
    splitReason:
      'Ein Drittel gehört zu den Babyboomern (1955–1969) und geht bis 2035 komplett in Rente.',
    mergeReason:
      'Starker Zuwachs von 4 %: verrentete Fachkräfte und Angestellte der Babyboomer-Generation.',
  },
  {
    sourceId: 'c2026_adaptiv_pragmatisch',
    targetId: 'prekariat',
    points: 2,
    kind: 'split_down',
    splitReason:
      'Haushalte ohne Erspartes verlieren bei Jobwegfall und steigenden Wohn- und Energiepreisen den Anschluss.',
    mergeReason:
      'Absteiger aus der Mitte, bei denen Jobverlust und hohe Mieten alle früheren Rücklagen aufbrauchen.',
  },
  // 7. Nostalgisch-Bürgerlich (11 %)
  {
    sourceId: 'c2026_nostalgisch_buergerlich',
    targetId: 'erodierte_mitte',
    points: 3,
    kind: 'split_down',
    splitReason:
      'Jüngere Berufstätige merken, dass ein Eigenheim oder ein sicherer Standard-Job viel schwerer erreichbar sind als früher.',
    mergeReason:
      'Bodenständige Arbeitnehmer, die unter schnellem Wandel und steigenden Preisen verunsichert sind.',
  },
  {
    sourceId: 'c2026_nostalgisch_buergerlich',
    targetId: 'senioren',
    points: 8,
    kind: 'demographic',
    splitReason:
      'Fast drei Viertel erreichen bis 2035 das Rentenalter und stärken die Gruppe, die Bewährtes schützen möchte.',
    mergeReason:
      'Mit 8 % der größte Zuwachs: ältere Jahrgänge, die mit starkem Wunsch nach Sicherheit in Rente gehen.',
  },
  // 8. Traditionell (9 %)
  {
    sourceId: 'c2026_traditionell',
    targetId: 'senioren',
    points: 9,
    kind: 'continuity',
    splitReason:
      'Dieses ohnehin schon ältere, auf Sicherheit bedachte Milieu geht geschlossen in die Senioren-Mehrheit von 2035 über.',
    mergeReason:
      'Das 9-%-Fundament: sparsame, ordnungsliebende Senioren mit festen Renten und gewohntem Alltag.',
  },
  // 9. Konsum-Hedonistisch (8 %)
  {
    sourceId: 'c2026_konsum_hedonistisch',
    targetId: 'erodierte_mitte',
    points: 3,
    kind: 'split_down',
    splitReason:
      'Wer einen festen Tarif- oder Servicejob behält, rutscht nicht ganz ab, verliert durch höhere Preise aber deutlich Kaufkraft.',
    mergeReason:
      'Beschäftigte im unteren Mittelfeld, deren Geld im Alltag wegen hoher Mieten und Preise knapper wird.',
  },
  {
    sourceId: 'c2026_konsum_hedonistisch',
    targetId: 'prekariat',
    points: 5,
    kind: 'split_down',
    splitReason:
      'Weil kaum Erspartes da ist, treffen steigende Heiz-, CO₂- und Mietkosten die Mehrheit dieser Gruppe mit voller Wucht.',
    mergeReason:
      'Über 5 % wechseln wegen fehlender Rücklagen und steigender Energie- und Wohnkosten aus dem Konsum-Milieu ins Prekariat.',
  },
  // 10. Prekär (9 %)
  {
    sourceId: 'c2026_prekaer',
    targetId: 'prekariat',
    points: 9,
    kind: 'continuity',
    splitReason:
      'Ohne Weiterbildung, Erspartes oder sanierte Wohnungen verfestigt sich die schwierige Lage direkt im Prekariat 2035.',
    mergeReason:
      'Mit 9 % der harte Kern ganz unten: Schicht-, Liefer- und Minijobs mit maximalem Kostendruck bei Miete und Energie.',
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
