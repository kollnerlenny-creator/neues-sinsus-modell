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
      ? `offenen, öko-digitalen Werten (X: ${uX} %)`
      : uX <= 35
        ? `traditionellen Werten (X: ${uX} %)`
        : `ausgewogenen Werten (X: ${uX} %)`;

  const yDesc =
    uY >= 68
      ? `starker Geld- & Bildungslage (Y: ${uY} %)`
      : uY <= 34
        ? `knapper Finanzlage (Y: ${uY} %)`
        : `mittlerer Geld- & Bildungslage (Y: ${uY} %)`;

  const zDesc =
    uZ >= 68
      ? `hohem Krisenschutz (Z: ${uZ} %)`
      : uZ <= 34
        ? `niedrigem Krisenschutz (Z: ${uZ} %)`
        : `mittlerem Krisenschutz (Z: ${uZ} %)`;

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

export interface LiveDimensionSummary {
  dimension: SelfTestDimension;
  answeredCount: number;
  totalCount: number;
  scorePercent: number | null;
}

export function computeLiveDimensionScores(
  answers: Record<number, number>,
  questions: SelfTestQuestion[] = SELF_TEST_QUESTIONS,
): Record<SelfTestDimension, LiveDimensionSummary> {
  const acc: Record<
    SelfTestDimension,
    { sum: number; answeredCount: number; totalCount: number }
  > = {
    X: { sum: 0, answeredCount: 0, totalCount: 0 },
    Y: { sum: 0, answeredCount: 0, totalCount: 0 },
    Z: { sum: 0, answeredCount: 0, totalCount: 0 },
  };

  for (const q of questions) {
    acc[q.dimension].totalCount += 1;
    const raw = answers[q.id];
    if (typeof raw === 'number' && raw >= 1 && raw <= 5) {
      const clamped = Math.min(5, Math.max(1, Math.round(raw)));
      const score = q.inverted ? 6 - clamped : clamped;
      acc[q.dimension].sum += score;
      acc[q.dimension].answeredCount += 1;
    }
  }

  const toSummary = (dim: SelfTestDimension): LiveDimensionSummary => {
    const entry = acc[dim];
    const scorePercent =
      entry.answeredCount > 0
        ? Math.round(
            ((entry.sum - entry.answeredCount) / (entry.answeredCount * 4)) *
              100,
          )
        : null;
    return {
      dimension: dim,
      answeredCount: entry.answeredCount,
      totalCount: entry.totalCount,
      scorePercent,
    };
  };

  return {
    X: toSummary('X'),
    Y: toSummary('Y'),
    Z: toSummary('Z'),
  };
}

