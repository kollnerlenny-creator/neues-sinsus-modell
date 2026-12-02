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
      'Entsteht vor allem aus dem Postmateriellen (9 %), Neo-Ökologischen (5 %) und Teilen des Expeditiven Milieus (2 %).',
    causalChainSummary:
      'Gut ausgebildete Leute, die mit KI und grüner Technik viel verdienen. Ein modernes Zuhause mit Solar oder Wärmepumpe schützt sie vor hohen Energiekosten.',
    detailedProfile:
      'Die Tech-Ökologische Avantgarde gibt 2035 oft den Ton an – in Tech-Firmen, Wissenschaft und Politik. Hier kommen hohe Bildung, gute Kontakte und viel Geld mit dem Wunsch nach Klimaschutz und moderner Technik zusammen.',
    resilienceMechanism:
      'Mit 92 von 100 Punkten steht diese Gruppe am sichersten da: KI ersetzt ihre Jobs nicht, sondern macht ihre Arbeit noch wertvoller. Durch sanierte Wohnungen, Eigentum und Geldanlagen treffen steigende Energie- oder Lebensmittelpreise sie kaum.',
    everydayExamples:
      'KI-Produktarchitektin mit Solar-Altbau, Gründerin eines Klimatech-Startups, Hochschulprofessor für Systemforschung.',
    causalChain: [
      'KI-Tools und Jobs in Zukunftsbranchen bringen hohe Einkommen.',
      'Eigenes, gut gedämmtes Wohnen schützt vor Energie- und Mietpreisen.',
      'Die Gruppe setzt viele neue Trends in Politik und Alltag.',
    ],
    keyDrivers: [
      'Hohe Gehälter & Geldanlagen',
      'Modernes, gut geschütztes Eigentum',
      'Starker Einfluss auf Politik & Trends',
    ],
    conflictLine:
      'Unterschiedliche Vorstellungen bei Klimakurs und Steuern gegenüber älteren und ärmeren Gruppen.',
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
      'Kommt aus dem Konservativ-Gehobenen Milieu (11 %) und dem wohlhabenden Teil der Performer (3 %).',
    causalChainSummary:
      'Viel Geld und eigene Häuser sorgen für Sicherheit. Gleichzeitig bremst die Skepsis gegenüber schnellem Technik- und Klimawandel die Anpassung etwas aus.',
    detailedProfile:
      'Hier treffen sich wohlhabende Familien, Unternehmer und Führungskräfte, denen Verlässlichkeit, Ordnung und ihr erarbeiteter Besitz am wichtigsten sind. Man hält lieber an Bewährtem fest, statt jeden neuen Trend mitzumachen.',
    resilienceMechanism:
      'Eigenes Vermögen und Immobilien fangen Krisen gut ab – trotzdem schwebt diese Gruppe tiefer als die Spitze (58 statt 92). Viel Geld steckt noch in klassischen Branchen oder älteren Häusern, die teuer umgebaut werden müssen.',
    everydayExamples:
      'Mittelständischer Unternehmer, Chefärztin mit eigenem Haus, leitender Jurist.',
    causalChain: [
      'Viel Erspartes und eigene Immobilien sichern den Lebensstandard ab.',
      'Skepsis gegenüber KI- und Klimavorgaben verzögert eigene Umstellungen.',
      'Reibung mit der grünen, schnellen Spitzengruppe nimmt zu.',
    ],
    keyDrivers: [
      'Eigenheime und Vermögen als Schutzschild',
      'Vorsicht bei schnellem Wandel',
      'Fokus auf Ordnung und Besitzstand',
    ],
    conflictLine:
      'Streit mit der Avantgarde über Sanierungspflichten und Steuern.',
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
      'Setzt sich zusammen aus Performern (7 %), Expeditiven (5 %) und digitalen Aufsteigern aus der Mitte (3 %).',
    causalChainSummary:
      'Leute, die KI und neue Technik im Job locker nutzen und weiterkommen. Weil solche Fachkräfte gesucht werden, steigen sie aus der Mitte auf.',
    detailedProfile:
      'Das sind die praktischen Gewinner der neuen Arbeitswelt. Es geht weniger um große Weltanschauungen, sondern um Leistung, gute Karrierechancen und darum, neue Programme oder Maschinen sinnvoll einzusetzen.',
    resilienceMechanism:
      'Mit 80 von 100 Punkten steht diese Gruppe fast so stabil da wie die Oberschicht – nicht durch Erbe, sondern durch gefragtes Können (z. B. Software, Wärmepumpen-Technik, KI-Abläufe). Das sichert gute Gehälter.',
    everydayExamples:
      'Meisterin für Wärmepumpen-Technik, Software-Entwickler, spezialisierter Medizintechniker.',
    causalChain: [
      'Sicherer Umgang mit KI und Technik steigert den Wert auf dem Arbeitsmarkt.',
      'Wer sich weiterbildet, steigt aus der klassischen Mitte auf.',
      'Hohe Flexibilität schützt vor Jobverlust.',
    ],
    keyDrivers: [
      'Fitter Umgang mit KI im Beruf',
      'Gefragte Jobs in Technik & Handwerk',
      'Bereitschaft, Neues dazuzulernen',
    ],
    conflictLine:
      'Größerer Abstand zu jenen in der Mitte, die beruflich nicht mitkommen.',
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
      'Übrig gebliebener Kern aus der Adaptiv-Pragmatischen Mitte (3 %), Nostalgisch-Bürgerlichen (3 %), Neo-Ökologen (3 %), Expeditiven (3 %) und Konsum-Milieu (3 %).',
    causalChainSummary:
      'KI übernimmt viele klassische Büro- und Routinejobs, während Mieten und Einkaufspreise steigen. Die frühere breite Mitte gerät unter starken Druck (sichtbar am Riss in der Insel).',
    detailedProfile:
      'Die frühere stabile Mittelschicht fühlt sich 2035 stark verunsichert – genau das zeigt der Riss in der schwebenden Insel. Viele haben solide Ausbildungen und arbeiten hart, merken aber, dass ein normaler Job kaum noch für ein eigenes Haus oder große Rücklagen reicht.',
    resilienceMechanism:
      'Die geringe Höhe (32/100) zeigt die Zwickmühle: Einfache Büro-, Bank- oder Verwaltungsarbeit wird oft von Software erledigt, und durch hohe Mieten und Abgaben bleibt am Monatsende wenig übrig.',
    everydayExamples:
      'Sachbearbeiterin in einer Versicherung, Industriekaufmann, angestellte Familie in teurer Mietwohnung.',
    causalChain: [
      'Software und KI übernehmen immer mehr klassische Büro- und Routinearbeit.',
      'Hohe Mieten und Alltagspreise fressen Lohnsteigerungen auf.',
      'Die Angst vor sozialem Abstieg wächst – die Mitte bröckelt.',
    ],
    keyDrivers: [
      'Wegfall von Routine-Bürojobs durch KI',
      'Hohe Mieten & Lebenshaltungskosten',
      'Wachsende Sorge vor Abstieg',
    ],
    conflictLine:
      'Frust darüber, trotz harter Arbeit den alten Lebensstandard kaum zu halten.',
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
      'Wächst aus dem Traditionellen Milieu (9 %) plus älteren Babyboomern aus Nostalgisch-Bürgerlich (8 %), Mitte (4 %) und Postmateriell (3 %).',
    causalChainSummary:
      'Fast ein Viertel der Bevölkerung: Bei Wahlen rund um Rente und Pflege extrem einflussreich, im Alltag aber oft anfällig für Preissteigerungen, Pflegekosten und digitale Hürden.',
    detailedProfile:
      'Bis 2035 gehen die geburtenstarken Babyboomer-Jahrgänge komplett in Rente. Damit wird diese bodenständige, sicherheitsorientierte Generation zur größten Gruppe im Land – und prägt viele Wahlergebnisse.',
    resilienceMechanism:
      'Trotz politischer Stärke liegt die Krisenfestigkeit nur bei 22/100: Feste Renten wachsen bei steigenden Pflege- und Alltagspreisen kaum mit, und wenn Ämter, Ärzte oder Banken nur noch online funktionieren, wird der Alltag ohne Hilfe schwer.',
    everydayExamples:
      'Rentnerin nach langjähriger Facharbeit, verrenteter Handwerker auf dem Land, älterer Alleinstehender.',
    causalChain: [
      'Durch die Babyboomer-Rente wächst diese Gruppe auf 24 % (Statistisches Bundesamt).',
      'Großes Gewicht bei Wahlen sichert Einfluss bei Rente und Gesundheit.',
      'Steigende Pflegekosten und immer mehr Digital-Zwang belasten den Alltag.',
    ],
    keyDrivers: [
      'Viele Rentnerinnen und Rentner (Babyboomer)',
      'Hoher Einfluss bei Wahlen',
      'Pflegekosten & digitale Hürden',
    ],
    conflictLine:
      'Diskussionen mit Jüngeren über Rentenbeiträge und Digitalisierung.',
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
      'Besteht aus dem Prekären Milieu (9 %) sowie Absteigern aus Konsum-Hedonistisch (5 %) und der Mitte (2 %).',
    causalChainSummary:
      'Schlecht bezahlte Service- oder Lieferjobs lassen kaum Erspartes zu. Alte Mietwohnungen, Heizkosten und fehlende Weiterbildung erschweren den Aufstieg.',
    detailedProfile:
      'Hier leben Haushalte ohne finanzielle Polster – oft mit Schichtarbeit, Minijobs oder einfachen Liefer- und Reinigungsjobs. Wenn das Geld jeden Monat gerade so reicht, bleibt kaum Raum für langfristige Pläne oder teure Weiterbildungen.',
    resilienceMechanism:
      'Mit nur 12 von 100 Punkten liegt diese Scheibe fast ganz unten: Wer in einer schlecht gedämmten Mietwohnung lebt, kann keine eigene Wärmepumpe einbauen und zahlt steigende Heiz-, CO₂- und Lebensmittelpreise voll mit.',
    everydayExamples:
      'Lieferfahrer, Reinigungskraft im Schichtdienst, Minijobber in alter Mietwohnung.',
    causalChain: [
      'Niedrige Löhne im Service-Bereich lassen kaum Raum für Rücklagen.',
      'Heiz-, CO₂- und Mietkosten in alten Wohnungen treffen die Haushalte voll.',
      'Ohne Weiterbildung oder Geldpuffer wird sozialer Aufstieg sehr schwer.',
    ],
    keyDrivers: [
      'Niedriglohn & fehlendes Erspartes',
      'Unsanierte Wohnungen & hohe Heizkosten',
      'Hürden bei digitaler Weiterbildung',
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
      'Die klassische strukturelle Verantwortungselite mit Exklusivitätsanspruch, hohem Bildungs- und Vermögensniveau sowie starkem Fokus auf Ordnung und Verlässlichkeit.',
    evolvesInto: 'Geht 2035 in den Konservativ-Etablierten Besitzstandswahrern auf.',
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
      'Engagiertes, gesellschaftskritisches Bildungsbürgertum mit ausgeprägtem Sinn für Nachhaltigkeit, Gemeinwohl, Kultur und selbstbestimmte Lebensführung.',
    evolvesInto: 'Verschmilzt 2035 maßgeblich zur Tech-Ökologischen Avantgarde.',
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
      'Multimodale, leistungsorientierte und global denkende Wirtschaftselite mit hoher IT-Affinität, Effizienzorientierung und unternehmerischem Ehrgeiz.',
    evolvesInto: 'Teilt sich 2035 auf in Besitzstandswahrer und Digital-Adaptives Leistungs-Milieu.',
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
      'Die unkonventionelle kreative Avantgarde: ambitioniert, vernetzt, experimentierfreudig und ständig auf der Suche nach neuen Grenzen und digitalen Möglichkeiten.',
    evolvesInto: 'Geht 2035 in die Tech-Ökologische Avantgarde und das Digital-Adaptive Milieu ein.',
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
      'Die sicherheits- und ordnungsliebende Kriegs-/Nachkriegs- und frühe Nachfolgegeneration, verwurzelt in Bescheidenheit, Sparsamkeit und bewährten Strukturen.',
    evolvesInto: 'Wächst 2035 durch verrentete Babyboomer zur Traditionellen Senioren-Mehrheit.',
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
      'Die harmonieorientierte frühere Mitte mit Wunsch nach gesellschaftlichem Halt und geordneten Verhältnissen, zunehmend verunsichert durch rasanten Wandel.',
    evolvesInto: 'Bildet 2035 gemeinsam mit Teilen der Mitte die Erodierte Mitte.',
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
      'Der zielstrebige, anpassungsbereite Mainstream der Gesellschaft, der zwischen Sicherheitsbedürfnis und Flexibilitätsanforderungen balanciert.',
    evolvesInto: 'Spaltet sich 2035 in Digital-Adaptives Leistungs-Milieu (Aufsteiger) und Erodierte Mitte.',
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
      'Treiber globaler Klimaschutz- und Transformationsdebatten mit offenem Wertehorizont, hoher Technikakzeptanz für grüne Innovationen und ausgeprägtem Gestaltungsanspruch.',
    evolvesInto: 'Verschmilzt 2035 mit dem Postmateriellen Milieu zur Tech-Ökologischen Avantgarde.',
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
      'Die um Teilhabe und Orientierung bemühte Unterschicht mit geringen materiellen Ressourcen, hohen Zukunftsängsten und Gefühl sozialer Benachteiligung.',
    evolvesInto: 'Verfestigt sich 2035 zum Abgehängten Digital- & Klima-Prekariat.',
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
      'Die spaß-, erlebnis- und konsumorientierte moderne Unterschicht/untere Mitte, die im Hier und Jetzt lebt und Anpassungsdruck im Alltag abfedert.',
    evolvesInto: 'Rutscht 2035 teilweise ins Abgehängte Prekariat oder die Erodierte Mitte.',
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
    title: 'Warum werden aus 10 Gruppen nur noch 6?',
    body: '2026 gibt es noch 10 feine Gruppen, weil viele Menschen ganz unterschiedliche Freizeit- und Konsumstile pflegen. Bis 2035 drücken KI-Jobs, hohe Mieten und der Renteneintritt aber so stark auf den Alltag, dass ähnliche Gruppen enger zusammenrücken und 6 große Blöcke bilden.',
  },
  {
    number: '02',
    title: 'Warum schweben die Gruppen jetzt in der Höhe?',
    body: 'Nur Einkommen und Werte (2D) reichen 2035 nicht mehr aus. Zwei Menschen mit dem gleichen Gehalt haben völlig verschiedene Chancen – je nachdem, ob KI ihren Job bedroht oder sie eine gut gedämmte Wohnung besitzen. Die Höhe (Z-Achse) zeigt genau diese Krisenfestigkeit.',
  },
  {
    number: '03',
    title: 'Warum gibt es Gräben statt Überlappungen?',
    body: '2026 überschneiden sich die Kreise noch – man begegnet sich im Alltag. Bis 2035 sorgen soziale Medien, hohe Mieten und getrennte Wohnviertel dafür, dass die Gruppen stärker unter sich bleiben. Dazwischen entstehen rote Gräben.',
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
