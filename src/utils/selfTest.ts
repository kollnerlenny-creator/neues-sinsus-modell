import { MILIEUS, type MilieuId, type MilieuSpec } from '../data/milieus';

export type SelfTestDimension = 'X' | 'Y' | 'Z';

export interface SelfTestQuestion {
  id: number;
  dimension: SelfTestDimension;
  dimensionLabel: string;
  inverted: boolean;
  text: string;
}

export interface SelfTestScaleOption {
  value: 1 | 2 | 3 | 4 | 5;
  label: string;
  shortLabel: string;
}

export const SELF_TEST_SCALE_OPTIONS: SelfTestScaleOption[] = [
  { value: 1, label: 'Stimme gar nicht zu', shortLabel: 'Gar nicht' },
  { value: 2, label: 'Stimme eher nicht zu', shortLabel: 'Eher nicht' },
  { value: 3, label: 'Teils / teils', shortLabel: 'Teils / teils' },
  { value: 4, label: 'Stimme eher zu', shortLabel: 'Eher zu' },
  { value: 5, label: 'Stimme voll zu', shortLabel: 'Voll zu' },
];

export const SELF_TEST_QUESTIONS: SelfTestQuestion[] = [
  {
    id: 1,
    dimension: 'X',
    dimensionLabel: 'Dimension X · Werte',
    inverted: false,
    text: 'Für Klimaschutz und Wandel stelle ich meinen eigenen Konsum spürbar um.',
  },
  {
    id: 2,
    dimension: 'X',
    dimensionLabel: 'Dimension X · Werte',
    inverted: true,
    text: 'Tradition und Sicherheit sind mir wichtiger als schnelle Experimente.',
  },
  {
    id: 3,
    dimension: 'X',
    dimensionLabel: 'Dimension X · Werte',
    inverted: false,
    text: 'Vielfalt und neue Lebensmodelle bereichern unsere Gesellschaft.',
  },
  {
    id: 4,
    dimension: 'Y',
    dimensionLabel: 'Dimension Y · Lage & Geld',
    inverted: false,
    text: 'Ich strebe einen hohen Abschluss (z. B. Studium/Meister) und ein gutes Einkommen an.',
  },
  {
    id: 5,
    dimension: 'Y',
    dimensionLabel: 'Dimension Y · Lage & Geld',
    inverted: false,
    text: 'Erspartes, Vermögen oder Eigentum spielen in meiner Planung eine wichtige Rolle.',
  },
  {
    id: 6,
    dimension: 'Y',
    dimensionLabel: 'Dimension Y · Lage & Geld',
    inverted: true,
    text: 'Steigende Mieten, Energie- und Lebensmittelpreise schränken meinen Alltag stark ein.',
  },
  {
    id: 7,
    dimension: 'Z',
    dimensionLabel: 'Dimension Z · Krisenfestigkeit 2035',
    inverted: false,
    text: 'Ich nutze KI und digitale Tools aktiv, um effizienter zu arbeiten oder zu lernen.',
  },
  {
    id: 8,
    dimension: 'Z',
    dimensionLabel: 'Dimension Z · Krisenfestigkeit 2035',
    inverted: false,
    text: 'Mein Beruf lässt sich kaum ersetzen – oder ich steuere selbst digitale Systeme.',
  },
  {
    id: 9,
    dimension: 'Z',
    dimensionLabel: 'Dimension Z · Krisenfestigkeit 2035',
    inverted: false,
    text: 'Ich lerne neue Technik schnell und sehe berufliche Umbrüche als Chance.',
  },
  {
    id: 10,
    dimension: 'Z',
    dimensionLabel: 'Dimension Z · Krisenfestigkeit 2035',
    inverted: true,
    text: 'Bei Wirtschaftskrisen oder Jobwandel hätte ich Sorge, sozial abzurutschen.',
  },
];

export interface IdealCoord {
  x: number;
  y: number;
  z: number;
}

export const MILIEU_IDEAL_COORDS: Record<MilieuId, IdealCoord> = {
  avantgarde: { x: 88, y: 88, z: 92 },
  konservativ: { x: 22, y: 85, z: 58 },
  digital_adaptiv: { x: 75, y: 60, z: 80 },
  erodierte_mitte: { x: 48, y: 48, z: 32 },
  senioren: { x: 18, y: 42, z: 22 },
  prekariat: { x: 35, y: 15, z: 12 },
};

export interface MilieuMatchEntry {
  milieu: MilieuSpec;
  distance: number;
  weight: number;
  rawPercent: number;
  percent: number;
}

export interface SelfTestResult {
  uX: number;
  uY: number;
  uZ: number;
  uXRounded: number;
  uYRounded: number;
  uZRounded: number;
  ranked: MilieuMatchEntry[];
  topMatch: MilieuMatchEntry;
  explanation: string;
}

export const DEFAULT_SECOND_SENTENCES: Record<MilieuId, string> = {
  avantgarde:
    'Du gestaltest Technik- und Klimawandel aktiv mit und profitierst davon.',
  konservativ:
    'Vermögen und Sicherheit schützen dich, während du schnellem Wandel eher skeptisch begegnest.',
  digital_adaptiv:
    'Mit hoher Lernbereitschaft und digitalem Können gehörst du zu den beruflichen Aufsteigern.',
  erodierte_mitte:
    'Dein Profil balanciert zwischen Modernisierung, hohen Alltagskosten und Abstiegssorgen.',
  senioren:
    'Beständigkeit und Absicherung stehen für dich klar vor schnellen digitalen Umbrüchen.',
  prekariat:
    'Hohe Fixkosten bei geringem Polster belasten deinen Alltag im Modell besonders stark.',
};

function buildTwoSentenceExplanation(
  top: MilieuSpec,
  uX: number,
  uY: number,
  uZ: number,
  secondSentences: Record<MilieuId, string> = DEFAULT_SECOND_SENTENCES,
): string {
  const xDesc =
    uX >= 65
      ? `öko-digitalen Werten (X: ${uX} %)`
      : uX <= 35
        ? `traditionellen Werten (X: ${uX} %)`
        : `ausgewogenen Werten (X: ${uX} %)`;

  const yDesc =
    uY >= 68
      ? `hoher Ressourcenlage (Y: ${uY} %)`
      : uY <= 34
        ? `angespannter Finanzlage (Y: ${uY} %)`
        : `mittlerer Lage (Y: ${uY} %)`;

  const zDesc =
    uZ >= 68
      ? `hoher Resilienz (Z: ${uZ} %)`
      : uZ <= 34
        ? `niedriger Resilienz (Z: ${uZ} %)`
        : `mittlerer Resilienz (Z: ${uZ} %)`;

  return `Mit ${xDesc}, ${yDesc} und ${zDesc} passt dein Profil am besten zu „${top.name}“. ${secondSentences[top.id] ?? DEFAULT_SECOND_SENTENCES[top.id]}`;
}

export interface SelfTestOverrides {
  questions?: SelfTestQuestion[];
  milieus?: MilieuSpec[];
  idealCoords?: Record<MilieuId, IdealCoord>;
  secondSentences?: Record<MilieuId, string>;
}

export function calculateSelfTestResult(
  answers: Record<number, number>,
  overrides?: SelfTestOverrides,
): SelfTestResult {
  const activeQuestions = overrides?.questions ?? SELF_TEST_QUESTIONS;
  const activeMilieus = overrides?.milieus ?? MILIEUS;
  const activeIdealCoords = overrides?.idealCoords ?? MILIEU_IDEAL_COORDS;
  const activeSecondSentences =
    overrides?.secondSentences ?? DEFAULT_SECOND_SENTENCES;

  let sumX = 0;
  let sumY = 0;
  let sumZ = 0;
  let countX = 0;
  let countY = 0;
  let countZ = 0;

  for (const q of activeQuestions) {
    const raw = answers[q.id] ?? 3;
    const clamped = Math.min(5, Math.max(1, Math.round(raw)));
    const score = q.inverted ? 6 - clamped : clamped;
    if (q.dimension === 'X') {
      sumX += score;
      countX += 1;
    } else if (q.dimension === 'Y') {
      sumY += score;
      countY += 1;
    } else {
      sumZ += score;
      countZ += 1;
    }
  }

  // Exact normalization to 0..100 (default: 3 questions X, 3 Y, 4 Z -> /12, /12, /16)
  const uX = countX > 0 ? ((sumX - countX) / (countX * 4)) * 100 : 50;
  const uY = countY > 0 ? ((sumY - countY) / (countY * 4)) * 100 : 50;
  const uZ = countZ > 0 ? ((sumZ - countZ) / (countZ * 4)) * 100 : 50;

  const entries = activeMilieus.map((milieu) => {
    const ideal = activeIdealCoords[milieu.id] ?? MILIEU_IDEAL_COORDS[milieu.id];
    const distance = Math.sqrt(
      Math.pow(uX - ideal.x, 2) +
        Math.pow(uY - ideal.y, 2) +
        Math.pow(uZ - ideal.z, 2),
    );
    const weight = 1 / Math.pow(distance + 1, 2.5);
    return {
      milieu,
      distance,
      weight,
      rawPercent: 0,
      percent: 0,
    };
  });

  const totalWeight = entries.reduce((acc, item) => acc + item.weight, 0);

  // Raw percentages + Largest-Remainder Method (Hamilton) for guaranteed 100% sum
  const floors = entries.map((item) => {
    item.rawPercent = (item.weight / totalWeight) * 100;
    return Math.floor(item.rawPercent);
  });

  const remainders = entries.map((item, idx) => ({
    idx,
    remainder: item.rawPercent - floors[idx],
    weight: item.weight,
  }));

  remainders.sort(
    (a, b) => b.remainder - a.remainder || b.weight - a.weight,
  );

  const floorSum = floors.reduce((a, b) => a + b, 0);
  const missing = 100 - floorSum;
  for (let i = 0; i < missing; i++) {
    floors[remainders[i].idx] += 1;
  }

  entries.forEach((item, idx) => {
    item.percent = floors[idx];
  });

  const ranked = [...entries].sort(
    (a, b) =>
      b.percent - a.percent ||
      b.rawPercent - a.rawPercent ||
      a.distance - b.distance,
  );

  const uXRounded = Math.round(uX);
  const uYRounded = Math.round(uY);
  const uZRounded = Math.round(uZ);
  const topMatch = ranked[0];

  return {
    uX,
    uY,
    uZ,
    uXRounded,
    uYRounded,
    uZRounded,
    ranked,
    topMatch,
    explanation: buildTwoSentenceExplanation(
      topMatch.milieu,
      uXRounded,
      uYRounded,
      uZRounded,
      activeSecondSentences,
    ),
  };
}
