import {
  AXIS_LABELS,
  CLASSIC_MILIEUS_2026,
  COMPARISON_ROWS,
  MILIEUS,
  RIFT_LINES,
  TRANSFORMATION_ARGUMENTS,
  type AxisLabelSpec,
  type ClassicMilieu2026Spec,
  type ComparisonRow,
  type MilieuId,
  type MilieuSpec,
  type RiftLineSpec,
  type ShapeVariant,
  type TransformationArgument,
} from './milieus';

export type ContentSectionId =
  | 'meta'
  | 'milieus_2035'
  | 'milieus_2026'
  | 'axes_rifts'
  | 'transformation'
  | 'distribution'
  | 'self_test';

export const CONTENT_SECTION_IDS: readonly ContentSectionId[] = [
  'meta',
  'milieus_2035',
  'milieus_2026',
  'axes_rifts',
  'transformation',
  'distribution',
  'self_test',
] as const;

export const VALID_MILIEU_ID_LIST: readonly MilieuId[] = [
  'avantgarde',
  'konservativ',
  'digital_adaptiv',
  'erodierte_mitte',
  'senioren',
  'prekariat',
] as const;

export interface NavLinkItem {
  href: string;
  label: string;
}

export interface HeroShiftItem {
  metric: string;
  title: string;
  detail: string;
  accent: string;
}

export interface SiteMetaSection {
  sectionId: 'meta';
  navBrand: string;
  navLinks: NavLinkItem[];
  navCtaLabel: string;
  footerLeft: string;
  footerRight: string;
  heroEyebrow: string;
  heroHeadline: string;
  heroLead: string;
  heroExploreBtn: string;
  heroSelftestBtn: string;
  heroShiftsBarTitle: string;
  heroShiftsBarTag: string;
  heroScrollCue: string;
  heroShifts: HeroShiftItem[];
  stageEyebrow: string;
  stageHeadline: string;
  stageDescription: string;
  stageMode2026Label: string;
  stageMode2035Label: string;
  stageAxisKeyX: string;
  stageAxisKeyY: string;
  stageAxisKeyZ: string;
  gridEyebrow: string;
  gridHeadline: string;
  gridDescription: string;
  flowHeadline?: string;
  flowDescription?: string;
}

export interface Milieus2035Section {
  sectionId: 'milieus_2035';
  milieus: MilieuSpec[];
}

export interface Milieus2026Section {
  sectionId: 'milieus_2026';
  classicMilieus: ClassicMilieu2026Spec[];
}

export interface AxesRiftsSection {
  sectionId: 'axes_rifts';
  axisLabels: AxisLabelSpec[];
  riftLines: RiftLineSpec[];
}

export interface CalculationStepItem {
  number: string;
  color: string;
  title: string;
  delta: string;
  summary: string;
}

export interface TransformationSectionData {
  sectionId: 'transformation';
  eyebrow: string;
  headline: string;
  description: string;
  arguments: TransformationArgument[];
  calcEyebrow: string;
  calcHeadline: string;
  calcSteps: CalculationStepItem[];
  compHeadline: string;
  compDescription: string;
  comparisonRows: ComparisonRow[];
}

export interface CausalSubGroupItem {
  milieuId: MilieuId;
  name: string;
  share: string;
  color: string;
  text: string;
}

export interface EditableCausalShift {
  number: string;
  tag: string;
  question: string;
  transition: string;
  delta: string;
  trend: 'up' | 'down' | 'merge';
  accentColor: string;
  baseline2026?: string;
  developmentLabel?: string;
  development2035?: string;
  subGroups?: CausalSubGroupItem[];
}

export interface FlowTransitionOverride {
  splitReason: string;
  mergeReason: string;
}

export interface DistributionSectionData {
  sectionId: 'distribution';
  eyebrow: string;
  headline: string;
  description: string;
  distCompareHeadline?: string;
  distCompareSubtitle?: string;
  ledgerFooterLabel: string;
  causalShifts: EditableCausalShift[];
  flowTransitions?: Record<string, FlowTransitionOverride>;
}

export interface EditableScaleOption {
  value: 1 | 2 | 3 | 4 | 5;
  label: string;
  shortLabel: string;
}

export interface EditableSelfTestQuestion {
  id: number;
  dimension: 'X' | 'Y' | 'Z';
  dimensionLabel: string;
  inverted: boolean;
  text: string;
}

export interface IdealCoordSpec {
  x: number;
  y: number;
  z: number;
}

export interface SelfTestSectionData {
  sectionId: 'self_test';
  eyebrow: string;
  headline: string;
  description: string;
  scaleOptions: EditableScaleOption[];
  questions: EditableSelfTestQuestion[];
  idealCoords: Record<MilieuId, IdealCoordSpec>;
  secondSentences: Record<MilieuId, string>;
}

export interface SiteContentState {
  meta: SiteMetaSection;
  milieus_2035: Milieus2035Section;
  milieus_2026: Milieus2026Section;
  axes_rifts: AxesRiftsSection;
  transformation: TransformationSectionData;
  distribution: DistributionSectionData;
  self_test: SelfTestSectionData;
}

const DEFAULT_META: SiteMetaSection = {
  sectionId: 'meta',
  navBrand: 'SINUS 2035',
  navLinks: [
    { href: '#aufspaltung', label: 'Aufspaltung & Prozente' },
    { href: '#modell-3d', label: '3D-Modell' },
    { href: '#transformation', label: 'Von 2D zu 3D' },
  ],
  navCtaLabel: 'Selbsttest starten',
  footerLeft: 'SOZIALSTRUKTUR DEUTSCHLAND 2035 · Das schwebende 3D-SINUS-Modell',
  footerRight: 'Gemeinschaftskunde / GRW · Oberstufe',
  heroEyebrow: 'Sozialstruktur Deutschland · 2026 → 2035',
  heroHeadline: 'Wohin driftet unsere Gesellschaft bis 2035?',
  heroLead:
    'KI, teure Mieten und die Babyboomer-Rente sortieren unsere Gesellschaft bis 2035 in sechs Gruppen neu.',
  heroExploreBtn: '3D-Modell entdecken',
  heroSelftestBtn: 'Eigenen Standort testen',
  heroShiftsBarTitle: 'Drei große Veränderungen bis 2035',
  heroShiftsBarTag: 'SINUS-Raum · X × Y × Z',
  heroScrollCue: 'Runterscrollen für alle Infos',
  heroShifts: [
    {
      metric: '10 → 6 Gruppen',
      title: 'Weniger, aber schärfere Gruppen',
      detail:
        'Zehn alte Lebensstile wachsen bis 2035 zu sechs klaren Gruppen zusammen.',
      accent: '#f7f8f8',
    },
    {
      metric: 'Z-Achse · 0–100',
      title: 'Neue Höhe: Krisenschutz',
      detail:
        'Bildung, Erspartes und KI-Wissen entscheiden, wie sicher du durch Krisen kommst.',
      accent: '#7BE0B8',
    },
    {
      metric: '24 % Senioren',
      title: 'Viele neue Rentner',
      detail:
        'Weil alle Babyboomer in Rente gehen, werden ältere Menschen zur größten Gruppe.',
      accent: '#C4B0FC',
    },
  ],
  stageEyebrow: '02 · Interaktives 3D-Modell · 2026 vs. 2035',
  stageHeadline: 'Das schwebende 3D-SINUS-Modell',
  stageDescription:
    'Drehe das 3D-Modell und vergleiche die 10 Gruppen von 2026 mit den 6 Gruppen 2035.',
  stageMode2026Label: '2026: Bisher (10 Gruppen)',
  stageMode2035Label: '2035: Neu in 3D (6 Gruppen)',
  stageAxisKeyX: 'Tradition ↔ Offen für Neues (Öko/Tech)',
  stageAxisKeyY: 'Wenig Geld ↔ Viel Geld & Bildung',
  stageAxisKeyZ: 'Krisenresilienz (0–100: KI-Job, Polster, Energie)',
  gridEyebrow: '03 · Die sechs Gruppen 2035 im Überblick',
  gridHeadline: 'Die 6 Gruppen im Detail',
  gridDescription:
    'Alle sechs Gruppen 2035 auf einen Blick – Details lassen sich pro Karte aufklappen.',
  flowHeadline:
    'Aufteilung & Zusammenschluss: 10 (2026) → 6 (2035)',
  flowDescription:
    'Klicke eine 2026-Gruppe für die Aufspaltung an – oder eine neue 2035-Gruppe für Vergleichsbalken, Erklärung & Quellen.',
};

const DEFAULT_AXIS_LABELS: AxisLabelSpec[] = AXIS_LABELS.map((item) => ({
  ...item,
  worldPos: { ...item.worldPos },
}));

// Match exact 3D placard defaults used by SinusSceneManager
DEFAULT_AXIS_LABELS[0] = {
  ...DEFAULT_AXIS_LABELS[0],
  text: '← Tradition & Bewahrung',
  subtext: 'Sicherheit · Gewohntes',
  worldPos: { x: -6.6, y: 1.22, z: 7.95 },
};
DEFAULT_AXIS_LABELS[1] = {
  ...DEFAULT_AXIS_LABELS[1],
  text: 'X · Werte & Einstellung',
  subtext: 'Mitte',
  worldPos: { x: 0.0, y: 1.22, z: 8.05 },
};
DEFAULT_AXIS_LABELS[2] = {
  ...DEFAULT_AXIS_LABELS[2],
  text: 'Offen für Neues · Öko/Tech →',
  subtext: 'Wandel',
  worldPos: { x: 6.6, y: 1.22, z: 7.95 },
};
DEFAULT_AXIS_LABELS[3] = {
  ...DEFAULT_AXIS_LABELS[3],
  text: 'Wenig Geld / Untere Schicht',
  subtext: 'Kaum Rücklagen',
  worldPos: { x: -10.35, y: 1.22, z: 5.1 },
};
DEFAULT_AXIS_LABELS[4] = {
  ...DEFAULT_AXIS_LABELS[4],
  text: 'Y · Geld & Bildung',
  subtext: 'Mittlere Schicht',
  worldPos: { x: -10.35, y: 1.22, z: 0.0 },
};
DEFAULT_AXIS_LABELS[5] = {
  ...DEFAULT_AXIS_LABELS[5],
  text: 'Viel Geld / Oberschicht',
  subtext: 'Wohlstand · Abschlüsse',
  worldPos: { x: -10.35, y: 1.22, z: -5.1 },
};
DEFAULT_AXIS_LABELS[6] = {
  ...DEFAULT_AXIS_LABELS[6],
  text: 'Z · Krisenresilienz 2035',
  subtext: 'Job · Polster · Energie',
  worldPos: { x: 9.2, y: 8.5, z: -5.8 },
};

const DEFAULT_TRANSFORMATION: TransformationSectionData = {
  sectionId: 'transformation',
  eyebrow: '03 · Kurz erklärt · Von 2D nach 3D',
  headline: 'Warum aus einer flachen 2D-Karte ein 3D-Modell wird',
  description:
    'Das alte 2D-Modell zeigt nur Geld und Werte. Die neue Höhe (Z-Achse) zeigt zusätzlich, wie gut eine Gruppe gegen Krisen geschützt ist – also bei KI-Wandel, Miete, Heizkosten und Weiterbildung.',
  arguments: TRANSFORMATION_ARGUMENTS.map((a) => ({ ...a })),
  calcEyebrow: 'Kurz nachgerechnet · Anteile 2035',
  calcHeadline: 'Wie kommen die Prozentzahlen 2035 zustande?',
  calcSteps: [
    {
      number: '01',
      color: '#C4B0FC',
      title: 'Viele neue Rentner (Destatis 2025)',
      delta: '17 % → 24 %',
      summary:
        'Alle Babyboomer gehen in Rente – fast jede vierte Person ist 2035 über 67 Jahre alt (→ 24 % Traditionelle Senioren).',
    },
    {
      number: '02',
      color: '#F8D07A',
      title: 'KI im Job & kleinere Mitte (IAB 5/2024)',
      delta: '24 % → 15 %',
      summary:
        'Bei 38 % der Jobs übernimmt Technik viele Aufgaben. Manche steigen mit KI auf, andere gehen in Rente oder rutschen ab (→ 15 % Erodierte Mitte).',
    },
    {
      number: '03',
      color: '#F99CA8',
      title: 'Teure Mieten & Heizkosten (Destatis / DIW)',
      delta: '14 % → 16 %',
      summary:
        '16,1 % gelten als armutsgefährdet; ärmere Mieter zahlen oft 36 % für die Wohnung. Das zieht weitere 2 % nach unten (→ 16 % Prekariat).',
    },
    {
      number: '04',
      color: '#7BE0B8',
      title: 'Stabile Gruppen oben (Bundesbank / Mikrozensus)',
      delta: '16 % · 15 % · 14 %',
      summary:
        'Viel Erspartes (reichste 10 % besitzen >54 %) und hohe Abschlüsse halten Tech-Öko Avantgarde, Digital-Adaptives Milieu und Konservativ-Etablierte stabil (45 % gesamt).',
    },
  ],
  compHeadline: 'Vergleich: SINUS 2026 vs. 2035',
  compDescription:
    'Was sich an Achsen, Gruppen und Abständen verändert.',
  comparisonRows: COMPARISON_ROWS.map((r) => ({ ...r })),
};

const DEFAULT_DISTRIBUTION: DistributionSectionData = {
  sectionId: 'distribution',
  eyebrow: '01 · Prozente & Quellen · 2026 → 2035',
  headline: 'Warum genau diese Prozente? Die 6 Gruppen erklärt',
  description:
    'Startpunkt sind die 10 Gruppen von 2026 (100 %). Babyboomer-Rente, KI und teure Mieten verschieben die Anteile bis 2035. Klicke bei jedem Balken auf „Erklärung & Quellen“.',
  distCompareHeadline: 'Anteile 2026 vs. 2035 im Vergleich',
  distCompareSubtitle:
    'Der weiße Strich zeigt den Startwert 2026',
  ledgerFooterLabel: 'Gesamtrechnung 2035',
  causalShifts: [
    {
      number: '01',
      tag: 'Bevölkerung · Destatis (2025)',
      question: 'Warum wächst die Gruppe „Traditionelle Senioren-Mehrheit“ auf 24 %?',
      transition: '17 % → 24 %',
      delta: '+7 %',
      trend: 'up',
      accentColor: '#C4B0FC',
      baseline2026:
        '2026 bilden Menschen aus dem Traditionellen Milieu und ältere Nostalgisch-Bürgerliche den Kern der Ruheständler, während die geburtenstarken Jahrgänge noch überwiegend im Beruf stehen.',
      developmentLabel: 'Warum sie bis 2035 zur größten Gruppe werden',
      development2035:
        'Bis 2035 gehen alle Babyboomer (1955–1969) in Rente, sodass laut Destatis fast jede vierte Person 67 Jahre oder älter ist. Mit dem Ende des Berufslebens sinkt bei vielen das laufende Einkommen, und sichere Renten sowie bezahlbare Pflege werden wichtiger als Karriere oder Experimente. Deshalb rücken auch ältere Teile der Mitte und der Postmateriellen in diese ruhigere Mehrheit nach.',
    },
    {
      number: '02',
      tag: 'Arbeitsmarkt & KI · IAB (2024)',
      question: 'Warum schrumpft die Gruppe „Erodierte Mitte“ von 24 % auf 15 %?',
      transition: '24 % → 15 %',
      delta: '−9 %',
      trend: 'down',
      accentColor: '#F8D07A',
      baseline2026:
        '2026 teilen sich die breite Mitte sowie Teile der Nostalgisch-Bürgerlichen und benachbarter Gruppen noch einen stabilen mittleren Lebensstandard.',
      developmentLabel: 'Warum sich die frühere Mitte aufteilt',
      development2035:
        'Die frühere Mitte wird gleich von zwei Seiten auseinandergezogen: Viele ältere Beschäftigte wechseln in Rente, während KI-Programme laut IAB immer mehr einfache Büro- und Sachbearbeiterjobs übernehmen. Wer sich rechtzeitig auf KI und Technik spezialisiert, steigt beruflich auf – wer dagegen bei hohen Mieten und Alltagspreisen den Anschluss verliert, rutscht ab. Übrig bleibt eine deutlich kleinere, verunsicherte Rest-Mitte.',
    },
    {
      number: '03',
      tag: 'Armut & Miete · Destatis / DIW / Böckler',
      question: 'Warum wächst die Gruppe „Digital- & Klima-Prekariat“ auf 16 %?',
      transition: '14 % → 16 %',
      delta: '+2 %',
      trend: 'up',
      accentColor: '#F99CA8',
      baseline2026:
        '2026 gehören hierzu vor allem Menschen aus dem Prekären Milieu sowie Teile der Konsum-Hedonistischen ohne finanzielle Rücklagen.',
      developmentLabel: 'Warum immer mehr Menschen abrutschen',
      development2035:
        'Bei niedrigen Löhnen in Schicht- oder Servicejobs reicht das Geld schon heute kaum bis zum Monatsende, sodass für Notfälle kein Polster entsteht. Steigende Mieten, hohe Strompreise und der neue CO₂-Preis ab 2027 treffen vor allem Bewohner älterer, schlecht gedämmter Mietwohnungen ungebremst. Wer ohne Rücklagen den Job verliert oder diese Fixkosten nicht mehr zahlen kann, rutscht aus der unteren Mitte hierher ab.',
    },
    {
      number: '04',
      tag: 'Bildung, KI & Geld · Destatis / IAB / Bundesbank',
      question:
        'Warum bleiben die drei oberen Gruppen bei 16 %, 15 % und 14 % (45 %)?',
      transition: '16 % + 15 % + 14 %',
      delta: '45 % gesamt',
      trend: 'merge',
      accentColor: '#7BE0B8',
      subGroups: [
        {
          milieuId: 'avantgarde',
          name: 'Tech-Ökologische Avantgarde',
          share: '16 %',
          color: '#7BE0B8',
          text: 'Diese Gruppe verbindet hohe Bildungsabschlüsse mit Zukunftsfeldern wie KI und Klimaschutz, was laut Destatis auch bei Krisen für sehr stabile Gehälter sorgt. Zwar gehen ältere Jahrgänge bis 2035 in Rente, doch gleichzeitig rücken gut ausgebildete Fachkräfte und Gründer aus dem Technik- und Umweltbereich nach. Weil viele in eigenen, modern sanierten Wohnungen leben, treffen sie hohe Mieten und Energiepreise kaum.',
        },
        {
          milieuId: 'digital_adaptiv',
          name: 'Digital-Adaptives Leistungs-Milieu',
          share: '15 %',
          color: '#7CE2F2',
          text: 'Betriebe suchen laut IAB dringend Beschäftigte, die KI-Tools, Software oder moderne Klimatechnik im Alltag sicher anwenden können. Wer aus der klassischen Mitte konsequent dazulernt und sich weiterbildet, wird deutlich besser bezahlt und steigt beruflich auf. Genau dieser stetige Zuzug qualifizierter Aufsteiger lässt die Gruppe bis 2035 spürbar wachsen.',
        },
        {
          milieuId: 'konservativ',
          name: 'Konservativ-Etablierte Besitzstandswahrer',
          share: '14 %',
          color: '#93C0FC',
          text: 'Hohe Ersparnisse, Firmenanteile und eigene Immobilien wirken laut Bundesbank wie ein starker Schutzschild gegen Inflation und Wirtschaftskrisen. Wohlhabende Familien sichern ihren Besitzstand über Generationen ab, sodass die Gruppe kaum schrumpft. Gleichzeitig bleibt sie durch hohe Einstiegshürden beim Vermögen fast unverändert bei ihrem Anteil.',
        },
      ],
    },
  ],
};

const DEFAULT_SELF_TEST: SelfTestSectionData = {
  sectionId: 'self_test',
  eyebrow: '04 · Selbsttest & Klassen-Umfrage',
  headline: 'Selbsttest: Wo stehst du 2035?',
  description:
    'Finde in 10 kurzen Fragen heraus, wo du im 3D-Modell stehst – oder starte eine Live-Umfrage für die Klasse per QR-Code.',
  scaleOptions: [
    { value: 1, label: 'Stimme gar nicht zu', shortLabel: 'Gar nicht' },
    { value: 2, label: 'Stimme eher nicht zu', shortLabel: 'Eher nicht' },
    { value: 3, label: 'Teils / teils', shortLabel: 'Teils / teils' },
    { value: 4, label: 'Stimme eher zu', shortLabel: 'Eher zu' },
    { value: 5, label: 'Stimme voll zu', shortLabel: 'Voll zu' },
  ],
  questions: [
    {
      id: 1,
      dimension: 'X',
      dimensionLabel: 'X · Werte & Einstellung',
      inverted: false,
      text: 'Für Klimaschutz verzichte ich im Alltag auch mal auf Neues oder ändere mein Kaufverhalten.',
    },
    {
      id: 2,
      dimension: 'X',
      dimensionLabel: 'X · Werte & Einstellung',
      inverted: true,
      text: 'Tradition und Sicherheit sind mir wichtiger als schnelle Experimente.',
    },
    {
      id: 3,
      dimension: 'X',
      dimensionLabel: 'X · Werte & Einstellung',
      inverted: false,
      text: 'Verschiedene Lebensweisen und Vielfalt machen unsere Gesellschaft stärker.',
    },
    {
      id: 4,
      dimension: 'Y',
      dimensionLabel: 'Y · Geld & Bildung',
      inverted: false,
      text: 'Ich plane einen guten Abschluss (z. B. Abi, Studium oder Meister) und ein hohes Einkommen.',
    },
    {
      id: 5,
      dimension: 'Y',
      dimensionLabel: 'Y · Geld & Bildung',
      inverted: false,
      text: 'Sparen, Geld anlegen oder irgendwann etwas Eigenes zu besitzen ist mir wichtig.',
    },
    {
      id: 6,
      dimension: 'Y',
      dimensionLabel: 'Y · Geld & Bildung',
      inverted: true,
      text: 'Hohe Mieten, Energie- und Lebensmittelpreise machen mir oder meiner Familie im Alltag zu schaffen.',
    },
    {
      id: 7,
      dimension: 'Z',
      dimensionLabel: 'Z · Krisenschutz 2035',
      inverted: false,
      text: 'Ich nutze KI und digitale Tools regelmäßig, um beim Lernen oder Arbeiten schneller voranzukommen.',
    },
    {
      id: 8,
      dimension: 'Z',
      dimensionLabel: 'Z · Krisenschutz 2035',
      inverted: false,
      text: 'Meinen Wunschberuf kann KI kaum ersetzen – oder ich steuere selbst digitale Systeme.',
    },
    {
      id: 9,
      dimension: 'Z',
      dimensionLabel: 'Z · Krisenschutz 2035',
      inverted: false,
      text: 'Ich arbeite mich schnell in neue Technik ein und sehe Veränderungen als Chance.',
    },
    {
      id: 10,
      dimension: 'Z',
      dimensionLabel: 'Z · Krisenschutz 2035',
      inverted: true,
      text: 'Bei Wirtschaftskrisen oder Jobwandel hätte ich Angst, finanziell abzurutschen.',
    },
  ],
  idealCoords: {
    avantgarde: { x: 88, y: 88, z: 92 },
    konservativ: { x: 22, y: 85, z: 58 },
    digital_adaptiv: { x: 75, y: 60, z: 80 },
    erodierte_mitte: { x: 48, y: 48, z: 32 },
    senioren: { x: 18, y: 42, z: 22 },
    prekariat: { x: 35, y: 15, z: 12 },
  },
  secondSentences: {
    avantgarde:
      'Du gestaltest Technik- und Klimawandel aktiv mit und profitierst oft direkt davon.',
    konservativ:
      'Erspartes und Sicherheit schützen dich, während du schnellem Wandel eher vorsichtig begegnest.',
    digital_adaptiv:
      'Weil du schnell lernst und Technik sicher nutzt, hast du beruflich starke Aufstiegschancen.',
    erodierte_mitte:
      'Du stehst zwischen Modernisierung, hohen Alltagspreisen und der Sorge vor Abstieg.',
    senioren:
      'Sicherheit und Verlässlichkeit sind dir deutlich wichtiger als schnelle digitale Experimente.',
    prekariat:
      'Hohe Mieten und Alltagspreise bei wenig Rücklagen machen dich im Modell besonders verletzlich.',
  },
};

export function createDefaultSiteContent(): SiteContentState {
  return {
    meta: structuredClone(DEFAULT_META),
    milieus_2035: {
      sectionId: 'milieus_2035',
      milieus: structuredClone(MILIEUS),
    },
    milieus_2026: {
      sectionId: 'milieus_2026',
      classicMilieus: structuredClone(CLASSIC_MILIEUS_2026),
    },
    axes_rifts: {
      sectionId: 'axes_rifts',
      axisLabels: structuredClone(DEFAULT_AXIS_LABELS),
      riftLines: structuredClone(RIFT_LINES),
    },
    transformation: structuredClone(DEFAULT_TRANSFORMATION),
    distribution: structuredClone(DEFAULT_DISTRIBUTION),
    self_test: structuredClone(DEFAULT_SELF_TEST),
  };
}

export const DEFAULT_SITE_CONTENT: SiteContentState = createDefaultSiteContent();

// ---------------------------------------------------------------------------
// Defensive Sanitization & Payload Bounding (aligned with firebase-blueprint)
// ---------------------------------------------------------------------------
function clampStr(val: unknown, fallback: string, maxLen: number): string {
  const s = typeof val === 'string' ? val.trim() : '';
  return (s.length > 0 ? s : fallback).slice(0, maxLen);
}

function clampOptionalStr(val: unknown, maxLen: number): string | undefined {
  if (typeof val !== 'string') return undefined;
  const s = val.trim().slice(0, maxLen);
  return s.length > 0 ? s : undefined;
}

function clampNum(val: unknown, fallback: number, min: number, max: number): number {
  const n = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.round(Math.min(max, Math.max(min, n)) * 100) / 100;
}

function clampColor(val: unknown, fallback: string): string {
  if (typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val.trim())) {
    return val.trim().toLowerCase();
  }
  return fallback;
}

function clampAnchorHref(val: unknown, fallback: string): string {
  if (typeof val === 'string' && /^#[a-z0-9-]+$/.test(val.trim())) {
    return val.trim().slice(0, 60);
  }
  return fallback;
}

const VALID_SHAPES = new Set<ShapeVariant>([
  'tower_triangle',
  'block_rectangle',
  'slender_pillar',
  'fractured_shards',
  'broad_plateau',
  'flat_slab',
]);

export function sanitizeSectionData<K extends ContentSectionId>(
  sectionId: K,
  raw: SiteContentState[K],
): SiteContentState[K] {
  const defaults = createDefaultSiteContent();

  switch (sectionId) {
    case 'meta': {
      const d = defaults.meta;
      const input = raw as SiteMetaSection;
      const sanitized: SiteMetaSection = {
        sectionId: 'meta',
        navBrand: clampStr(input.navBrand, d.navBrand, 60),
        navLinks: (Array.isArray(input.navLinks) && input.navLinks.length > 0
          ? input.navLinks
          : d.navLinks
        )
          .slice(0, 8)
          .map((link, idx) => {
            const def = d.navLinks[idx] ?? d.navLinks[0];
            return {
              href: clampAnchorHref(link?.href, def.href),
              label: clampStr(link?.label, def.label, 60),
            };
          }),
        navCtaLabel: clampStr(input.navCtaLabel, d.navCtaLabel, 60),
        footerLeft: clampStr(input.footerLeft, d.footerLeft, 180),
        footerRight: clampStr(input.footerRight, d.footerRight, 180),
        heroEyebrow: clampStr(input.heroEyebrow, d.heroEyebrow, 180),
        heroHeadline: clampStr(input.heroHeadline, d.heroHeadline, 240),
        heroLead: clampStr(input.heroLead, d.heroLead, 600),
        heroExploreBtn: clampStr(input.heroExploreBtn, d.heroExploreBtn, 80),
        heroSelftestBtn: clampStr(input.heroSelftestBtn, d.heroSelftestBtn, 80),
        heroShiftsBarTitle: clampStr(input.heroShiftsBarTitle, d.heroShiftsBarTitle, 140),
        heroShiftsBarTag: clampStr(input.heroShiftsBarTag, d.heroShiftsBarTag, 80),
        heroScrollCue: clampStr(input.heroScrollCue, d.heroScrollCue, 140),
        heroShifts: (Array.isArray(input.heroShifts) && input.heroShifts.length > 0
          ? input.heroShifts
          : d.heroShifts
        )
          .slice(0, 6)
          .map((item, idx) => {
            const def = d.heroShifts[idx] ?? d.heroShifts[0];
            return {
              metric: clampStr(item?.metric, def.metric, 60),
              title: clampStr(item?.title, def.title, 120),
              detail: clampStr(item?.detail, def.detail, 300),
              accent: clampColor(item?.accent, def.accent),
            };
          }),
        stageEyebrow: clampStr(input.stageEyebrow, d.stageEyebrow, 180),
        stageHeadline: clampStr(input.stageHeadline, d.stageHeadline, 240),
        stageDescription: clampStr(input.stageDescription, d.stageDescription, 600),
        stageMode2026Label: clampStr(input.stageMode2026Label, d.stageMode2026Label, 80),
        stageMode2035Label: clampStr(input.stageMode2035Label, d.stageMode2035Label, 80),
        stageAxisKeyX: clampStr(input.stageAxisKeyX, d.stageAxisKeyX, 140),
        stageAxisKeyY: clampStr(input.stageAxisKeyY, d.stageAxisKeyY, 140),
        stageAxisKeyZ: clampStr(input.stageAxisKeyZ, d.stageAxisKeyZ, 140),
        gridEyebrow: clampStr(input.gridEyebrow, d.gridEyebrow, 180),
        gridHeadline: clampStr(input.gridHeadline, d.gridHeadline, 240),
        gridDescription: clampStr(input.gridDescription, d.gridDescription, 600),
        flowHeadline: clampStr(
          input.flowHeadline,
          d.flowHeadline ?? 'Aufspaltung & Verschmelzung',
          240,
        ),
        flowDescription: clampStr(
          input.flowDescription,
          d.flowDescription ?? '',
          600,
        ),
      };
      return sanitized as SiteContentState[K];
    }

    case 'milieus_2035': {
      const defList = defaults.milieus_2035.milieus;
      const input = raw as Milieus2035Section;
      const list = defList.map((def) => {
        const found = Array.isArray(input.milieus)
          ? input.milieus.find((m) => m?.id === def.id)
          : undefined;
        const src = found ?? def;
        return {
          id: def.id,
          name: clampStr(src.name, def.name, 160),
          shortName: clampStr(src.shortName, def.shortName, 80),
          badge2035: clampStr(src.badge2035, def.badge2035, 80),
          colorHex: clampColor(src.colorHex, def.colorHex),
          emissiveHex: clampColor(src.emissiveHex, def.emissiveHex),
          share2035: clampNum(src.share2035, def.share2035, 0, 100),
          share2026: clampNum(src.share2026, def.share2026, 0, 100),
          pos2035: {
            x: clampNum(src.pos2035?.x, def.pos2035.x, -10, 10),
            z: clampNum(src.pos2035?.z, def.pos2035.z, -8, 8),
          },
          pos2026: {
            x: clampNum(src.pos2026?.x, def.pos2026.x, -10, 10),
            z: clampNum(src.pos2026?.z, def.pos2026.z, -8, 8),
          },
          elevation2035: clampNum(src.elevation2035, def.elevation2035, 0.2, 8.5),
          scale2035: clampNum(src.scale2035, def.scale2035, 0.5, 1.8),
          footprintRadius: clampNum(src.footprintRadius, def.footprintRadius, 0.8, 4.2),
          shapeVariant: VALID_SHAPES.has(src.shapeVariant)
            ? src.shapeVariant
            : def.shapeVariant,
          socialLayerLabel: clampStr(src.socialLayerLabel, def.socialLayerLabel, 180),
          valueOrientationLabel: clampStr(
            src.valueOrientationLabel,
            def.valueOrientationLabel,
            180,
          ),
          resilienceScore: Math.round(
            clampNum(src.resilienceScore, def.resilienceScore, 0, 100),
          ),
          resilienceRatingLabel: clampStr(
            src.resilienceRatingLabel,
            def.resilienceRatingLabel,
            80,
          ),
          originFrom2026: clampStr(src.originFrom2026, def.originFrom2026, 400),
          causalChainSummary: clampStr(
            src.causalChainSummary,
            def.causalChainSummary,
            600,
          ),
          detailedProfile: clampStr(src.detailedProfile, def.detailedProfile, 1200),
          resilienceMechanism: clampStr(
            src.resilienceMechanism,
            def.resilienceMechanism,
            1200,
          ),
          everydayExamples: clampStr(src.everydayExamples, def.everydayExamples, 600),
          causalChain: (Array.isArray(src.causalChain) && src.causalChain.length > 0
            ? src.causalChain
            : def.causalChain
          )
            .slice(0, 6)
            .map((step, i) => clampStr(step, def.causalChain[i] ?? 'Schritt', 400)),
          keyDrivers: (Array.isArray(src.keyDrivers) && src.keyDrivers.length > 0
            ? src.keyDrivers
            : def.keyDrivers
          )
            .slice(0, 6)
            .map((drv, i) => clampStr(drv, def.keyDrivers[i] ?? 'Treiber', 200)),
          conflictLine: clampStr(src.conflictLine, def.conflictLine, 500),
          ...(clampOptionalStr(src.mergeSummary, 800)
            ? { mergeSummary: clampOptionalStr(src.mergeSummary, 800) }
            : {}),
        };
      });
      return {
        sectionId: 'milieus_2035',
        milieus: list,
      } as SiteContentState[K];
    }

    case 'milieus_2026': {
      const defList = defaults.milieus_2026.classicMilieus;
      const input = raw as Milieus2026Section;
      const list = defList.map((def) => {
        const found = Array.isArray(input.classicMilieus)
          ? input.classicMilieus.find((m) => m?.id === def.id)
          : undefined;
        const src = found ?? def;
        return {
          id: def.id,
          name: clampStr(src.name, def.name, 160),
          shortName: clampStr(src.shortName, def.shortName, 80),
          share2026: clampNum(src.share2026, def.share2026, 0, 100),
          colorHex: clampColor(src.colorHex, def.colorHex),
          pos: {
            x: clampNum(src.pos?.x, def.pos.x, -10, 10),
            z: clampNum(src.pos?.z, def.pos.z, -8, 8),
          },
          radiusX: clampNum(src.radiusX, def.radiusX, 0.8, 5),
          radiusZ: clampNum(src.radiusZ, def.radiusZ, 0.8, 5),
          rotationY: clampNum(src.rotationY, def.rotationY, -3.14, 3.14),
          layerOffset: clampNum(src.layerOffset, def.layerOffset, 0.01, 0.5),
          socialLayer: clampStr(src.socialLayer, def.socialLayer, 140),
          valueOrientation: clampStr(src.valueOrientation, def.valueOrientation, 140),
          description: clampStr(src.description, def.description, 800),
          evolvesInto: clampStr(src.evolvesInto, def.evolvesInto, 500),
          ...(clampOptionalStr(src.splitSummary, 800)
            ? { splitSummary: clampOptionalStr(src.splitSummary, 800) }
            : {}),
        };
      });
      return {
        sectionId: 'milieus_2026',
        classicMilieus: list,
      } as SiteContentState[K];
    }

    case 'axes_rifts': {
      const def = defaults.axes_rifts;
      const input = raw as AxesRiftsSection;
      const axisLabels = (Array.isArray(input.axisLabels) && input.axisLabels.length > 0
        ? input.axisLabels
        : def.axisLabels
      )
        .slice(0, 12)
        .map((ax, idx) => {
          const d = def.axisLabels[idx] ?? def.axisLabels[0];
          const axisVal = ax?.axis === 'X' || ax?.axis === 'Y' || ax?.axis === 'Z' ? ax.axis : d.axis;
          const sub = clampOptionalStr(ax?.subtext, 100);
          return {
            id: clampStr(ax?.id, d.id, 60),
            axis: axisVal,
            text: clampStr(ax?.text, d.text, 120),
            ...(sub ? { subtext: sub } : {}),
            worldPos: {
              x: clampNum(ax?.worldPos?.x, d.worldPos.x, -15, 15),
              y: clampNum(ax?.worldPos?.y, d.worldPos.y, 0, 12),
              z: clampNum(ax?.worldPos?.z, d.worldPos.z, -12, 12),
            },
            accentColor: clampColor(ax?.accentColor, d.accentColor),
          };
        });

      const riftLines = (Array.isArray(input.riftLines) && input.riftLines.length > 0
        ? input.riftLines
        : def.riftLines
      )
        .slice(0, 12)
        .map((r, idx) => {
          const d = def.riftLines[idx] ?? def.riftLines[0];
          const pts =
            Array.isArray(r?.points) && r.points.length >= 2
              ? r.points.slice(0, 12).map((p, pi) => {
                  const dp = d.points[pi] ?? d.points[0];
                  return {
                    x: clampNum(p?.x, dp.x, -12, 12),
                    z: clampNum(p?.z, dp.z, -10, 10),
                  };
                })
              : d.points;
          return {
            id: clampStr(r?.id, d.id, 60),
            label: clampStr(r?.label, d.label, 120),
            points: pts,
          };
        });

      return {
        sectionId: 'axes_rifts',
        axisLabels,
        riftLines,
      } as SiteContentState[K];
    }

    case 'transformation': {
      const def = defaults.transformation;
      const input = raw as TransformationSectionData;
      return {
        sectionId: 'transformation',
        eyebrow: clampStr(input.eyebrow, def.eyebrow, 180),
        headline: clampStr(input.headline, def.headline, 240),
        description: clampStr(input.description, def.description, 600),
        arguments: (Array.isArray(input.arguments) && input.arguments.length > 0
          ? input.arguments
          : def.arguments
        )
          .slice(0, 6)
          .map((arg, idx) => {
            const d = def.arguments[idx] ?? def.arguments[0];
            return {
              number: clampStr(arg?.number, d.number, 16),
              title: clampStr(arg?.title, d.title, 200),
              body: clampStr(arg?.body, d.body, 900),
            };
          }),
        calcEyebrow: clampStr(input.calcEyebrow, def.calcEyebrow, 180),
        calcHeadline: clampStr(input.calcHeadline, def.calcHeadline, 240),
        calcSteps: (Array.isArray(input.calcSteps) && input.calcSteps.length > 0
          ? input.calcSteps
          : def.calcSteps
        )
          .slice(0, 8)
          .map((st, idx) => {
            const d = def.calcSteps[idx] ?? def.calcSteps[0];
            return {
              number: clampStr(st?.number, d.number, 16),
              color: clampColor(st?.color, d.color),
              title: clampStr(st?.title, d.title, 160),
              delta: clampStr(st?.delta, d.delta, 60),
              summary: clampStr(st?.summary, d.summary, 500),
            };
          }),
        compHeadline: clampStr(input.compHeadline, def.compHeadline, 240),
        compDescription: clampStr(input.compDescription, def.compDescription, 400),
        comparisonRows: (Array.isArray(input.comparisonRows) && input.comparisonRows.length > 0
          ? input.comparisonRows
          : def.comparisonRows
        )
          .slice(0, 12)
          .map((row, idx) => {
            const d = def.comparisonRows[idx] ?? def.comparisonRows[0];
            return {
              criterion: clampStr(row?.criterion, d.criterion, 160),
              model2026: clampStr(row?.model2026, d.model2026, 300),
              model2035: clampStr(row?.model2035, d.model2035, 300),
            };
          }),
      } as SiteContentState[K];
    }

    case 'distribution': {
      const def = defaults.distribution;
      const input = raw as DistributionSectionData;
      const sanitizedFlowTransitions: Record<string, FlowTransitionOverride> = {};
      if (input.flowTransitions && typeof input.flowTransitions === 'object') {
        for (const [key, val] of Object.entries(input.flowTransitions).slice(0, 32)) {
          if (!/^[a-z0-9_]+->[a-z0-9_]+$/.test(key) || !val || typeof val !== 'object') {
            continue;
          }
          const splitReason = clampOptionalStr(val.splitReason, 600);
          const mergeReason = clampOptionalStr(val.mergeReason, 600);
          if (splitReason || mergeReason) {
            sanitizedFlowTransitions[key] = {
              splitReason: splitReason ?? '',
              mergeReason: mergeReason ?? '',
            };
          }
        }
      }

      return {
        sectionId: 'distribution',
        eyebrow: clampStr(input.eyebrow, def.eyebrow, 180),
        headline: clampStr(input.headline, def.headline, 240),
        description: clampStr(input.description, def.description, 600),
        distCompareHeadline: clampStr(
          input.distCompareHeadline,
          def.distCompareHeadline ?? 'Prozentverteilung 2026 vs. 2035 im Direktvergleich',
          240,
        ),
        distCompareSubtitle: clampStr(
          input.distCompareSubtitle,
          def.distCompareSubtitle ?? 'Gemeinsame Skala bis zum Höchstwert – Markierungsstrich zeigt den Stand 2026',
          400,
        ),
        ledgerFooterLabel: clampStr(input.ledgerFooterLabel, def.ledgerFooterLabel, 180),
        ...(Object.keys(sanitizedFlowTransitions).length > 0
          ? { flowTransitions: sanitizedFlowTransitions }
          : {}),
        causalShifts: (Array.isArray(input.causalShifts) && input.causalShifts.length > 0
          ? input.causalShifts
          : def.causalShifts
        )
          .slice(0, 8)
          .map((sh, idx) => {
            const d = def.causalShifts[idx] ?? def.causalShifts[0];
            const trendVal =
              sh?.trend === 'up' || sh?.trend === 'down' || sh?.trend === 'merge'
                ? sh.trend
                : d.trend;
            const out: EditableCausalShift = {
              number: clampStr(sh?.number, d.number, 16),
              tag: clampStr(sh?.tag, d.tag, 100),
              question: clampStr(sh?.question, d.question, 240),
              transition: clampStr(sh?.transition, d.transition, 80),
              delta: clampStr(sh?.delta, d.delta, 60),
              trend: trendVal,
              accentColor: clampColor(sh?.accentColor, d.accentColor),
            };
            if (Array.isArray(sh?.subGroups) && sh.subGroups.length > 0) {
              out.subGroups = sh.subGroups.slice(0, 6).map((sg, si) => {
                const dsg = d.subGroups?.[si] ?? {
                  milieuId: 'avantgarde' as MilieuId,
                  name: 'Gruppe',
                  share: '15 %',
                  color: '#10b981',
                  text: 'Beschreibung',
                };
                return {
                  milieuId: VALID_MILIEU_ID_LIST.includes(sg?.milieuId)
                    ? sg.milieuId
                    : dsg.milieuId,
                  name: clampStr(sg?.name, dsg.name, 140),
                  share: clampStr(sg?.share, dsg.share, 32),
                  color: clampColor(sg?.color, dsg.color),
                  text: clampStr(sg?.text, dsg.text, 600),
                };
              });
            } else {
              out.baseline2026 = clampStr(
                sh?.baseline2026,
                d.baseline2026 ?? 'Ausgangslage 2026',
                400,
              );
              out.developmentLabel = clampStr(
                sh?.developmentLabel,
                d.developmentLabel ?? 'Entwicklung bis 2035',
                120,
              );
              out.development2035 = clampStr(
                sh?.development2035,
                d.development2035 ?? 'Entwicklung bis 2035',
                900,
              );
            }
            return out;
          }),
      } as SiteContentState[K];
    }

    case 'self_test': {
      const def = defaults.self_test;
      const input = raw as SelfTestSectionData;
      const scaleOptions = def.scaleOptions.map((dOpt, idx) => {
        const src = Array.isArray(input.scaleOptions)
          ? input.scaleOptions[idx] ?? dOpt
          : dOpt;
        return {
          value: dOpt.value,
          label: clampStr(src.label, dOpt.label, 80),
          shortLabel: clampStr(src.shortLabel, dOpt.shortLabel, 40),
        };
      });

      const questions = def.questions.map((dq, idx) => {
        const src = Array.isArray(input.questions)
          ? input.questions[idx] ?? dq
          : dq;
        const dim =
          src.dimension === 'X' || src.dimension === 'Y' || src.dimension === 'Z'
            ? src.dimension
            : dq.dimension;
        return {
          id: dq.id,
          dimension: dim,
          dimensionLabel: clampStr(src.dimensionLabel, dq.dimensionLabel, 120),
          inverted: Boolean(src.inverted),
          text: clampStr(src.text, dq.text, 500),
        };
      });

      const idealCoords = {} as Record<MilieuId, IdealCoordSpec>;
      const secondSentences = {} as Record<MilieuId, string>;
      for (const id of VALID_MILIEU_ID_LIST) {
        const dc = def.idealCoords[id];
        const sc = input.idealCoords?.[id] ?? dc;
        idealCoords[id] = {
          x: Math.round(clampNum(sc.x, dc.x, 0, 100)),
          y: Math.round(clampNum(sc.y, dc.y, 0, 100)),
          z: Math.round(clampNum(sc.z, dc.z, 0, 100)),
        };
        secondSentences[id] = clampStr(
          input.secondSentences?.[id],
          def.secondSentences[id],
          500,
        );
      }

      return {
        sectionId: 'self_test',
        eyebrow: clampStr(input.eyebrow, def.eyebrow, 180),
        headline: clampStr(input.headline, def.headline, 240),
        description: clampStr(input.description, def.description, 600),
        scaleOptions,
        questions,
        idealCoords,
        secondSentences,
      } as SiteContentState[K];
    }
  }
}
