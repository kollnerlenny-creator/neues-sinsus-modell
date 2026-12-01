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

/** Overall "Wieso jetzt so?" causal explanation when viewing a 2026 milieu splitting into 2035 */
export const MILIEU_2026_SPLIT_SUMMARY: Record<ClassicMilieu2026Id, string> = {
  c2026_konservativ_gehoben:
    'Hohes Immobilien- und Erbvermögen wirkt bis 2035 als starker Schutzschirm. Deshalb bleibt diese Gruppe geschlossen zusammen – nur ihr kultureller Konflikt mit der ökologisch-digitalen Avantgarde verschärft sich.',
  c2026_performer:
    'Die bisherige Leistungselite teilt sich entlang ihrer Haltung zum Wandel: Wer KI aktiv als Produktivitätshebel nutzt, bildet das Digital-Adaptive Milieu; wer vor allem Besitzstände bewahren will, rückt zu den Konservativ-Etablierten.',
  c2026_expeditiv:
    'Die kreative Avantgarde spaltet sich nach wirtschaftlicher Absicherung: Tech-Unternehmer und erfolgreiche Klima-Pioniere steigen auf, während ungesicherte Projekt- und Medienjobs durch KI-Konkurrenz unter Druck geraten.',
  c2026_postmateriell:
    'Akademischer Wohlstand und Öko-Kompetenz machen den Großteil zum Kern der Tech-Öko Avantgarde. Ältere Jahrgänge ziehen sich dagegen stärker auf Sicherheits- und Rententhemen zurück.',
  c2026_neo_oekologisch:
    'Während gut abgesicherte Treiber mit den Postmateriellen verschmelzen, werden weniger vermögende Teile von steigenden Wohn-, Energie- und Transformationskosten ausgebremst und rutschen in die erodierte Mitte.',
  c2026_adaptiv_pragmatisch:
    'Die klassische Mitte zerbricht an drei Kräften gleichzeitig: KI-Weiterbildung ermöglicht Aufstieg, Automatisierung drückt Büroberufe nach unten, Babyboomer gehen in Rente und hohe Mieten prekarisieren die Untergrenze.',
  c2026_nostalgisch_buergerlich:
    'Der Altersschnitt entscheidet über die Richtung: Ältere Jahrgänge wechseln geschlossen in die neue Senioren-Mehrheit, während jüngere Berufstätige zwischen Statusangst und Teuerung in der erodierten Mitte landen.',
  c2026_traditionell:
    'Durch Beständigkeit, Sparsamkeit und gewohnte Lebensmuster bildet diese Gruppe ohne Aufspaltung das stabile Fundament der stark wachsenden Senioren-Mehrheit von 2035.',
  c2026_konsum_hedonistisch:
    'Ohne eigenes Wohneigentum schlagen CO₂-Preise, Energie- und Mietsteigerungen voll durch: Ein kleinerer Teil hält sich noch in der verunsicherten Mitte, die Mehrheit rutscht ins Prekariat ab.',
  c2026_prekaer:
    'Fehlende Rücklagen, unsanierte Mietwohnungen und digitale Hürden lassen kaum Aufstiegschancen zu – die bestehende Prekarität verfestigt sich bis 2035 direkt im unteren Segment.',
};

/** Overall "Wieso entsteht dieser Block so?" explanation when viewing a 2035 milieu merging from 2026 */
export const MILIEU_2035_MERGE_SUMMARY: Record<MilieuId, string> = {
  konservativ:
    'Hier bündeln sich bis 2035 die vermögenden Bewahrer: Das klassische konservative Großbürgertum nimmt jenen Teil der Performer auf, der Erreichtes schützen will, statt auf schnellen Umbau zu setzen.',
  digital_adaptiv:
    'Leistungsbereitschaft und KI-Kompetenz schweißen Aufsteiger aus drei Milieus zusammen – entscheidend sind nicht Erbe oder Ideologie, sondern gefragte digitale und technische Spezialfähigkeiten.',
  avantgarde:
    'Bildungskapital, Klimaschutz und Technologie verschmelzen zu einer neuen Leitkultur: Postmaterielle, Neo-Ökologen und erfolgreiche Kreative profitieren gemeinsam von KI-Wirtschaft und saniertem Eigentum.',
  erodierte_mitte:
    'Fünf frühere Milieus verlieren Anteile an dieses Spannungsfeld: Wo KI Routinearbeit ersetzt und Wohn- sowie Energiekosten Rücklagen aufzehren, entsteht eine tief verunsicherte neue Mitte.',
  senioren:
    'Durch den vollständigen Renteneintritt der geburtenstarken Babyboomer (1955–1969) wachsen ältere, sicherheitsorientierte Kohorten aus vier Milieus auf fast ein Viertel der Bevölkerung zusammen.',
  prekariat:
    'Zu den bereits 2026 prekären Haushalten stoßen Absteiger aus Konsum-Hedonismus und unterer Mitte – weil unsanierte Wohnungen, CO₂-Preise und einfache Jobs keine Rücklagen mehr zulassen.',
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
      'Immobilien, Erbe und Spitzenpositionen sichern den Lebensstandard fast komplett ab – das Milieu bleibt als geschlossener Vermögensblock erhalten.',
    mergeReason:
      'Bildet mit 11 % das stabile Grundgerüst: klassisches Besitz- und Bildungsbürgertum mit starkem Fokus auf Ordnung, Status und Eigentumsschutz.',
  },
  // 2. Performer (10 %) -> spaltet sich auf
  {
    sourceId: 'c2026_performer',
    targetId: 'konservativ',
    points: 3,
    kind: 'split_up',
    splitReason:
      'Der etablierte, vermögende Flügel setzt stärker auf Kapital- und Eigentumsschutz statt auf ständige Transformation und schließt sich den Bewahrern an.',
    mergeReason:
      'Bringt unternehmerischen Besitz, Kapitalrücklagen und Veränderungsskepsis aus den klassischen Wirtschafts- und Führungsetagen mit.',
  },
  {
    sourceId: 'c2026_performer',
    targetId: 'digital_adaptiv',
    points: 7,
    kind: 'merge',
    splitReason:
      'Der größte Teil verankert sich tief in KI-Workflows, Datenökonomie und Tech-Branchen – Effizienz und Aufstiegswille bleiben ihr Markenkern.',
    mergeReason:
      'Stellt mit 7 % den stärksten Antrieb dieses Blocks: leistungsorientierte Fach- und Führungskräfte, die KI aktiv für ihren Marktwert nutzen.',
  },
  // 3. Expeditiv (10 %) -> spaltet sich in 3 Richtungen
  {
    sourceId: 'c2026_expeditiv',
    targetId: 'digital_adaptiv',
    points: 5,
    kind: 'merge',
    splitReason:
      'Die Hälfte professionalisiert ihre Experimentierfreude in Tech-Startups, Produktentwicklung und digitalen Beratungen mit hohen Gehältern.',
    mergeReason:
      'Liefert Agilität, Innovationslust und schnelles Umlernen – diese Gruppe verbindet Kreativität pragmatisch mit digitaler Karriere.',
  },
  {
    sourceId: 'c2026_expeditiv',
    targetId: 'avantgarde',
    points: 2,
    kind: 'merge',
    splitReason:
      'Gründer und Systemdenker mit starkem Klimafokus sowie Kapitalbeteiligungen steigen direkt in die kulturelle Leitelite auf.',
    mergeReason:
      'Bringt unkonventionelle Startup-Impulse und globale Vernetzung in das grün-technologische Leitmilieu ein.',
  },
  {
    sourceId: 'c2026_expeditiv',
    targetId: 'erodierte_mitte',
    points: 3,
    kind: 'split_down',
    splitReason:
      'Wer in klassischer Kreativ-, Text- oder Medienarbeit ohne Kapitalpuffer arbeitet, verliert durch generative KI Aufträge und gerät unter Kostendruck.',
    mergeReason:
      'Ehemals flexible Projekt- und Kreativkräfte, deren Aufträge durch KI-Automatisierung und teure Großstadtmieten unsicher geworden sind.',
  },
  // 4. Postmateriell (12 %)
  {
    sourceId: 'c2026_postmateriell',
    targetId: 'avantgarde',
    points: 9,
    kind: 'merge',
    splitReason:
      'Akademische Bildung, Eigentum in sanierter Lage und hohe Gestaltungsmacht in Medien, Forschung und Tech bündeln drei Viertel an der Spitze.',
    mergeReason:
      'Bildet mit 9 % das bildungsbürgerliche Rückgrat: Gemeinwohl, Nachhaltigkeit und kulturelle Standardsetzung treffen auf hohes Einkommen.',
  },
  {
    sourceId: 'c2026_postmateriell',
    targetId: 'senioren',
    points: 3,
    kind: 'demographic',
    splitReason:
      'Ältere Babyboomer dieses Milieus wechseln in den Ruhestand und priorisieren angesichts von Pflege- und Inflationsfragen zunehmend Bestandssicherung.',
    mergeReason:
      'Erweitert die Senioren-Mehrheit um ältere Bildungsbürger, deren Fokus im Ruhestand stärker auf Verlässlichkeit und Absicherung rückt.',
  },
  // 5. Neo-Ökologisch (8 %)
  {
    sourceId: 'c2026_neo_oekologisch',
    targetId: 'avantgarde',
    points: 5,
    kind: 'merge',
    splitReason:
      'Fachkräfte und Innovatoren der grünen Wende (Energiewende, Klimatech) profitieren ökonomisch direkt vom ökologischen Umbau.',
    mergeReason:
      'Steuert konsequenten Klimaschutz-Pragmatismus und hohe Akzeptanz grüner Spitzentechnologie bei.',
  },
  {
    sourceId: 'c2026_neo_oekologisch',
    targetId: 'erodierte_mitte',
    points: 3,
    kind: 'split_down',
    splitReason:
      'Idealisten mit mittlerem Einkommen ohne Eigentum werden durch steigende Mieten und Lebenshaltungskosten wirtschaftlich auf den Mittelplatz zurückgedrückt.',
    mergeReason:
      'Wertebewusste Angestellte aus der unteren Mittelschicht, deren Reallöhne trotz hoher Motivation von Wohn- und Alltagskosten aufgezehrt werden.',
  },
  // 6. Adaptiv-Pragmatische Mitte (12 %) -> stärkste 4-fach-Aufspaltung
  {
    sourceId: 'c2026_adaptiv_pragmatisch',
    targetId: 'digital_adaptiv',
    points: 3,
    kind: 'split_up',
    splitReason:
      'Ein Viertel bildet sich frühzeitig in KI-Steuerung, Robotik oder Klimatechnik weiter und klettert beruflich in das neue Aufstiegsmilieu.',
    mergeReason:
      'Bodenständige Fachkräfte, denen durch aktive Weiterbildung in digitalen und technischen Zukunftsberufen der Aufstieg aus der Mitte gelingt.',
  },
  {
    sourceId: 'c2026_adaptiv_pragmatisch',
    targetId: 'erodierte_mitte',
    points: 3,
    kind: 'split_down',
    splitReason:
      'Sachbearbeiter und klassische Büroangestellte spüren direkten Rationalisierungsdruck durch KI sowie steigende Fixkosten.',
    mergeReason:
      'Der einstige Stabilitätskern in Verwaltung und Dienstleistung, der zwischen KI-Wandel und hohen Mieten massiv an Planungssicherheit verliert.',
  },
  {
    sourceId: 'c2026_adaptiv_pragmatisch',
    targetId: 'senioren',
    points: 4,
    kind: 'demographic',
    splitReason:
      'Ein Drittel gehört den geburtenstarken Jahrgängen (1955–1969) an, die bis 2035 komplett aus dem Erwerbsleben in die Rente wechseln.',
    mergeReason:
      'Großer demografischer Zustrom von 4 %: verrentete Fachkräfte und Angestellte der Babyboomer-Generation, die auf Rentenstabilität angewiesen sind.',
  },
  {
    sourceId: 'c2026_adaptiv_pragmatisch',
    targetId: 'prekariat',
    points: 2,
    kind: 'split_down',
    splitReason:
      'Haushalte ohne Vermögenspolster verlieren durch Jobwegfall, Inflation und fehlende Sanierungsfähigkeit den Anschluss an die Mitte.',
    mergeReason:
      'Soziale Absteiger aus stabilen Verhältnissen, bei denen Einkommensverlust und teure Bestandsmieten alle früheren Rücklagen aufbrauchen.',
  },
  // 7. Nostalgisch-Bürgerlich (11 %)
  {
    sourceId: 'c2026_nostalgisch_buergerlich',
    targetId: 'erodierte_mitte',
    points: 3,
    kind: 'split_down',
    splitReason:
      'Die jüngeren Erwerbstätigen erleben den Verlust gewohnter Aufstiegsversprechen (Eigenheim, sicherer Job) als akute soziale Verunsicherung.',
    mergeReason:
      'Harmonieorientierte Arbeitnehmer, deren Sehnsucht nach stabilen Verhältnissen durch rasanten Technologiewandel und Teuerung enttäuscht wird.',
  },
  {
    sourceId: 'c2026_nostalgisch_buergerlich',
    targetId: 'senioren',
    points: 8,
    kind: 'demographic',
    splitReason:
      'Fast drei Viertel erreichen bis 2035 das Rentenalter und verstärken das Lager, das Wandel skeptisch sieht und soziale Bewahrung einfordert.',
    mergeReason:
      'Mit 8 % der größte Zuwachsblock: ältere Jahrgänge, die mit starkem Wunsch nach Sicherheit und Bestandsschutz in den Ruhestand wechseln.',
  },
  // 8. Traditionell (9 %)
  {
    sourceId: 'c2026_traditionell',
    targetId: 'senioren',
    points: 9,
    kind: 'continuity',
    splitReason:
      'Dieses bereits stark auf Bestand und Sicherheit geprägte Milieu geht geschlossen und unverändert in die Senioren-Mehrheit von 2035 über.',
    mergeReason:
      'Das 9-%-Kernfundament: sparsame, ordnungsliebende Senioren mit festen Renten, aber hoher Verwundbarkeit gegenüber Pflege- und Digitalhürden.',
  },
  // 9. Konsum-Hedonistisch (8 %)
  {
    sourceId: 'c2026_konsum_hedonistisch',
    targetId: 'erodierte_mitte',
    points: 3,
    kind: 'split_down',
    splitReason:
      'Wer einen stabileren Tarif- oder Servicejob hält, rutscht zwar nicht ins Prekariat, verliert aber durch Preissteigerungen massiv Kaufkraft.',
    mergeReason:
      'Gegenwartsorientierte Beschäftigte der unteren Mitte, deren Alltagsspielraum durch hohe Lebensmittel-, Energie- und Mietpreise schrumpft.',
  },
  {
    sourceId: 'c2026_konsum_hedonistisch',
    targetId: 'prekariat',
    points: 5,
    kind: 'split_down',
    splitReason:
      'Da Erspartes für Konsum im Hier und Jetzt fehlte, treffen CO₂-Abgaben, Heizkosten und einfache Servicejobs diese Mehrheit ungebremst.',
    mergeReason:
      'Über 5 % wechseln durch fehlende finanzielle Puffer und steigende Energie- sowie Wohnkosten aus dem Konsum-Milieu ins Prekariat.',
  },
  // 10. Prekär (9 %)
  {
    sourceId: 'c2026_prekaer',
    targetId: 'prekariat',
    points: 9,
    kind: 'continuity',
    splitReason:
      'Ohne Weiterbildungszugang, Kapital oder sanierte Wohnungen verfestigt sich die schwierige soziale Lage direkt im Prekariat 2035.',
    mergeReason:
      'Mit 9 % der dauerhafte Kern am unteren Rand: Schicht-, Liefer- und Minijob-Haushalte mit maximaler Belastung durch Miete und CO₂-Preise.',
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
