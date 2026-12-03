export type ModelMode = '2026' | '2035';

export type MilieuId =
  | 'avantgarde'
  | 'konservativ'
  | 'digital_adaptiv'
  | 'erodierte_mitte'
  | 'senioren'
  | 'prekariat';

export type ShapeVariant =
  | 'tower_triangle'
  | 'block_rectangle'
  | 'slender_pillar'
  | 'fractured_shards'
  | 'broad_plateau'
  | 'flat_slab';

export interface MilieuSpec {
  id: MilieuId;
  name: string;
  shortName: string;
  badge2035: string;
  colorHex: string;
  emissiveHex: string;
  share2035: number;
  share2026: number;
  /** World coordinates on the floor plane: x = Grundorientierung (-left/+right), z = Soziale Lage (+front/-back) */
  pos2035: { x: number; z: number };
  pos2026: { x: number; z: number };
  /** Floating vertical elevation in Three.js Y units (0..7.5) */
  elevation2035: number;
  /** Base horizontal scale multiplier */
  scale2035: number;
  /** Approximate footprint radius in world units */
  footprintRadius: number;
  shapeVariant: ShapeVariant;
  socialLayerLabel: string;
  valueOrientationLabel: string;
  resilienceScore: number; // 0-100 exact Z value
  resilienceRatingLabel: string;
  originFrom2026: string;
  causalChainSummary: string;
  detailedProfile: string;
  resilienceMechanism: string;
  everydayExamples: string;
  causalChain: string[];
  keyDrivers: string[];
  conflictLine: string;
  mergeSummary?: string;
}

export interface ClassicMilieu2026Spec {
  id: string;
  name: string;
  shortName: string;
  share2026: number;
  colorHex: string;
  pos: { x: number; z: number };
  radiusX: number;
  radiusZ: number;
  rotationY: number;
  layerOffset: number;
  socialLayer: string;
  valueOrientation: string;
  description: string;
  evolvesInto: string;
  splitSummary?: string;
}

export interface AxisLabelSpec {
  id: string;
  axis: 'X' | 'Y' | 'Z';
  text: string;
  subtext?: string;
  worldPos: { x: number; y: number; z: number };
  accentColor: string;
}

export interface RiftLineSpec {
  id: string;
  label: string;
  points: Array<{ x: number; z: number }>;
}

export interface TransformationArgument {
  number: string;
  title: string;
  body: string;
}

export interface ComparisonRow {
  criterion: string;
  model2026: string;
  model2035: string;
}

export const MILIEUS: MilieuSpec[] = [
  {
    id: 'avantgarde',
    name: 'Tech-Ökologische Avantgarde',
    shortName: 'Tech-Öko Avantgarde',
    badge2035: 'Spitzengruppe 2035',
    colorHex: '#7BE0B8',
    emissiveHex: '#4CC99A',
    share2035: 16,
    share2026: 19,
    pos2035: { x: 5.2, z: -4.4 },
    pos2026: { x: 3.4, z: -2.9 },
    elevation2035: 6.9,
    scale2035: 1.0,
    footprintRadius: 2.25,
    shapeVariant: 'tower_triangle',
    socialLayerLabel: 'Oberschicht · Öko & Digital',
    valueOrientationLabel: 'Neuorientierung & Transformation (Öko / Digital)',
    resilienceScore: 92,
    resilienceRatingLabel: 'Sehr hoch (92/100)',
    originFrom2026:
      'Postmateriell (9 %), Neo-Ökologisch (5 %) und Expeditiv (2 %).',
    causalChainSummary:
      'Top-Bildung, KI-Jobs und eigene sanierte Immobilien schützen vor Krisen und hohen Energiekosten.',
    detailedProfile:
      'Setzt 2035 in Tech, Forschung und Politik oft den Ton. Hier treffen hohe Gehälter auf Klimaschutz und moderne Technik.',
    resilienceMechanism:
      'KI stärkt ihre Jobs, statt sie zu ersetzen. Solar, Wärmepumpe und Eigentum federn Preissteigerungen ab.',
    everydayExamples:
      'KI-Produktdesignerin, Klimatech-Gründerin, Professor.',
    causalChain: [
      'KI-Wissen und Zukunftsbranchen sichern hohe Gehälter.',
      'Sanierte eigene Wohnungen schützen vor Energiekosten.',
      'Starker Einfluss auf Politik, Trends und Medien.',
    ],
    keyDrivers: [
      'Hohe Gehälter & Geldanlagen',
      'Saniertes Eigentum als Schutz',
      'Einfluss auf Politik & Trends',
    ],
    conflictLine:
      'Streit über Klimakurs und Steuern mit älteren und ärmeren Gruppen.',
  },
  {
    id: 'konservativ',
    name: 'Konservativ-Etablierte Besitzstandswahrer',
    shortName: 'Konservativ-Etablierte',
    badge2035: 'Wohlstand bewahren',
    colorHex: '#93C0FC',
    emissiveHex: '#5E98F2',
    share2035: 14,
    share2026: 14,
    pos2035: { x: -5.2, z: -4.3 },
    pos2026: { x: -3.4, z: -2.8 },
    elevation2035: 4.35,
    scale2035: 1.0,
    footprintRadius: 2.15,
    shapeVariant: 'block_rectangle',
    socialLayerLabel: 'Oberschicht · Bodenständig & sicher',
    valueOrientationLabel: 'Tradition & Bewahrung (Sicherheit / Ordnung)',
    resilienceScore: 58,
    resilienceRatingLabel: 'Mittelhoch (58/100)',
    originFrom2026:
      'Konservativ-Gehoben (11 %) und vermögende Performer (3 %).',
    causalChainSummary:
      'Viel Vermögen und eigene Häuser geben Sicherheit, doch Skepsis gegenüber Wandel bremst die Anpassung.',
    detailedProfile:
      'Wohlhabende Familien und Führungskräfte, denen Verlässlichkeit und Schutz ihres Besitzes am wichtigsten sind.',
    resilienceMechanism:
      'Rücklagen und Immobilien federn Krisen ab. Teure Altbau-Sanierungen drücken die Höhe leicht (58/100).',
    everydayExamples:
      'Mittelständischer Unternehmer, Chefärztin, leitender Jurist.',
    causalChain: [
      'Erspartes und Eigenheime sichern den Wohlstand.',
      'Skepsis bremst Umstieg auf KI und Klimavorgaben.',
      'Wachsende Reibung mit der grünen Spitzengruppe.',
    ],
    keyDrivers: [
      'Eigenheime & Vermögen',
      'Vorsicht bei schnellem Wandel',
      'Fokus auf Ordnung & Besitz',
    ],
    conflictLine:
      'Konflikt über Sanierungspflichten und Vermögenssteuern.',
  },
  {
    id: 'digital_adaptiv',
    name: 'Digital-Adaptives Leistungs-Milieu',
    shortName: 'Digital-Adaptives Milieu',
    badge2035: 'Aufsteiger durch Technik',
    colorHex: '#7CE2F2',
    emissiveHex: '#43C6DC',
    share2035: 15,
    share2026: 12,
    pos2035: { x: 5.3, z: 0.4 },
    pos2026: { x: 3.1, z: -0.2 },
    elevation2035: 6.0,
    scale2035: 1.0,
    footprintRadius: 1.95,
    shapeVariant: 'slender_pillar',
    socialLayerLabel: 'Mittlere bis gehobene Lage · Praxisnah & digital',
    valueOrientationLabel: 'Modernisierung & Transformation (Leistung / Tech)',
    resilienceScore: 80,
    resilienceRatingLabel: 'Hoch (80/100)',
    originFrom2026:
      'Performer (7 %), Expeditiv (5 %) und Aufsteiger aus der Mitte (3 %).',
    causalChainSummary:
      'Wer KI und moderne Technik im Job sicher steuert, steigt beruflich aus der Mitte auf.',
    detailedProfile:
      'Die praktischen Gewinner am Arbeitsmarkt: Leistung, Technik-Können und gute Karrierechancen stehen im Mittelpunkt.',
    resilienceMechanism:
      'Gefragte Fähigkeiten in Software, KI oder Klimatechnik sichern hohe Gehälter und Schutz vor Jobverlust.',
    everydayExamples:
      'Wärmepumpen-Meisterin, Software-Entwickler, Medizintechniker.',
    causalChain: [
      'Sicherer Umgang mit KI steigert den Job-Wert.',
      'Weiterbildung bringt den Aufstieg aus der Mitte.',
      'Hohe Flexibilität schützt vor Arbeitslosigkeit.',
    ],
    keyDrivers: [
      'Fitter Umgang mit KI im Beruf',
      'Gefragte Tech- & Handwerksjobs',
      'Hohe Lernbereitschaft',
    ],
    conflictLine:
      'Wachsender Abstand zu Menschen, die beruflich nicht mitkommen.',
  },
  {
    id: 'erodierte_mitte',
    name: 'Erodierte Mitte – Verunsicherte Arbeitnehmer',
    shortName: 'Erodierte Mitte',
    badge2035: 'Unter Druck',
    colorHex: '#F8D07A',
    emissiveHex: '#E2AD46',
    share2035: 15,
    share2026: 24,
    pos2035: { x: 0.1, z: 0.3 },
    pos2026: { x: 0.0, z: 0.1 },
    elevation2035: 2.4,
    scale2035: 1.0,
    footprintRadius: 2.25,
    shapeVariant: 'fractured_shards',
    socialLayerLabel: 'Mittlere Lage · Zwischen Aufstieg und Sorge',
    valueOrientationLabel: 'Modernisierung & Individualisierung (Mitte)',
    resilienceScore: 32,
    resilienceRatingLabel: 'Niedrig (32/100)',
    originFrom2026:
      'Rest der Mitte (3 %) plus je 3 % aus vier Nachbarmilieus.',
    causalChainSummary:
      'KI verdrängt Routine-Bürojobs, während hohe Mieten und Preise das Einkommen auffressen.',
    detailedProfile:
      'Die frühere breite Mitte unter Druck: Viele arbeiten hart, merken aber, dass es kaum noch für Eigentum reicht.',
    resilienceMechanism:
      'Einfache Büroarbeit übernimmt oft Software, und teure Mieten lassen am Monatsende kaum Spielraum.',
    everydayExamples:
      'Sachbearbeiterin, Industriekaufmann, Familie in teurer Mietwohnung.',
    causalChain: [
      'Software und KI übernehmen klassische Büroarbeit.',
      'Mieten und Preise fressen Lohnerhöhungen auf.',
      'Die Angst vor sozialem Abstieg wächst spürbar.',
    ],
    keyDrivers: [
      'Wegfall von Routine-Bürojobs',
      'Hohe Mieten & Alltagspreise',
      'Sorge vor sozialem Abstieg',
    ],
    conflictLine:
      'Frust, trotz harter Arbeit den Lebensstandard kaum zu halten.',
  },
  {
    id: 'senioren',
    name: 'Traditionelle Senioren-Mehrheit',
    shortName: 'Traditionelle Senioren',
    badge2035: 'Größte Gruppe 2035',
    colorHex: '#C4B0FC',
    emissiveHex: '#9A7DF4',
    share2035: 24,
    share2026: 17,
    pos2035: { x: -5.2, z: 2.1 },
    pos2026: { x: -3.5, z: 1.5 },
    elevation2035: 1.65,
    scale2035: 1.0,
    footprintRadius: 2.85,
    shapeVariant: 'broad_plateau',
    socialLayerLabel: 'Untere bis mittlere Lage · Gewohntes bewahren',
    valueOrientationLabel: 'Tradition & Bewahrung (Sicherheit)',
    resilienceScore: 22,
    resilienceRatingLabel: 'Sehr niedrig (22/100)',
    originFrom2026:
      'Traditionell (9 %), Nostalgisch-Bürgerlich (8 %), Mitte (4 %), Postmateriell (3 %).',
    causalChainSummary:
      'Fast ein Viertel der Bevölkerung: Extrem stark bei Wahlen, im Alltag aber belastet durch Preise und Digitalisierung.',
    detailedProfile:
      'Bis 2035 gehen alle Babyboomer in Rente. Dadurch wird diese sicherheitsorientierte Gruppe zur größten im Land.',
    resilienceMechanism:
      'Feste Renten halten bei Pflege- und Energiepreisen kaum mit; reine Online-Dienste schaffen neue Hürden.',
    everydayExamples:
      'Rentnerin nach Facharbeit, verrenteter Handwerker, Seniorin auf dem Land.',
    causalChain: [
      'Babyboomer-Rente hebt den Anteil auf 24 % (Destatis).',
      'Starkes Gewicht bei Wahlen zu Rente und Pflege.',
      'Hohe Pflegekosten und Online-Zwang belasten den Alltag.',
    ],
    keyDrivers: [
      'Babyboomer im Ruhestand',
      'Großer Einfluss bei Wahlen',
      'Pflegekosten & digitale Hürden',
    ],
    conflictLine:
      'Debatten mit Jüngeren über Rentenkosten und Tempo der Digitalisierung.',
  },
  {
    id: 'prekariat',
    name: 'Abgehängtes Digital- & Klima-Prekariat',
    shortName: 'Digital- & Klima-Prekariat',
    badge2035: 'Stark belastet',
    colorHex: '#F99CA8',
    emissiveHex: '#E36C7D',
    share2035: 16,
    share2026: 14,
    pos2035: { x: -0.9, z: 4.9 },
    pos2026: { x: -0.7, z: 3.1 },
    elevation2035: 0.9,
    scale2035: 1.0,
    footprintRadius: 2.45,
    shapeVariant: 'flat_slab',
    socialLayerLabel: 'Untere Schicht · Alltag im Hier & Jetzt',
    valueOrientationLabel: 'Tradition bis Modernisierung (Gegenwartsorientiert)',
    resilienceScore: 12,
    resilienceRatingLabel: 'Minimal (12/100)',
    originFrom2026:
      'Prekär (9 %), Konsum-Hedonistisch (5 %) und Absteiger aus der Mitte (2 %).',
    causalChainSummary:
      'Niedrige Löhne und unsanierte Mietwohnungen lassen bei steigenden Heiz- und Mietkosten keinen Puffer.',
    detailedProfile:
      'Haushalte ohne Erspartes – oft in Schicht- oder Servicejobs, in denen das Geld jeden Monat nur knapp reicht.',
    resilienceMechanism:
      'Ohne eigenes Eigentum schlagen steigende Mieten, Heizkosten und CO₂-Preise in alten Wohnungen voll durch.',
    everydayExamples:
      'Lieferfahrer, Reinigungskraft im Schichtdienst, Minijobber.',
    causalChain: [
      'Niedrige Löhne verhindern finanzielle Rücklagen.',
      'Miete, Heizung und CO₂-Preise treffen alte Wohnungen voll.',
      'Fehlende Weiterbildung erschwert den Aufstieg.',
    ],
    keyDrivers: [
      'Niedriglohn & fehlendes Polster',
      'Hohe Heiz- & Mietkosten',
      'Kaum Zugang zu Weiterbildung',
    ],
    conflictLine:
      'Gefühl, von Politik und Wohlstand abgehängt zu werden.',
  },
];

/** The 10 classic overlapping SINUS milieus (2026, 2D ground plane, sum = 100 %) */
export const CLASSIC_MILIEUS_2026: ClassicMilieu2026Spec[] = [
  {
    id: 'c2026_konservativ_gehoben',
    name: 'Konservativ-Gehobenes Milieu',
    shortName: 'Konservativ-Gehoben',
    share2026: 11,
    colorHex: '#93C0FC',
    pos: { x: -5.2, z: -4.4 },
    radiusX: 2.6,
    radiusZ: 2.0,
    rotationY: 0.15,
    layerOffset: 0.03,
    socialLayer: 'Oberschicht / Obere Mitte',
    valueOrientation: 'Tradition & Bewahrung',
    description:
      'Klassische Bildungs- und Vermögenselite mit Fokus auf Ordnung, Verantwortung und Verlässlichkeit.',
    evolvesInto: 'Wird 2035 zum Kern der Konservativ-Etablierten.',
  },
  {
    id: 'c2026_postmateriell',
    name: 'Postmaterielles Milieu',
    shortName: 'Postmateriell',
    share2026: 12,
    colorHex: '#7BE0B8',
    pos: { x: 0.8, z: -4.3 },
    radiusX: 2.7,
    radiusZ: 2.05,
    rotationY: -0.1,
    layerOffset: 0.045,
    socialLayer: 'Oberschicht / Obere Mitte',
    valueOrientation: 'Modernisierung & Neuorientierung',
    description:
      'Gebildete, weltoffene Schicht mit Sinn für Kultur, Gerechtigkeit und Nachhaltigkeit.',
    evolvesInto: 'Geht größtenteils in der Tech-Öko Avantgarde auf.',
  },
  {
    id: 'c2026_performer',
    name: 'Milieu der Performer',
    shortName: 'Performer',
    share2026: 10,
    colorHex: '#8AD4FA',
    pos: { x: 2.8, z: -2.2 },
    radiusX: 2.55,
    radiusZ: 1.95,
    rotationY: 0.22,
    layerOffset: 0.06,
    socialLayer: 'Gehobene Mitte / Oberschicht',
    valueOrientation: 'Modernisierung & Leistung',
    description:
      'Leistungs- und karriereorientierte Wirtschaftselite mit hoher IT- und Tech-Affinität.',
    evolvesInto: 'Teilt sich in Digital-Adaptives Milieu und Besitzstandswahrer.',
  },
  {
    id: 'c2026_expeditiv',
    name: 'Expeditives Milieu',
    shortName: 'Expeditiv',
    share2026: 10,
    colorHex: '#7CE2F2',
    pos: { x: 5.5, z: -3.2 },
    radiusX: 2.45,
    radiusZ: 1.9,
    rotationY: -0.25,
    layerOffset: 0.075,
    socialLayer: 'Gehobene Mitte / Oberschicht',
    valueOrientation: 'Neuorientierung & Transformation',
    description:
      'Unkonventionelle, vernetzte Trendsetter auf der Suche nach neuen digitalen und kreativen Wegen.',
    evolvesInto: 'Verteilt sich auf Digital-Adaptives Milieu, Avantgarde und Erodierte Mitte.',
  },
  {
    id: 'c2026_traditionell',
    name: 'Traditionelles Milieu',
    shortName: 'Traditionell',
    share2026: 9,
    colorHex: '#C4B0FC',
    pos: { x: -5.8, z: 2.1 },
    radiusX: 2.5,
    radiusZ: 2.05,
    rotationY: 0.08,
    layerOffset: 0.09,
    socialLayer: 'Untere bis mittlere Schicht',
    valueOrientation: 'Tradition & Bewahrung',
    description:
      'Ältere, sparsame und sicherheitsliebende Generation mit festem Wunsch nach Stabilität.',
    evolvesInto: 'Geht geschlossen in die Traditionelle Senioren-Mehrheit über.',
  },
  {
    id: 'c2026_nostalgisch_buergerlich',
    name: 'Nostalgisch-Bürgerliches Milieu',
    shortName: 'Nostalgisch-Bürgerlich',
    share2026: 11,
    colorHex: '#F4BE7C',
    pos: { x: -2.9, z: 0.4 },
    radiusX: 2.65,
    radiusZ: 2.0,
    rotationY: -0.14,
    layerOffset: 0.105,
    socialLayer: 'Mittlere Schicht',
    valueOrientation: 'Tradition bis Modernisierung',
    description:
      'Bodenständige frühere Mitte mit Wunsch nach Halt, verunsichert durch schnellen Wandel.',
    evolvesInto: 'Wechselt in die Senioren-Mehrheit und die Erodierte Mitte.',
  },
  {
    id: 'c2026_adaptiv_pragmatisch',
    name: 'Adaptiv-Pragmatische Mitte',
    shortName: 'Adaptiv-Pragmatische Mitte',
    share2026: 12,
    colorHex: '#F8D07A',
    pos: { x: 0.5, z: 0.3 },
    radiusX: 2.85,
    radiusZ: 2.1,
    rotationY: 0.1,
    layerOffset: 0.12,
    socialLayer: 'Mittlere Schicht',
    valueOrientation: 'Modernisierung & Pragmatismus',
    description:
      'Der zielstrebige Mainstream der Mitte zwischen Sicherheitswunsch und Flexibilität.',
    evolvesInto: 'Spaltet sich bis 2035 in alle vier Richtungen auf.',
  },
  {
    id: 'c2026_neo_oekologisch',
    name: 'Neo-Ökologisches Milieu',
    shortName: 'Neo-Ökologisch',
    share2026: 8,
    colorHex: '#8EE8B8',
    pos: { x: 4.9, z: 0.6 },
    radiusX: 2.3,
    radiusZ: 1.85,
    rotationY: -0.18,
    layerOffset: 0.135,
    socialLayer: 'Mittlere bis gehobene Schicht',
    valueOrientation: 'Neuorientierung & Transformation',
    description:
      'Antreiber der grünen Transformation, offen für Klimaschutz und neue Technologien.',
    evolvesInto: 'Steigt teils in die Avantgarde auf und rutscht teils in die Erodierte Mitte.',
  },
  {
    id: 'c2026_prekaer',
    name: 'Prekäres Milieu',
    shortName: 'Prekär',
    share2026: 9,
    colorHex: '#F99CA8',
    pos: { x: -3.2, z: 4.5 },
    radiusX: 2.55,
    radiusZ: 1.85,
    rotationY: 0.12,
    layerOffset: 0.15,
    socialLayer: 'Untere Schicht / Prekariat',
    valueOrientation: 'Tradition bis Modernisierung',
    description:
      'Geringe finanzielle Reserven, hohe Alltagssorgen und das Gefühl, abgehängt zu sein.',
    evolvesInto: 'Bleibt Kern des Digital- & Klima-Prekariats.',
  },
  {
    id: 'c2026_konsum_hedonistisch',
    name: 'Konsum-Hedonistisches Milieu',
    shortName: 'Konsum-Hedonistisch',
    share2026: 8,
    colorHex: '#FBB288',
    pos: { x: 2.4, z: 4.1 },
    radiusX: 2.45,
    radiusZ: 1.85,
    rotationY: -0.16,
    layerOffset: 0.165,
    socialLayer: 'Untere bis mittlere Schicht',
    valueOrientation: 'Modernisierung & Gegenwartsorientierung',
    description:
      'Spaß- und konsumorientierte untere Mitte, die stark im Hier und Jetzt lebt.',
    evolvesInto: 'Rutscht mehrheitlich ins Prekariat oder in die Erodierte Mitte.',
  },
];

export const AXIS_LABELS: AxisLabelSpec[] = [
  {
    id: 'axis-x-left',
    axis: 'X',
    text: 'Tradition & Bewahrung',
    subtext: 'Sicherheit · Bestand',
    worldPos: { x: -6.4, y: 0.25, z: 7.9 },
    accentColor: '#cbd5e1',
  },
  {
    id: 'axis-x-center',
    axis: 'X',
    text: 'X-Achse: Grundorientierung / Werte',
    subtext: 'Modernisierung',
    worldPos: { x: 0.0, y: 0.25, z: 8.35 },
    accentColor: '#f8fafc',
  },
  {
    id: 'axis-x-right',
    axis: 'X',
    text: 'Neuorientierung & Transformation',
    subtext: 'Öko · Digital',
    worldPos: { x: 6.4, y: 0.25, z: 7.9 },
    accentColor: '#7BE0B8',
  },
  {
    id: 'axis-y-front',
    axis: 'Y',
    text: 'Untere Schicht / Prekariat',
    subtext: 'Geringe Ressourcen',
    worldPos: { x: -10.4, y: 0.25, z: 4.5 },
    accentColor: '#F99CA8',
  },
  {
    id: 'axis-y-mid',
    axis: 'Y',
    text: 'Y-Achse: Soziale Lage',
    subtext: 'Mittlere Schicht',
    worldPos: { x: -10.7, y: 0.25, z: 0.0 },
    accentColor: '#f8fafc',
  },
  {
    id: 'axis-y-back',
    axis: 'Y',
    text: 'Oberschicht / Obere Mitte',
    subtext: 'Wohlstand · Bildung',
    worldPos: { x: -10.4, y: 0.25, z: -5.0 },
    accentColor: '#7BE0B8',
  },
  {
    id: 'axis-z-top',
    axis: 'Z',
    text: 'Z-Achse: Resilienz 2035',
    subtext: 'Schutzhöhe vs. Verwundbarkeit',
    worldPos: { x: 9.2, y: 7.8, z: -5.8 },
    accentColor: '#7BE0B8',
  },
];

/** Subtle crimson separation lines ("Soziale Gräben / Echokammern") on the 2035 floor plate */
export const RIFT_LINES: RiftLineSpec[] = [
  {
    id: 'rift-upper-vertical',
    label: 'Werte-Graben (Tradition vs. Öko-Tech)',
    points: [
      { x: 0.1, z: -6.8 },
      { x: -0.1, z: -4.2 },
      { x: 0.4, z: -2.4 },
    ],
  },
  {
    id: 'rift-upper-horizontal',
    label: 'Wohlstands- & Vermögensschwelle',
    points: [
      { x: -8.6, z: -1.8 },
      { x: -4.4, z: -2.0 },
      { x: 0.0, z: -2.2 },
      { x: 4.3, z: -2.1 },
      { x: 8.6, z: -2.0 },
    ],
  },
  {
    id: 'rift-lower-divide',
    label: 'Abstiegs- & Prekarisierungsgraben',
    points: [
      { x: -8.2, z: 4.6 },
      { x: -4.4, z: 3.9 },
      { x: -1.5, z: 2.6 },
      { x: 2.2, z: 2.8 },
      { x: 7.4, z: 3.4 },
    ],
  },
  {
    id: 'rift-east-tech-gap',
    label: 'Digitale Kompetenzkluft',
    points: [
      { x: 2.9, z: -2.1 },
      { x: 2.7, z: 0.3 },
      { x: 2.5, z: 3.0 },
      { x: 2.4, z: 6.2 },
    ],
  },
];

export const TRANSFORMATION_ARGUMENTS: TransformationArgument[] = [
  {
    number: '01',
    title: 'Aus 10 Gruppen werden 6',
    body: 'KI, hohe Mieten und Rentenwandel rücken ähnliche Lebensstile bis 2035 zu 6 klaren Blöcken zusammen.',
  },
  {
    number: '02',
    title: 'Die neue Z-Achse (Höhe)',
    body: 'Gleiches Einkommen reicht 2035 nicht mehr – die Höhe zeigt, wie gut Bildung, Eigentum und KI-Können vor Krisen schützen.',
  },
  {
    number: '03',
    title: 'Gräben statt Überlappung',
    body: 'Statt fließender Übergänge trennen Echokammern und teure Wohnviertel die Gruppen – sichtbar an den roten Gräben.',
  },
];

export const COMPARISON_ROWS: ComparisonRow[] = [
  {
    criterion: 'Dimensionen im Raum',
    model2026: '2D-Ebene: Soziale Lage (Y) × Grundorientierung (X)',
    model2035: '3D-Raum: Lage (Y) × Werte (X) × Krisenresilienz (Z-Flughöhe)',
  },
  {
    criterion: 'Anzahl der Milieus',
    model2026: '10 fein ausdifferenzierte Lebenswelten',
    model2035: '6 verdichtete Strukturblöcke durch Megatrend-Druck',
  },
  {
    criterion: 'Grenzen & Durchlässigkeit',
    model2026: 'Starke Überlappungen, hohe soziale Begegnung im Alltag',
    model2035: 'Sichtbare rote Gräben durch Echokammern & Mietsegregation',
  },
  {
    criterion: 'Zentrales Differenzierungsmerkmal',
    model2026: 'Alltagsästhetik, Konsumstile und Lebensweise',
    model2035: 'KI-Kompetenz, Klimaresilienz und Vermögenspuffer',
  },
  {
    criterion: 'Gesellschaftliche Mitte',
    model2026: 'Breite, stabile Adaptiv-Pragmatische Mitte (12 % + 11 %)',
    model2035: 'Aufgespalten in Digital-Adaptive (15 %) und Erodierte Mitte (15 %)',
  },
];
