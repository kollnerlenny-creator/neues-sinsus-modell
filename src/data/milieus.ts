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
    badge2035: 'Ganz oben 2035',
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
    socialLayerLabel: 'Hohes Einkommen · Öko & Digital',
    valueOrientationLabel: 'Offen für Neues · Klima & Technik',
    resilienceScore: 92,
    resilienceRatingLabel: 'Sehr hoch (92/100)',
    originFrom2026:
      'Postmaterielle (9 %), Neo-Ökologische (5 %) und Expeditive (2 %).',
    causalChainSummary:
      'Gute Abschlüsse, KI-Berufe und eigene sanierte Wohnungen schützen vor Krisen und hohen Preisen.',
    detailedProfile:
      'Diese Gruppe gibt 2035 in Tech-Firmen, Unis und Medien oft den Ton an. Sie verdient gut und verbindet beruflichen Erfolg selbstverständlich mit Klimaschutz und moderner Technik.',
    resilienceMechanism:
      'KI macht ihre Arbeit wertvoller, statt sie zu ersetzen. Eigene, sanierte Wohnungen mit Wärmepumpe und Solaranlage halten Heiz- und Stromkosten dauerhaft niedrig – und Erspartes fängt Krisen problemlos ab.',
    everydayExamples:
      'KI-Designerin, Gründerin im Klimabereich, Professor.',
    causalChain: [
      'Hohe Abschlüsse und Jobs rund um KI sorgen für sehr gute Gehälter.',
      'Eigene, sanierte Wohnungen mit Wärmepumpe und Solar halten die Heiz- und Stromkosten klein.',
      'Sie prägt stark mit, welche Trends und Regeln in Politik und Alltag gelten.',
    ],
    keyDrivers: [
      'Gute Gehälter & Erspartes',
      'Saniertes Eigentum schützt',
      'Einfluss auf Politik & Medien',
    ],
    conflictLine:
      'Streit über Klimaregeln und Steuern mit älteren und ärmeren Gruppen.',
  },
  {
    id: 'konservativ',
    name: 'Konservativ-Etablierte Besitzstandswahrer',
    shortName: 'Konservativ-Etablierte',
    badge2035: 'Besitz bewahren',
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
    socialLayerLabel: 'Hohes Einkommen · Bodenständig & sicher',
    valueOrientationLabel: 'Bewahren · Sicherheit & Ordnung',
    resilienceScore: 58,
    resilienceRatingLabel: 'Mittelhoch (58/100)',
    originFrom2026:
      'Konservativ-Gehobene (11 %) und vermögende Performer (3 %).',
    causalChainSummary:
      'Viel Erspartes und eigene Häuser geben Sicherheit, aber Vorsicht gegen Neues bremst die Anpassung.',
    detailedProfile:
      'Wohlhabende Familien und Firmenchefs, denen Verlässlichkeit, Ordnung und der Schutz ihres Besitzes am wichtigsten sind. Sie leben oft in ruhigen Eigenheim-Vierteln und wollen das Erarbeitete über Generationen sichern.',
    resilienceMechanism:
      'Ein großes Geldpolster und eigene Häuser fangen Preisschocks ab. Trotzdem liegt der Wert nur bei 58 von 100, weil viel Kapital in älteren Häusern steckt (hohe Heiz- und Sanierungskosten) und Vorsicht bei KI die Umstellung bremst.',
    everydayExamples:
      'Firmenchef, Chefärztin, Anwalt.',
    causalChain: [
      'Viel Erspartes und eigene Häuser sichern ihren Lebensstandard auch in schwächeren Zeiten ab.',
      'Vorsicht gegenüber KI und strengen Klimaregeln bremst bei ihnen jedoch schnelle Umstellungen.',
      'Dadurch entstehen oft Diskussionen mit jüngeren, klimafokussierten Gruppen.',
    ],
    keyDrivers: [
      'Eigene Häuser & Erspartes',
      'Vorsicht bei schnellem Wandel',
      'Fokus auf Ordnung & Besitz',
    ],
    conflictLine:
      'Streit über teure Sanierungspflichten und Steuern auf Vermögen.',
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
    socialLayerLabel: 'Mittleres bis gutes Einkommen · Praxisnah',
    valueOrientationLabel: 'Leistung · Technik & Aufstieg',
    resilienceScore: 80,
    resilienceRatingLabel: 'Hoch (80/100)',
    originFrom2026:
      'Performer (7 %), Expeditive (5 %) und Aufsteiger aus der Mitte (3 %).',
    causalChainSummary:
      'Wer KI und moderne Technik im Beruf sicher beherrscht, steigt aus der Mitte nach oben auf.',
    detailedProfile:
      'Die Gewinner auf dem Arbeitsmarkt: Hier zählen Leistung, echtes Technik-Verständnis und der Wille, beruflich weiterzukommen.',
    resilienceMechanism:
      'Weil sie sich im Beruf sicher mit Software, KI oder Klimatechnik auskennen, finden sie auch in Krisen schnell gut bezahlte Jobs. Nur teure Großstadtmieten schmälern ohne eigenes Haus etwas den Spielraum.',
    everydayExamples:
      'Wärmepumpen-Meisterin, Software-Entwickler, Medizintechniker.',
    causalChain: [
      'Wer KI-Tools im Job sicher einsetzt, schafft mehr und ist für Betriebe besonders wertvoll.',
      'Durch Weiterbildungen steigen viele aus der klassischen Mitte nach oben auf.',
      'Weil sie schnell dazulernen, finden sie bei Krisen leicht einen neuen Job.',
    ],
    keyDrivers: [
      'Fitter Umgang mit KI im Beruf',
      'Gefragte Tech- & Handwerksjobs',
      'Bereitschaft, Neues zu lernen',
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
    socialLayerLabel: 'Mittleres Einkommen · Sorge um Abstieg',
    valueOrientationLabel: 'Mitte · Zwischen Anpassung & Sorge',
    resilienceScore: 32,
    resilienceRatingLabel: 'Niedrig (32/100)',
    originFrom2026:
      'Rest der Mitte (3 %) plus je 3 % aus vier Nachbargruppen.',
    causalChainSummary:
      'KI übernimmt einfache Bürojobs, während teure Mieten und Preise das Gehalt auffressen.',
    detailedProfile:
      'Die frühere breite Mittelschicht unter Druck: Viele arbeiten Vollzeit, merken aber, dass das Geld kaum noch für ein eigenes Haus oder Rücklagen reicht.',
    resilienceMechanism:
      'Hier kommt doppelter Druck zusammen: Software und KI übernehmen immer mehr einfache Bürojobs, und gleichzeitig fressen hohe Mieten und Alltagspreise das Gehalt so stark auf, dass am Monatsende kaum etwas zum Sparen bleibt.',
    everydayExamples:
      'Sachbearbeiterin, Bürokaufmann, Familie in teurer Mietwohnung.',
    causalChain: [
      'Software und KI übernehmen immer mehr typische Büro-, Verwaltungs- und Sachbearbeiterjobs.',
      'Teure Mieten, Strom und Lebensmittel fressen Lohnerhöhungen am Monatsende direkt wieder auf.',
      'Die Angst vor dem sozialen Abstieg wächst – sichtbar am Riss in der schwebenden Insel.',
    ],
    keyDrivers: [
      'Wegfall einfacher Bürojobs',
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
    socialLayerLabel: 'Unteres bis mittleres Einkommen · Gewohntes bewahren',
    valueOrientationLabel: 'Tradition · Sicherheit im Alltag',
    resilienceScore: 22,
    resilienceRatingLabel: 'Sehr niedrig (22/100)',
    originFrom2026:
      'Traditionelle (9 %), Nostalgisch-Bürgerliche (8 %), Mitte (4 %), Postmaterielle (3 %).',
    causalChainSummary:
      'Fast ein Viertel des Landes: Sehr stark bei Wahlen, aber im Alltag belastet durch hohe Preise und reine Online-Dienste.',
    detailedProfile:
      'Bis 2035 gehen alle Babyboomer in Rente. Dadurch wird diese ältere, sicherheitsliebende Gruppe zur größten im ganzen Land.',
    resilienceMechanism:
      'Trotz vieler Stimmen bei Wahlen sinkt die Sicherheit im Alltag: Feste Renten steigen oft langsamer als Pflege-, Gesundheits- und Heizkosten. Dazu erschweren reine Online-Angebote bei Banken, Ämtern und Ärzten den Alltag.',
    everydayExamples:
      'Rentnerin, ehemaliger Handwerker, Seniorin auf dem Land.',
    causalChain: [
      'Weil alle Babyboomer in Rente gehen, wächst der Anteil auf 24 % – fast ein Viertel des Landes.',
      'Bei Wahlen haben sie dadurch enorm viel Einfluss auf Themen wie Rente und Pflege.',
      'Hohe Pflegekosten und immer mehr reine Online-Dienste machen den Alltag trotzdem schwerer.',
    ],
    keyDrivers: [
      'Babyboomer im Ruhestand',
      'Sehr viele Stimmen bei Wahlen',
      'Pflegekosten & digitale Hürden',
    ],
    conflictLine:
      'Streit mit Jüngeren über Rentenkosten und das Tempo beim digitalen Wandel.',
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
    socialLayerLabel: 'Wenig Geld · Alltag im Hier & Jetzt',
    valueOrientationLabel: 'Von Tag zu Tag · Wenig Spielraum',
    resilienceScore: 12,
    resilienceRatingLabel: 'Sehr gering (12/100)',
    originFrom2026:
      'Prekäre (9 %), Konsum-Hedonistische (5 %) und Absteiger aus der Mitte (2 %).',
    causalChainSummary:
      'Niedrige Löhne und alte Mietwohnungen lassen bei steigenden Heiz- und Mietkosten keinen Spielraum.',
    detailedProfile:
      'Haushalte ohne Erspartes – oft in Schicht- oder Servicejobs, in denen das Geld jeden Monat gerade so bis zum Ende reicht.',
    resilienceMechanism:
      'Bei niedrigen Löhnen in Schicht- oder Servicejobs bleibt kein Geld für Rücklagen übrig. In schlecht gedämmten Mietwohnungen treffen steigende Mieten, Strompreise und ab 2027 auch höhere CO₂-Heizkosten diese Haushalte sofort ungebremst.',
    everydayExamples:
      'Lieferfahrer, Reinigungskraft im Schichtdienst, Minijobber.',
    causalChain: [
      'Niedrige Löhne reichen oft nur für Miete und Einkäufe – für ein Sparpolster bleibt nichts übrig.',
      'Alte, ungedämmte Mietwohnungen machen steigende Heiz- und CO₂-Kosten sofort voll spürbar.',
      'Ohne Zeit oder Geld für Weiterbildung und durch teure Stadtviertel bleibt der Aufstieg extrem schwer.',
    ],
    keyDrivers: [
      'Niedriglohn & kein Polster',
      'Hohe Heiz- & Mietkosten',
      'Kaum Zeit oder Geld für Weiterbildung',
    ],
    conflictLine:
      'Gefühl, von Politik und Wohlstand vergessen zu werden.',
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
    socialLayer: 'Hohes Einkommen / Oberschicht',
    valueOrientation: 'Tradition & Bewahrung',
    description:
      'Klassische Bildungs- und Vermögensschicht mit Fokus auf Ordnung, Verantwortung und Verlässlichkeit.',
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
    socialLayer: 'Hohes Einkommen / Obere Mitte',
    valueOrientation: 'Offen für Neues & Nachhaltigkeit',
    description:
      'Gebildete, weltoffene Menschen mit Sinn für Kultur, Gerechtigkeit und Umweltschutz.',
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
    socialLayer: 'Gutes bis hohes Einkommen',
    valueOrientation: 'Leistung & Technik',
    description:
      'Ehrgeizige Berufsleute mit Fokus auf Karriere, Wirtschaft und moderner IT-Technik.',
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
    socialLayer: 'Gutes Einkommen / Junge Mitte',
    valueOrientation: 'Neues ausprobieren & Tempo',
    description:
      'Unkonventionelle, gut vernetzte Trendsetter – eine kreative Avantgarde auf der Suche nach neuen digitalen Wegen.',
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
    socialLayer: 'Unteres bis mittleres Einkommen',
    valueOrientation: 'Tradition & Sicherheit',
    description:
      'Ältere, sparsame Menschen, die Ruhe, Verlässlichkeit und Gewohntes schätzen.',
    evolvesInto: 'Geht komplett in die Traditionelle Senioren-Mehrheit über.',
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
    socialLayer: 'Mittleres Einkommen',
    valueOrientation: 'Zwischen Tradition & Wandel',
    description:
      'Bodenständige Mitte mit Wunsch nach Halt, die der schnelle Wandel oft verunsichert.',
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
    socialLayer: 'Mittleres Einkommen',
    valueOrientation: 'Anpassung & Alltagssicherheit',
    description:
      'Die breite, praktische Mitte zwischen dem Wunsch nach Sicherheit und Flexibilität im Beruf.',
    evolvesInto: 'Teilt sich bis 2035 in alle vier Richtungen auf.',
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
    socialLayer: 'Mittleres bis gutes Einkommen',
    valueOrientation: 'Klimaschutz & Zukunft',
    description:
      'Treibt grüne Ideen voran – offen für Klimaschutz, neue Energien und moderne Technik.',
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
    socialLayer: 'Wenig Geld / Untere Schicht',
    valueOrientation: 'Zwischen Tradition & Alltagssorgen',
    description:
      'Kaum Erspartes, große Sorgen vor steigenden Preisen und das Gefühl, nicht mitzukommen.',
    evolvesInto: 'Bleibt der Kern des Digital- & Klima-Prekariats.',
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
    socialLayer: 'Wenig bis mittleres Einkommen',
    valueOrientation: 'Im Hier und Jetzt leben',
    description:
      'Untere Mitte, die Spaß und Konsum sucht und stark im Moment lebt, ohne viel zu sparen.',
    evolvesInto: 'Rutscht mehrheitlich ins Prekariat oder in die Erodierte Mitte.',
  },
];

export const AXIS_LABELS: AxisLabelSpec[] = [
  {
    id: 'axis-x-left',
    axis: 'X',
    text: 'Tradition & Bewahrung',
    subtext: 'Sicherheit · Gewohntes',
    worldPos: { x: -6.4, y: 0.25, z: 7.9 },
    accentColor: '#cbd5e1',
  },
  {
    id: 'axis-x-center',
    axis: 'X',
    text: 'X-Achse: Werte & Einstellung',
    subtext: 'Mitte',
    worldPos: { x: 0.0, y: 0.25, z: 8.35 },
    accentColor: '#f8fafc',
  },
  {
    id: 'axis-x-right',
    axis: 'X',
    text: 'Offen für Neues · Öko/Tech',
    subtext: 'Wandel',
    worldPos: { x: 6.4, y: 0.25, z: 7.9 },
    accentColor: '#7BE0B8',
  },
  {
    id: 'axis-y-front',
    axis: 'Y',
    text: 'Wenig Geld / Untere Schicht',
    subtext: 'Kaum Rücklagen',
    worldPos: { x: -10.4, y: 0.25, z: 4.5 },
    accentColor: '#F99CA8',
  },
  {
    id: 'axis-y-mid',
    axis: 'Y',
    text: 'Y-Achse: Geld & Bildung',
    subtext: 'Mittlere Schicht',
    worldPos: { x: -10.7, y: 0.25, z: 0.0 },
    accentColor: '#f8fafc',
  },
  {
    id: 'axis-y-back',
    axis: 'Y',
    text: 'Viel Geld / Oberschicht',
    subtext: 'Wohlstand · Abschlüsse',
    worldPos: { x: -10.4, y: 0.25, z: -5.0 },
    accentColor: '#7BE0B8',
  },
  {
    id: 'axis-z-top',
    axis: 'Z',
    text: 'Z-Achse: Krisenschutz 2035',
    subtext: 'Wie sicher ist man?',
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
    body: 'KI, teure Mieten und der Rentenboom lassen ähnliche Lebenswelten bis 2035 zu 6 klaren Gruppen zusammenwachsen.',
  },
  {
    number: '02',
    title: 'Die neue Z-Achse (Höhe)',
    body: 'Gleiches Einkommen reicht 2035 nicht mehr. Die Höhe (0–100) zeigt, wie gut man durch Krisen kommt: Ist der Job vor KI sicher? Reicht ein Polster für Miete und CO₂-Heizkosten? Und wie flexibel bleibt man?',
  },
  {
    number: '03',
    title: 'Gräben statt Übergänge',
    body: 'Statt dass sich Gruppen im Alltag mischen, trennen teure Wohnviertel, verschiedene Medien und fehlende Chancen die Menschen – sichtbar an den roten Gräben am Boden.',
  },
];

export const COMPARISON_ROWS: ComparisonRow[] = [
  {
    criterion: 'Aufbau des Modells',
    model2026: 'Flaches 2D-Feld: Geld & Bildung (Y) × Werte (X)',
    model2035: '3D-Raum: Geld (Y) × Werte (X) × Krisenschutz (Höhe Z)',
  },
  {
    criterion: 'Anzahl der Gruppen',
    model2026: '10 fein aufgeteilte Lebenswelten',
    model2035: '6 größere Gruppen durch starken Druck von außen',
  },
  {
    criterion: 'Abstände zwischen Gruppen',
    model2026: 'Starke Überschneidungen, man begegnet sich oft im Alltag',
    model2035: 'Klare rote Gräben durch Filterblasen & getrennte Wohnviertel',
  },
  {
    criterion: 'Worin unterscheiden sie sich?',
    model2026: 'Alltagsgeschmack, Freizeit und Konsum',
    model2035: 'KI-Können, Klimakosten und Geldpolster',
  },
  {
    criterion: 'Die breite Mitte',
    model2026: 'Stabile, breite Mitte (12 % + 11 %)',
    model2035: 'Aufgeteilt in Digital-Adaptive (15 %) und Erodierte Mitte (15 %)',
  },
];
