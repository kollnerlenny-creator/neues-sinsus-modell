import type {
  ClassicMilieu2026Spec,
  MilieuId,
  MilieuSpec,
} from '../data/milieus';
import {
  type ContentSectionId,
  createDefaultSiteContent,
  type SiteContentState,
} from '../data/siteContentDefaults';
import {
  CANONICAL_MILIEU_TRANSITIONS,
  type ClassicMilieu2026Id,
  MILIEU_2026_SPLIT_SUMMARY,
  MILIEU_2035_MERGE_SUMMARY,
} from './milieuFlows';

export interface GlobalTransformResult {
  nextState: SiteContentState;
  changedSections: ContentSectionId[];
}

export interface GlobalReplaceResult extends GlobalTransformResult {
  occurrenceCount: number;
}

const PROTECTED_TEXT_KEYS = new Set([
  'sectionId',
  'id',
  'milieuId',
  'href',
  'colorHex',
  'emissiveHex',
  'accentColor',
  'color',
  'accent',
  'trend',
  'dimension',
  'shapeVariant',
  'axis',
]);

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

interface RenamePair {
  from: string;
  to: string;
  notPrecededBy?: string;
}

const MIN_CASCADE_TERM_LENGTH = 4;

function buildSafeTermRegex(from: string, notPrecededBy?: string): RegExp {
  const escaped = escapeRegExp(from);
  const startsWithWord = /^[\p{L}\p{N}]/u.test(from);
  const endsWithWord = /[\p{L}\p{N}]$/u.test(from);
  const notPrev = notPrecededBy ? `(?<!${escapeRegExp(notPrecededBy)})` : '';
  const prefix = startsWithWord ? '(?<![\\p{L}\\p{N}])' : '';
  const suffix = endsWithWord ? '(?![\\p{L}\\p{N}])' : '';
  return new RegExp(`${notPrev}${prefix}${escaped}${suffix}`, 'u');
}

function replacePairInString(
  input: string,
  pairs: RenamePair[],
): string {
  const validPairs = pairs.filter(
    ({ from, to }) =>
      from.trim().length >= MIN_CASCADE_TERM_LENGTH && from !== to,
  );
  if (validPairs.length === 0) return input;

  // Preserve already-applied target labels when a custom name contains an old term as a substring
  const activeFroms = new Set(validPairs.map((p) => p.from));
  const guardPairs: RenamePair[] = [];
  for (const { to } of validPairs) {
    if (to.trim().length >= MIN_CASCADE_TERM_LENGTH && !activeFroms.has(to)) {
      guardPairs.push({ from: to, to });
    }
  }

  // Single-pass alternation prevents sequential pairs from corrupting each other's output
  const sorted = [...validPairs, ...guardPairs].sort(
    (a, b) => b.from.length - a.from.length,
  );
  const map = new Map<string, string>();
  const parts: string[] = [];
  for (const { from, to, notPrecededBy } of sorted) {
    if (!map.has(from)) {
      map.set(from, to);
      const regex = buildSafeTermRegex(from, notPrecededBy);
      parts.push(regex.source);
    }
  }
  if (parts.length === 0) return input;

  const combined = new RegExp(parts.join('|'), 'gu');
  return input.replace(combined, (matched) => map.get(matched) ?? matched);
}

function cascadePairsIntoFlowFallbacks(
  nextState: SiteContentState,
  pairs: RenamePair[],
  changed: Set<ContentSectionId>,
) {
  if (pairs.length === 0) return;

  // Cascade into milieus_2026 splitSummary fallbacks
  let m26Changed = false;
  const next26 = nextState.milieus_2026.classicMilieus.map((m) => {
    const base = m.splitSummary ?? MILIEU_2026_SPLIT_SUMMARY[m.id as ClassicMilieu2026Id] ?? '';
    const updated = replacePairInString(base, pairs);
    if (updated !== base) {
      m26Changed = true;
      return { ...m, splitSummary: updated };
    }
    return m;
  });
  if (m26Changed) {
    nextState.milieus_2026 = { ...nextState.milieus_2026, classicMilieus: next26 };
    changed.add('milieus_2026');
  }

  // Cascade into milieus_2035 mergeSummary fallbacks
  let m35Changed = false;
  const next35 = nextState.milieus_2035.milieus.map((m) => {
    const base = m.mergeSummary ?? MILIEU_2035_MERGE_SUMMARY[m.id] ?? '';
    const updated = replacePairInString(base, pairs);
    if (updated !== base) {
      m35Changed = true;
      return { ...m, mergeSummary: updated };
    }
    return m;
  });
  if (m35Changed) {
    nextState.milieus_2035 = { ...nextState.milieus_2035, milieus: next35 };
    changed.add('milieus_2035');
  }

  // Cascade into transition reason fallbacks
  const overrides = { ...(nextState.distribution.flowTransitions ?? {}) };
  let transChanged = false;
  for (const tr of CANONICAL_MILIEU_TRANSITIONS) {
    const key = `${tr.sourceId}->${tr.targetId}`;
    const curSplit = overrides[key]?.splitReason || tr.splitReason;
    const curMerge = overrides[key]?.mergeReason || tr.mergeReason;
    const nextSplit = replacePairInString(curSplit, pairs);
    const nextMerge = replacePairInString(curMerge, pairs);
    if (nextSplit !== curSplit || nextMerge !== curMerge) {
      overrides[key] = { splitReason: nextSplit, mergeReason: nextMerge };
      transChanged = true;
    }
  }
  if (transChanged) {
    nextState.distribution = {
      ...nextState.distribution,
      flowTransitions: overrides,
    };
    changed.add('distribution');
  }
}

function replaceTextInSectionStrings<T>(
  value: T,
  pairs: RenamePair[],
  currentKey?: string,
  extraProtectedKeys?: Set<string>,
): { value: T; changed: boolean } {
  if (pairs.length === 0) return { value, changed: false };

  if (typeof value === 'string') {
    if (
      currentKey &&
      (PROTECTED_TEXT_KEYS.has(currentKey) || extraProtectedKeys?.has(currentKey))
    ) {
      return { value, changed: false };
    }
    const next = replacePairInString(value, pairs);
    return { value: next as unknown as T, changed: next !== value };
  }

  if (Array.isArray(value)) {
    let anyChanged = false;
    const nextArr = value.map((item) => {
      const res = replaceTextInSectionStrings(
        item,
        pairs,
        undefined,
        extraProtectedKeys,
      );
      if (res.changed) anyChanged = true;
      return res.value;
    });
    return {
      value: (anyChanged ? nextArr : value) as unknown as T,
      changed: anyChanged,
    };
  }

  if (value && typeof value === 'object') {
    let anyChanged = false;
    const entries = Object.entries(value as Record<string, unknown>);
    const nextObj: Record<string, unknown> = {};
    for (const [k, v] of entries) {
      if (
        typeof v === 'string' &&
        (PROTECTED_TEXT_KEYS.has(k) || extraProtectedKeys?.has(k))
      ) {
        nextObj[k] = v;
        continue;
      }
      const res = replaceTextInSectionStrings(v, pairs, k, extraProtectedKeys);
      if (res.changed) anyChanged = true;
      nextObj[k] = res.value;
    }
    return {
      value: (anyChanged ? nextObj : value) as T,
      changed: anyChanged,
    };
  }

  return { value, changed: false };
}

const MILIEU_LABEL_KEYS = new Set(['name', 'shortName']);

function cascadePairsIntoAllSections(
  nextState: SiteContentState,
  pairs: RenamePair[],
  changed: Set<ContentSectionId>,
) {
  if (pairs.length === 0) return;
  const sectionsToCascade: ContentSectionId[] = [
    'meta',
    'milieus_2035',
    'milieus_2026',
    'axes_rifts',
    'transformation',
    'distribution',
    'self_test',
  ];
  for (const secId of sectionsToCascade) {
    const protectedExtra =
      secId === 'milieus_2035' || secId === 'milieus_2026'
        ? MILIEU_LABEL_KEYS
        : undefined;
    const res = replaceTextInSectionStrings(
      nextState[secId],
      pairs,
      undefined,
      protectedExtra,
    );
    if (res.changed) {
      (nextState as unknown as Record<ContentSectionId, unknown>)[secId] =
        res.value;
      changed.add(secId);
    }
  }
  cascadePairsIntoFlowFallbacks(nextState, pairs, changed);
}

// Primary distribution shift / calc step / hero shift indices associated with specific 2035 milieus
const MILIEU_2035_TO_SHIFT_INDEX: Partial<Record<MilieuId, number>> = {
  senioren: 0,
  erodierte_mitte: 1,
  prekariat: 2,
  avantgarde: 3,
};

const MILIEU_2035_TO_CALC_STEP_INDEX: Partial<Record<MilieuId, number>> = {
  senioren: 0,
  erodierte_mitte: 1,
  prekariat: 2,
  avantgarde: 3,
};

const MILIEU_2035_TO_HERO_SHIFT_INDEX: Partial<Record<MilieuId, number>> = {
  avantgarde: 1,
  senioren: 2,
};

const MILIEU_2035_DEFAULT_ALIASES: Record<
  MilieuId,
  Array<{ from: string; target: 'name' | 'shortName'; notPrecededBy?: string }>
> = {
  avantgarde: [
    { from: 'Tech-Ökologischen Avantgarde', target: 'name' },
    { from: 'Tech-Ökologischer Avantgarde', target: 'name' },
    { from: 'Tech-Öko-Avantgarde', target: 'shortName' },
    { from: 'ökologisch-digitalen Avantgarde', target: 'name' },
    { from: 'Avantgarde', target: 'shortName', notPrecededBy: 'kreative ' },
  ],
  konservativ: [
    { from: 'Konservativ-Etablierten Besitzstandswahrern', target: 'name' },
    { from: 'Konservativ-Etablierten Besitzstandswahrer', target: 'name' },
    { from: 'Konservativ-Etablierten', target: 'shortName' },
    { from: 'Konservativ-Etablierte', target: 'shortName' },
    { from: 'Besitzstandswahrern', target: 'name' },
    { from: 'Besitzstandswahrer', target: 'name' },
    { from: 'Bewahrern', target: 'shortName' },
    { from: 'Bewahrer', target: 'shortName' },
  ],
  digital_adaptiv: [
    { from: 'Digital-Adaptiven Leistungs-Milieu', target: 'name' },
    { from: 'Digital-Adaptive Leistungs-Milieu', target: 'name' },
    { from: 'Digital-Adaptiven Milieu', target: 'shortName' },
    { from: 'Digital-Adaptive Milieu', target: 'shortName' },
    { from: 'Digital-Adaptives Milieu', target: 'shortName' },
    { from: 'Digital-Adaptive', target: 'shortName' },
  ],
  erodierte_mitte: [
    { from: 'Erodierten Mitte – Verunsicherte Arbeitnehmer', target: 'name' },
    { from: 'verunsicherten Arbeitnehmer in der Mitte', target: 'name' },
    { from: 'verunsicherten Arbeitnehmer', target: 'name' },
    { from: 'Erodierten Mitte', target: 'shortName' },
    { from: 'erodierten Mitte', target: 'shortName' },
    { from: 'erodierte Mitte', target: 'shortName' },
    { from: 'verunsicherten Mitte', target: 'shortName' },
  ],
  senioren: [
    { from: 'Traditionellen Senioren-Mehrheit', target: 'name' },
    { from: 'traditionelle Senioren-Mehrheit', target: 'name' },
    { from: 'Traditionellen Senioren', target: 'shortName' },
    { from: 'Senioren-Mehrheit', target: 'name' },
  ],
  prekariat: [
    { from: 'Abgehängten Digital- & Klima-Prekariat', target: 'name' },
    { from: 'abgehängten Digital- & Klima-Prekariat', target: 'name' },
    { from: 'Abgehängtes Prekariat', target: 'name' },
    { from: 'Abgehängte Prekariat', target: 'name' },
    { from: 'abgehängten Prekariat', target: 'name' },
    { from: 'Prekariat', target: 'shortName' },
  ],
};

const MILIEU_2026_DEFAULT_ALIASES: Record<
  string,
  Array<{ from: string; target: 'name' | 'shortName' }>
> = {
  c2026_konservativ_gehoben: [
    { from: 'Konservativ-Gehobenen Milieus', target: 'name' },
    { from: 'Konservativ-Gehobenen Milieu', target: 'name' },
    { from: 'Konservativ-Gehobenen', target: 'shortName' },
  ],
  c2026_postmateriell: [
    { from: 'Postmateriellen Milieus', target: 'name' },
    { from: 'Postmateriellen Milieu', target: 'name' },
    { from: 'Postmateriellen', target: 'shortName' },
    { from: 'Postmaterielle', target: 'shortName' },
  ],
  c2026_performer: [
    { from: 'Milieus der Performer', target: 'name' },
    { from: 'Performern', target: 'shortName' },
  ],
  c2026_expeditiv: [
    { from: 'Expeditiven Milieus', target: 'name' },
    { from: 'Expeditiven Milieu', target: 'name' },
    { from: 'Expeditiven', target: 'shortName' },
  ],
  c2026_traditionell: [
    { from: 'Traditionellen Milieus', target: 'name' },
    { from: 'Traditionellen Milieu', target: 'name' },
  ],
  c2026_nostalgisch_buergerlich: [
    { from: 'Nostalgisch-Bürgerlichen Milieus', target: 'name' },
    { from: 'Nostalgisch-Bürgerlichen Milieu', target: 'name' },
    { from: 'Nostalgisch-Bürgerlichen', target: 'shortName' },
    { from: 'Nostalgisch-Bürgerliche', target: 'shortName' },
  ],
  c2026_adaptiv_pragmatisch: [
    { from: 'Adaptiv-Pragmatischen Mitte', target: 'name' },
  ],
  c2026_neo_oekologisch: [
    { from: 'Neo-Ökologischen Milieus', target: 'name' },
    { from: 'Neo-Ökologischen Milieu', target: 'name' },
    { from: 'Neo-Ökologischen', target: 'shortName' },
    { from: 'Neo-Ökologen', target: 'shortName' },
  ],
  c2026_konsum_hedonistisch: [
    { from: 'Konsum-Hedonistischen Milieus', target: 'name' },
    { from: 'Konsum-Hedonistischen Milieu', target: 'name' },
    { from: 'Konsum-Hedonistischen', target: 'shortName' },
    { from: 'Konsum-Hedonisten', target: 'shortName' },
    { from: 'Konsum-Hedonismus', target: 'shortName' },
    { from: 'Konsum-Milieu', target: 'shortName' },
  ],
  c2026_prekaer: [
    { from: 'Prekären Milieus', target: 'name' },
    { from: 'Prekären Milieu', target: 'name' },
  ],
};

function collectActiveLabelsExcluding(
  state: SiteContentState,
  excludeId: string,
): Set<string> {
  const active = new Set<string>();
  for (const m of state.milieus_2035.milieus) {
    if (m.id === excludeId) continue;
    active.add(m.name);
    active.add(m.shortName);
  }
  for (const m of state.milieus_2026.classicMilieus) {
    if (m.id === excludeId) continue;
    active.add(m.name);
    active.add(m.shortName);
  }
  return active;
}

function buildRenamePairsFor2035Milieu(
  state: SiteContentState,
  defaults: SiteContentState,
  milieuId: MilieuId,
  prevName: string,
  prevShortName: string,
  nextName: string,
  nextShortName: string,
): RenamePair[] {
  const def = defaults.milieus_2035.milieus.find((m) => m.id === milieuId);
  const otherActive = collectActiveLabelsExcluding(state, milieuId);
  const pairs: RenamePair[] = [];

  if (nextName !== prevName && prevName.trim().length >= MIN_CASCADE_TERM_LENGTH) {
    pairs.push({ from: prevName, to: nextName });
  }
  if (
    nextShortName !== prevShortName &&
    prevShortName !== prevName &&
    prevShortName.trim().length >= MIN_CASCADE_TERM_LENGTH
  ) {
    pairs.push({ from: prevShortName, to: nextShortName });
  }

  if (def) {
    if (
      nextName !== def.name &&
      !otherActive.has(def.name) &&
      def.name.length >= MIN_CASCADE_TERM_LENGTH
    ) {
      pairs.push({ from: def.name, to: nextName });
    }
    if (
      nextShortName !== def.shortName &&
      def.shortName !== def.name &&
      !otherActive.has(def.shortName) &&
      def.shortName.length >= MIN_CASCADE_TERM_LENGTH
    ) {
      pairs.push({ from: def.shortName, to: nextShortName });
    }
    for (const alias of MILIEU_2035_DEFAULT_ALIASES[milieuId] ?? []) {
      const targetVal = alias.target === 'name' ? nextName : nextShortName;
      const defVal = alias.target === 'name' ? def.name : def.shortName;
      if (
        targetVal !== defVal &&
        targetVal !== alias.from &&
        !otherActive.has(alias.from)
      ) {
        pairs.push({
          from: alias.from,
          to: targetVal,
          ...(alias.notPrecededBy ? { notPrecededBy: alias.notPrecededBy } : {}),
        });
      }
    }
  }

  return pairs;
}

function buildRenamePairsFor2026Milieu(
  state: SiteContentState,
  defaults: SiteContentState,
  classicId: string,
  prevName: string,
  prevShortName: string,
  nextName: string,
  nextShortName: string,
): RenamePair[] {
  const def = defaults.milieus_2026.classicMilieus.find((m) => m.id === classicId);
  const otherActive = collectActiveLabelsExcluding(state, classicId);
  const pairs: RenamePair[] = [];

  if (nextName !== prevName && prevName.trim().length >= MIN_CASCADE_TERM_LENGTH) {
    pairs.push({ from: prevName, to: nextName });
  }
  if (
    nextShortName !== prevShortName &&
    prevShortName !== prevName &&
    prevShortName.trim().length >= MIN_CASCADE_TERM_LENGTH
  ) {
    pairs.push({ from: prevShortName, to: nextShortName });
  }

  if (def) {
    if (
      nextName !== def.name &&
      !otherActive.has(def.name) &&
      def.name.length >= MIN_CASCADE_TERM_LENGTH
    ) {
      pairs.push({ from: def.name, to: nextName });
    }
    if (
      nextShortName !== def.shortName &&
      def.shortName !== def.name &&
      !otherActive.has(def.shortName) &&
      def.shortName.length >= MIN_CASCADE_TERM_LENGTH
    ) {
      pairs.push({ from: def.shortName, to: nextShortName });
    }
    for (const alias of MILIEU_2026_DEFAULT_ALIASES[classicId] ?? []) {
      const targetVal = alias.target === 'name' ? nextName : nextShortName;
      const defVal = alias.target === 'name' ? def.name : def.shortName;
      if (
        targetVal !== defVal &&
        targetVal !== alias.from &&
        !otherActive.has(alias.from)
      ) {
        pairs.push({ from: alias.from, to: targetVal });
      }
    }
  }

  return pairs;
}

/**
 * Updates a 2035 milieu globally across all 7 SiteContent sections:
 * - Renames old name / shortName & inflected occurrences across texts, cards, causal chains & self-test
 * - Cascades colorHex changes to sub-groups, distribution cards, calculation steps & hero shifts
 * - Cascades share2035 updates to sub-group badges
 * - Syncs elevation2035 proportionally if resilienceScore changes (unless explicit elevation2035 given)
 */
export function updateMilieu2035Globally(
  state: SiteContentState,
  milieuId: MilieuId,
  patch: Partial<MilieuSpec>,
): GlobalTransformResult {
  const prevMilieu = state.milieus_2035.milieus.find((m) => m.id === milieuId);
  if (!prevMilieu) {
    return { nextState: state, changedSections: [] };
  }

  const defaults = createDefaultSiteContent();
  const nextState = structuredClone(state);
  const changed = new Set<ContentSectionId>();

  const nextName =
    typeof patch.name === 'string' && patch.name.trim().length > 0
      ? patch.name.trim()
      : prevMilieu.name;
  const nextShortName =
    typeof patch.shortName === 'string' && patch.shortName.trim().length > 0
      ? patch.shortName.trim()
      : prevMilieu.shortName;

  const renamePairs =
    nextName !== prevMilieu.name || nextShortName !== prevMilieu.shortName
      ? buildRenamePairsFor2035Milieu(
          state,
          defaults,
          milieuId,
          prevMilieu.name,
          prevMilieu.shortName,
          nextName,
          nextShortName,
        )
      : [];

  // 2. Cascade name changes across all sections BEFORE writing final patch onto target milieu
  if (renamePairs.length > 0) {
    cascadePairsIntoAllSections(nextState, renamePairs, changed);
  }

  // 3. Apply explicit patch onto target 2035 milieu (ensuring exact values)
  const effectivePatch: Partial<MilieuSpec> = { ...patch };
  if (
    typeof patch.resilienceScore === 'number' &&
    patch.elevation2035 === undefined
  ) {
    // Keep 3D floating height aligned with resilience Z score (1.0 .. 7.4 range)
    const clampedZ = Math.max(0, Math.min(100, patch.resilienceScore));
    effectivePatch.elevation2035 =
      Math.round((0.8 + (clampedZ / 100) * 6.5) * 100) / 100;
  }
  if (typeof patch.colorHex === 'string' && patch.emissiveHex === undefined) {
    effectivePatch.emissiveHex = patch.colorHex;
  }

  nextState.milieus_2035 = {
    ...nextState.milieus_2035,
    milieus: nextState.milieus_2035.milieus.map((m) =>
      m.id === milieuId ? { ...m, ...effectivePatch } : m,
    ),
  };
  changed.add('milieus_2035');

  // 4. Sync exact subGroup fields (name, color, share) & primary visual accents in distribution / transformation / meta
  const updatedMilieu = nextState.milieus_2035.milieus.find(
    (m) => m.id === milieuId,
  )!;

  let distModified = false;
  const nextShifts = nextState.distribution.causalShifts.map((shift, idx) => {
    let updatedShift = shift;
    if (
      patch.colorHex &&
      MILIEU_2035_TO_SHIFT_INDEX[milieuId] === idx &&
      shift.accentColor !== updatedMilieu.colorHex
    ) {
      updatedShift = { ...updatedShift, accentColor: updatedMilieu.colorHex };
      distModified = true;
    }

    if (shift.subGroups) {
      let sgChanged = false;
      const nextSubGroups = shift.subGroups.map((sg) => {
        if (sg.milieuId !== milieuId) return sg;
        sgChanged = true;
        return {
          ...sg,
          name: updatedMilieu.name,
          color: updatedMilieu.colorHex,
          share:
            typeof patch.share2035 === 'number'
              ? `${updatedMilieu.share2035} %`
              : sg.share,
        };
      });
      if (sgChanged) {
        updatedShift = { ...updatedShift, subGroups: nextSubGroups };
        distModified = true;
      }
    }
    return updatedShift;
  });

  if (distModified) {
    nextState.distribution = {
      ...nextState.distribution,
      causalShifts: nextShifts,
    };
    changed.add('distribution');
  }

  if (patch.colorHex) {
    const calcIdx = MILIEU_2035_TO_CALC_STEP_INDEX[milieuId];
    if (
      calcIdx !== undefined &&
      nextState.transformation.calcSteps[calcIdx]
    ) {
      nextState.transformation = {
        ...nextState.transformation,
        calcSteps: nextState.transformation.calcSteps.map((st, idx) =>
          idx === calcIdx ? { ...st, color: updatedMilieu.colorHex } : st,
        ),
      };
      changed.add('transformation');
    }

    const heroIdx = MILIEU_2035_TO_HERO_SHIFT_INDEX[milieuId];
    if (heroIdx !== undefined && nextState.meta.heroShifts[heroIdx]) {
      nextState.meta = {
        ...nextState.meta,
        heroShifts: nextState.meta.heroShifts.map((hs, idx) =>
          idx === heroIdx ? { ...hs, accent: updatedMilieu.colorHex } : hs,
        ),
      };
      changed.add('meta');
    }
  }

  return {
    nextState,
    changedSections: Array.from(changed),
  };
}

/**
 * Updates a classic 2026 milieu globally across all sections:
 * - Updates milieus_2026 (immediately propagates to 3D 2026 mode & Flow Diagram)
 * - Cascades name / shortName renames to origin descriptions, causal shifts, comparison rows, etc.
 */
export function updateMilieu2026Globally(
  state: SiteContentState,
  classicId: string,
  patch: Partial<ClassicMilieu2026Spec>,
): GlobalTransformResult {
  const prevMilieu = state.milieus_2026.classicMilieus.find(
    (m) => m.id === classicId,
  );
  if (!prevMilieu) {
    return { nextState: state, changedSections: [] };
  }

  const defaults = createDefaultSiteContent();
  const nextState = structuredClone(state);
  const changed = new Set<ContentSectionId>();

  const nextName =
    typeof patch.name === 'string' && patch.name.trim().length > 0
      ? patch.name.trim()
      : prevMilieu.name;
  const nextShortName =
    typeof patch.shortName === 'string' && patch.shortName.trim().length > 0
      ? patch.shortName.trim()
      : prevMilieu.shortName;

  const renamePairs =
    nextName !== prevMilieu.name || nextShortName !== prevMilieu.shortName
      ? buildRenamePairsFor2026Milieu(
          state,
          defaults,
          classicId,
          prevMilieu.name,
          prevMilieu.shortName,
          nextName,
          nextShortName,
        )
      : [];

  if (renamePairs.length > 0) {
    cascadePairsIntoAllSections(nextState, renamePairs, changed);
  }

  nextState.milieus_2026 = {
    ...nextState.milieus_2026,
    classicMilieus: nextState.milieus_2026.classicMilieus.map((m) =>
      m.id === classicId ? { ...m, ...patch } : m,
    ),
  };
  changed.add('milieus_2026');

  return {
    nextState,
    changedSections: Array.from(changed),
  };
}

/**
 * Re-synchronizes any lingering default/inflected milieu names across all sections and flow texts
 * whenever milieus already carry custom names.
 */
export function syncAllMilieuNamesAcrossSite(
  state: SiteContentState,
): GlobalTransformResult {
  const defaults = createDefaultSiteContent();
  const nextState = structuredClone(state);
  const changed = new Set<ContentSectionId>();
  const allPairs: RenamePair[] = [];

  for (const cur of nextState.milieus_2035.milieus) {
    const def = defaults.milieus_2035.milieus.find((m) => m.id === cur.id);
    if (!def) continue;
    if (cur.name !== def.name || cur.shortName !== def.shortName) {
      allPairs.push(
        ...buildRenamePairsFor2035Milieu(
          nextState,
          defaults,
          cur.id,
          def.name,
          def.shortName,
          cur.name,
          cur.shortName,
        ),
      );
    }
  }
  for (const cur of nextState.milieus_2026.classicMilieus) {
    const def = defaults.milieus_2026.classicMilieus.find((m) => m.id === cur.id);
    if (!def) continue;
    if (cur.name !== def.name || cur.shortName !== def.shortName) {
      allPairs.push(
        ...buildRenamePairsFor2026Milieu(
          nextState,
          defaults,
          cur.id,
          def.name,
          def.shortName,
          cur.name,
          cur.shortName,
        ),
      );
    }
  }

  if (allPairs.length > 0) {
    cascadePairsIntoAllSections(nextState, allPairs, changed);
  }

  return {
    nextState,
    changedSections: Array.from(changed),
  };
}

function walkCountMatches(
  value: unknown,
  regex: RegExp,
  currentKey?: string,
): number {
  if (typeof value === 'string') {
    if (currentKey && PROTECTED_TEXT_KEYS.has(currentKey)) return 0;
    const matches = value.match(regex);
    return matches ? matches.length : 0;
  }
  if (Array.isArray(value)) {
    return value.reduce((sum, item) => sum + walkCountMatches(item, regex), 0);
  }
  if (value && typeof value === 'object') {
    let total = 0;
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      total += walkCountMatches(v, regex, k);
    }
    return total;
  }
  return 0;
}

function walkReplaceMatches<T>(
  value: T,
  regex: RegExp,
  replacement: string,
  currentKey?: string,
): { value: T; count: number } {
  if (typeof value === 'string') {
    if (currentKey && PROTECTED_TEXT_KEYS.has(currentKey)) {
      return { value, count: 0 };
    }
    const matches = value.match(regex);
    if (!matches || matches.length === 0) return { value, count: 0 };
    const next = value.replace(regex, () => replacement);
    return { value: next as unknown as T, count: matches.length };
  }
  if (Array.isArray(value)) {
    let total = 0;
    const nextArr = value.map((item) => {
      const res = walkReplaceMatches(item, regex, replacement);
      total += res.count;
      return res.value;
    });
    return {
      value: (total > 0 ? nextArr : value) as unknown as T,
      count: total,
    };
  }
  if (value && typeof value === 'object') {
    let total = 0;
    const nextObj: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      const res = walkReplaceMatches(v, regex, replacement, k);
      total += res.count;
      nextObj[k] = res.value;
    }
    return {
      value: (total > 0 ? nextObj : value) as T,
      count: total,
    };
  }
  return { value, count: 0 };
}

export function countGlobalTextMatches(
  state: SiteContentState,
  search: string,
  caseSensitive = false,
): { totalMatches: number; sectionCount: number } {
  const needle = search.trim();
  if (!needle) return { totalMatches: 0, sectionCount: 0 };
  const regex = new RegExp(escapeRegExp(needle), caseSensitive ? 'g' : 'gi');

  let totalMatches = 0;
  const matchedSections = new Set<ContentSectionId>();
  const sections: ContentSectionId[] = [
    'meta',
    'milieus_2035',
    'milieus_2026',
    'axes_rifts',
    'transformation',
    'distribution',
    'self_test',
  ];

  for (const sec of sections) {
    const c = walkCountMatches(state[sec], regex);
    if (c > 0) {
      totalMatches += c;
      matchedSections.add(sec);
    }
  }

  // Also check un-materialized static Flow Diagram fallbacks
  for (const m of state.milieus_2026.classicMilieus) {
    if (m.splitSummary === undefined) {
      const fallback = MILIEU_2026_SPLIT_SUMMARY[m.id as ClassicMilieu2026Id];
      const matches = fallback?.match(regex);
      if (matches && matches.length > 0) {
        totalMatches += matches.length;
        matchedSections.add('milieus_2026');
      }
    }
  }
  for (const m of state.milieus_2035.milieus) {
    if (m.mergeSummary === undefined) {
      const fallback = MILIEU_2035_MERGE_SUMMARY[m.id];
      const matches = fallback?.match(regex);
      if (matches && matches.length > 0) {
        totalMatches += matches.length;
        matchedSections.add('milieus_2035');
      }
    }
  }
  const overrides = state.distribution.flowTransitions ?? {};
  for (const tr of CANONICAL_MILIEU_TRANSITIONS) {
    const key = `${tr.sourceId}->${tr.targetId}`;
    const existing = overrides[key];
    if (!existing?.splitReason) {
      const matches = tr.splitReason.match(regex);
      if (matches && matches.length > 0) {
        totalMatches += matches.length;
        matchedSections.add('distribution');
      }
    }
    if (!existing?.mergeReason) {
      const matches = tr.mergeReason.match(regex);
      if (matches && matches.length > 0) {
        totalMatches += matches.length;
        matchedSections.add('distribution');
      }
    }
  }

  return { totalMatches, sectionCount: matchedSections.size };
}

export function replaceTextGlobally(
  state: SiteContentState,
  search: string,
  replace: string,
  caseSensitive = false,
): GlobalReplaceResult {
  const needle = search.trim();
  if (!needle) {
    return { nextState: state, changedSections: [], occurrenceCount: 0 };
  }
  const regex = new RegExp(escapeRegExp(needle), caseSensitive ? 'g' : 'gi');
  const nextState = structuredClone(state);
  const changedSet = new Set<ContentSectionId>();
  let occurrenceCount = 0;

  const sections: ContentSectionId[] = [
    'meta',
    'milieus_2035',
    'milieus_2026',
    'axes_rifts',
    'transformation',
    'distribution',
    'self_test',
  ];

  for (const sec of sections) {
    const res = walkReplaceMatches(nextState[sec], regex, replace);
    if (res.count > 0) {
      (nextState as unknown as Record<ContentSectionId, unknown>)[sec] =
        res.value;
      changedSet.add(sec);
      occurrenceCount += res.count;
    }
  }

  // Also replace inside un-materialized Flow Diagram fallbacks
  let m26FallbackChanged = false;
  const next26 = nextState.milieus_2026.classicMilieus.map((m) => {
    if (m.splitSummary !== undefined) return m;
    const fallback = MILIEU_2026_SPLIT_SUMMARY[m.id as ClassicMilieu2026Id];
    if (!fallback) return m;
    const matches = fallback.match(regex);
    if (!matches || matches.length === 0) return m;
    m26FallbackChanged = true;
    occurrenceCount += matches.length;
    return { ...m, splitSummary: fallback.replace(regex, () => replace) };
  });
  if (m26FallbackChanged) {
    nextState.milieus_2026 = { ...nextState.milieus_2026, classicMilieus: next26 };
    changedSet.add('milieus_2026');
  }

  let m35FallbackChanged = false;
  const next35 = nextState.milieus_2035.milieus.map((m) => {
    if (m.mergeSummary !== undefined) return m;
    const fallback = MILIEU_2035_MERGE_SUMMARY[m.id];
    if (!fallback) return m;
    const matches = fallback.match(regex);
    if (!matches || matches.length === 0) return m;
    m35FallbackChanged = true;
    occurrenceCount += matches.length;
    return { ...m, mergeSummary: fallback.replace(regex, () => replace) };
  });
  if (m35FallbackChanged) {
    nextState.milieus_2035 = { ...nextState.milieus_2035, milieus: next35 };
    changedSet.add('milieus_2035');
  }

  const overrides = { ...(nextState.distribution.flowTransitions ?? {}) };
  let transFallbackChanged = false;
  for (const tr of CANONICAL_MILIEU_TRANSITIONS) {
    const key = `${tr.sourceId}->${tr.targetId}`;
    const existing = overrides[key];
    let splitReason = existing?.splitReason ?? '';
    let mergeReason = existing?.mergeReason ?? '';
    let entryChanged = false;

    if (!existing?.splitReason) {
      const mSplit = tr.splitReason.match(regex);
      if (mSplit && mSplit.length > 0) {
        splitReason = tr.splitReason.replace(regex, () => replace);
        occurrenceCount += mSplit.length;
        entryChanged = true;
      } else {
        splitReason = tr.splitReason;
      }
    }
    if (!existing?.mergeReason) {
      const mMerge = tr.mergeReason.match(regex);
      if (mMerge && mMerge.length > 0) {
        mergeReason = tr.mergeReason.replace(regex, () => replace);
        occurrenceCount += mMerge.length;
        entryChanged = true;
      } else {
        mergeReason = tr.mergeReason;
      }
    }
    if (entryChanged) {
      overrides[key] = { splitReason, mergeReason };
      transFallbackChanged = true;
    }
  }
  if (transFallbackChanged) {
    nextState.distribution = {
      ...nextState.distribution,
      flowTransitions: overrides,
    };
    changedSet.add('distribution');
  }

  return {
    nextState,
    changedSections: Array.from(changedSet),
    occurrenceCount,
  };
}

// ---------------------------------------------------------------------------
// Corruption Detection & Self-Healing (recovers keystroke-cascade artifacts)
// ---------------------------------------------------------------------------

function hasMirroredArtifact(token: string): boolean {
  const lettersOnly = token.toLowerCase().replace(/[^a-zäöüß]/g, '');
  if (lettersOnly.length < 18) return false;
  for (let i = 0; i <= lettersOnly.length - 8; i++) {
    const sub = lettersOnly.slice(i, i + 8);
    const rev = [...sub].reverse().join('');
    if (sub !== rev && lettersOnly.includes(rev)) {
      return true;
    }
  }
  return false;
}

export function isCorruptedText(
  value: string,
  knownCustomLabels: Set<string> = new Set(),
  defaultWords: Set<string> = new Set(),
): boolean {
  if (!value || typeof value !== 'string') return false;
  const tokens = value.split(/[\s"',.;:!?()[\]{}]+/).filter(Boolean);
  for (const tok of tokens) {
    if (tok.startsWith('http://') || tok.startsWith('https://')) continue;
    if (hasMirroredArtifact(tok)) return true;
    if (tok.length >= 48 && !knownCustomLabels.has(tok)) {
      return true;
    }
  }
  // Catch custom milieu labels glued directly into the interior of another word without spaces/hyphens
  for (const custom of knownCustomLabels) {
    if (custom.length < 6) continue;
    let searchFrom = 0;
    while (searchFrom < value.length) {
      const idx = value.indexOf(custom, searchFrom);
      if (idx === -1) break;
      const charBefore = idx > 0 ? value.slice(idx - 1, idx) : '';
      const charAfter = value.slice(idx + custom.length, idx + custom.length + 1);
      const gluedLeft = charBefore !== '' && /\p{L}/u.test(charBefore);
      const gluedRight = charAfter !== '' && /\p{L}/u.test(charAfter);
      if (gluedLeft || gluedRight) {
        // Extract full surrounding token; if it's a verbatim default German word (e.g. "Vermögensaufbau"), it's not corruption
        let start = idx;
        while (start > 0 && /[\p{L}\p{N}-]/u.test(value[start - 1])) start--;
        let end = idx + custom.length;
        while (end < value.length && /[\p{L}\p{N}-]/u.test(value[end])) end++;
        const surroundingToken = value.slice(start, end).toLowerCase();
        if (!defaultWords.has(surroundingToken)) {
          return true;
        }
      }
      searchFrom = idx + custom.length;
    }
  }
  return false;
}

function collectDefaultWords(defaults: SiteContentState): Set<string> {
  const words = new Set<string>();
  const walk = (v: unknown) => {
    if (typeof v === 'string') {
      for (const w of v.split(/[\s"',.;:!?()[\]{}-]+/)) {
        if (w.length >= 4) words.add(w.toLowerCase());
      }
    } else if (Array.isArray(v)) {
      v.forEach(walk);
    } else if (v && typeof v === 'object') {
      Object.values(v).forEach(walk);
    }
  };
  walk(defaults);
  return words;
}

function hasBrokenStemSplice(value: string, defValue: string): boolean {
  if (!value || !defValue || value === defValue) return false;
  const defSubWords = defValue.split(/[\s-]+/).filter((w) => w.length >= 6);
  const tokens = value.split(/[\s"',.;:!?()[\]{}]+/).filter(Boolean);
  for (const tok of tokens) {
    const subParts = tok.split('-').filter(Boolean);
    for (const part of subParts) {
      for (const defWord of defSubWords) {
        if (
          part === defWord ||
          part.toLowerCase().endsWith(defWord.toLowerCase())
        ) {
          continue;
        }
        const maxTail = Math.min(defWord.length - 1, part.length - 1);
        for (let tailLen = 5; tailLen <= maxTail; tailLen++) {
          const tail = defWord.slice(defWord.length - tailLen);
          if (
            part.length >= defWord.length + 2 &&
            part.endsWith(tail) &&
            part.slice(0, part.length - tailLen) !==
              defWord.slice(0, defWord.length - tailLen)
          ) {
            const lowerTok = tok.toLowerCase();
            const lowerDef = defValue.toLowerCase();
            if (
              lowerTok.slice(0, 4) === lowerDef.slice(0, 4) ||
              part.slice(0, 1).toLowerCase() === defWord.slice(0, 1).toLowerCase()
            ) {
              return true;
            }
          }
        }
      }
    }
  }
  return false;
}

function isCorruptedMilieuLabel(
  value: string,
  defValue = '',
  customSubWords: Set<string> = new Set(),
): boolean {
  if (!value || typeof value !== 'string') return false;
  const tokens = value.split(/[\s"',.;:!?()[\]{}]+/).filter(Boolean);
  for (const tok of tokens) {
    if (hasMirroredArtifact(tok) || tok.length >= 60) {
      return true;
    }
    // Catch mid-word camelCase splices such as "KonservativeGehoben"
    if (/\p{Ll}{2,}\p{Lu}/u.test(tok)) {
      return true;
    }
  }
  if (defValue && hasBrokenStemSplice(value, defValue)) {
    return true;
  }
  for (const cw of customSubWords) {
    if (cw.length < 6) continue;
    let searchFrom = 0;
    while (searchFrom < value.length) {
      const idx = value.indexOf(cw, searchFrom);
      if (idx === -1) break;
      const charBefore = idx > 0 ? value.slice(idx - 1, idx) : '';
      const charAfter = value.slice(idx + cw.length, idx + cw.length + 1);
      if (
        (charBefore !== '' && /\p{L}/u.test(charBefore)) ||
        (charAfter !== '' && /\p{L}/u.test(charAfter))
      ) {
        return true;
      }
      searchFrom = idx + cw.length;
    }
  }
  return false;
}

function collectCustomSubWords(
  state: SiteContentState,
  defaults: SiteContentState,
  defaultWords: Set<string> = collectDefaultWords(defaults),
): Set<string> {
  const defaultWordList = Array.from(defaultWords);
  const subWords = new Set<string>();
  const scan = (s: string) => {
    if (!s) return;
    for (const part of s.split(/[\s"',.;:!?()[\]{}-]+/)) {
      const lower = part.toLowerCase();
      if (
        part.length >= 6 &&
        !hasMirroredArtifact(part) &&
        !/\p{Ll}{2,}\p{Lu}/u.test(part) &&
        !defaultWords.has(lower) &&
        !defaultWordList.some((dw) => dw.startsWith(lower))
      ) {
        subWords.add(part);
      }
    }
  };
  for (const m of state.milieus_2035.milieus) {
    scan(m.name);
    scan(m.shortName);
  }
  for (const m of state.milieus_2026.classicMilieus) {
    scan(m.name);
    scan(m.shortName);
  }
  return subWords;
}

function collectKnownCustomMilieuLabels(
  state: SiteContentState,
  defaults: SiteContentState,
): Set<string> {
  const defaultLabels = new Set<string>();
  for (const m of defaults.milieus_2035.milieus) {
    defaultLabels.add(m.name);
    defaultLabels.add(m.shortName);
  }
  for (const m of defaults.milieus_2026.classicMilieus) {
    defaultLabels.add(m.name);
    defaultLabels.add(m.shortName);
  }

  const labels = new Set<string>();
  const addCustom = (s: string) => {
    const trimmed = s.trim();
    if (!trimmed || isCorruptedMilieuLabel(trimmed)) return;
    if (!defaultLabels.has(trimmed)) {
      labels.add(trimmed);
    }
  };
  for (const m of state.milieus_2035.milieus) {
    addCustom(m.name);
    addCustom(m.shortName);
  }
  for (const m of state.milieus_2026.classicMilieus) {
    addCustom(m.name);
    addCustom(m.shortName);
  }
  // Also include custom single non-default words >= 6 chars (e.g. "überfordertes")
  for (const sw of collectCustomSubWords(state, defaults)) {
    labels.add(sw);
  }
  return labels;
}

function repairNodeAgainstDefault<T>(
  current: T,
  fallback: T,
  knownCustomTokens: Set<string>,
  defaultWords: Set<string>,
  activeRenamePairs: Array<{ from: string; to: string }>,
  corruptedCleanupPairs: Array<{ from: string; to: string }>,
  currentKey?: string,
): { value: T; count: number } {
  if (typeof current === 'string') {
    if (currentKey && PROTECTED_TEXT_KEYS.has(currentKey)) {
      return { value: current, count: 0 };
    }
    const cleaned =
      corruptedCleanupPairs.length > 0
        ? replacePairInString(current, corruptedCleanupPairs)
        : current;
    if (isCorruptedText(cleaned, knownCustomTokens, defaultWords)) {
      const cleanFallback =
        typeof fallback === 'string' && fallback.length > 0 ? fallback : cleaned;
      const reApplied =
        activeRenamePairs.length > 0
          ? replacePairInString(cleanFallback, activeRenamePairs)
          : cleanFallback;
      return { value: reApplied as unknown as T, count: 1 };
    }
    if (cleaned !== current) {
      return { value: cleaned as unknown as T, count: 1 };
    }
    return { value: current, count: 0 };
  }

  if (Array.isArray(current)) {
    const fbArr = Array.isArray(fallback) ? fallback : [];
    let count = 0;
    const nextArr = current.map((item, idx) => {
      const res = repairNodeAgainstDefault(
        item,
        fbArr[idx] ?? fbArr[0],
        knownCustomTokens,
        defaultWords,
        activeRenamePairs,
        corruptedCleanupPairs,
      );
      count += res.count;
      return res.value;
    });
    return {
      value: (count > 0 ? nextArr : current) as unknown as T,
      count,
    };
  }

  if (current && typeof current === 'object') {
    const fbObj =
      fallback && typeof fallback === 'object'
        ? (fallback as Record<string, unknown>)
        : {};
    let count = 0;
    const nextObj: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(current as Record<string, unknown>)) {
      const res = repairNodeAgainstDefault(
        v,
        fbObj[k],
        knownCustomTokens,
        defaultWords,
        activeRenamePairs,
        corruptedCleanupPairs,
        k,
      );
      count += res.count;
      nextObj[k] = res.value;
    }
    return {
      value: (count > 0 ? nextObj : current) as T,
      count,
    };
  }

  return { value: current, count: 0 };
}

export interface SiteRepairResult {
  nextState: SiteContentState;
  repairedSections: ContentSectionId[];
  repairedCount: number;
}

/**
 * Detects and heals corrupted keystroke-cascade artifacts in loaded CMS content
 * while preserving the user's valid custom milieu names, colors, and percentages.
 */
export function repairCorruptedSiteContent(
  state: SiteContentState,
): SiteRepairResult {
  const defaults = createDefaultSiteContent();
  const nextState = structuredClone(state);
  const repairedSet = new Set<ContentSectionId>();
  let repairedCount = 0;
  const defaultWords = collectDefaultWords(defaults);
  const customSubWords = collectCustomSubWords(nextState, defaults, defaultWords);
  const corruptedCleanupPairs: Array<{ from: string; to: string }> = [];

  // 1. Heal milieu names/shortNames themselves if they contain mirrored gibberish, camelCase splices, or broken stems
  for (let i = 0; i < nextState.milieus_2035.milieus.length; i++) {
    const cur = nextState.milieus_2035.milieus[i];
    const def = defaults.milieus_2035.milieus.find((m) => m.id === cur.id);
    if (!def) continue;
    if (isCorruptedMilieuLabel(cur.name, def.name, customSubWords)) {
      corruptedCleanupPairs.push({ from: cur.name, to: def.name });
      cur.name = def.name;
      repairedSet.add('milieus_2035');
      repairedCount++;
    }
    if (isCorruptedMilieuLabel(cur.shortName, def.shortName, customSubWords)) {
      corruptedCleanupPairs.push({ from: cur.shortName, to: def.shortName });
      cur.shortName = def.shortName;
      repairedSet.add('milieus_2035');
      repairedCount++;
    }
  }
  for (let i = 0; i < nextState.milieus_2026.classicMilieus.length; i++) {
    const cur = nextState.milieus_2026.classicMilieus[i];
    const def = defaults.milieus_2026.classicMilieus.find((m) => m.id === cur.id);
    if (!def) continue;
    if (isCorruptedMilieuLabel(cur.name, def.name, customSubWords)) {
      corruptedCleanupPairs.push({ from: cur.name, to: def.name });
      cur.name = def.name;
      repairedSet.add('milieus_2026');
      repairedCount++;
    }
    if (isCorruptedMilieuLabel(cur.shortName, def.shortName, customSubWords)) {
      corruptedCleanupPairs.push({ from: cur.shortName, to: def.shortName });
      cur.shortName = def.shortName;
      repairedSet.add('milieus_2026');
      repairedCount++;
    }
  }

  const knownCustomTokens = collectKnownCustomMilieuLabels(nextState, defaults);

  // 2. Collect valid custom rename pairs so restored defaults reflect current milieu names
  const activeRenamePairs: Array<{ from: string; to: string }> = [];
  for (const cur of nextState.milieus_2035.milieus) {
    const def = defaults.milieus_2035.milieus.find((m) => m.id === cur.id);
    if (!def) continue;
    if (cur.name !== def.name && def.name.length >= MIN_CASCADE_TERM_LENGTH) {
      activeRenamePairs.push({ from: def.name, to: cur.name });
    }
    if (
      cur.shortName !== def.shortName &&
      cur.shortName !== cur.name &&
      def.shortName.length >= MIN_CASCADE_TERM_LENGTH
    ) {
      activeRenamePairs.push({ from: def.shortName, to: cur.shortName });
    }
  }
  for (const cur of nextState.milieus_2026.classicMilieus) {
    const def = defaults.milieus_2026.classicMilieus.find((m) => m.id === cur.id);
    if (!def) continue;
    if (cur.name !== def.name && def.name.length >= MIN_CASCADE_TERM_LENGTH) {
      activeRenamePairs.push({ from: def.name, to: cur.name });
    }
    if (
      cur.shortName !== def.shortName &&
      cur.shortName !== cur.name &&
      def.shortName.length >= MIN_CASCADE_TERM_LENGTH
    ) {
      activeRenamePairs.push({ from: def.shortName, to: cur.shortName });
    }
  }

  // 3. Repair all 7 sections against clean defaults
  const sections: ContentSectionId[] = [
    'meta',
    'milieus_2035',
    'milieus_2026',
    'axes_rifts',
    'transformation',
    'distribution',
    'self_test',
  ];

  for (const sec of sections) {
    const res = repairNodeAgainstDefault(
      nextState[sec],
      defaults[sec],
      knownCustomTokens,
      defaultWords,
      activeRenamePairs,
      corruptedCleanupPairs,
    );
    if (res.count > 0) {
      (nextState as unknown as Record<ContentSectionId, unknown>)[sec] =
        res.value;
      repairedSet.add(sec);
      repairedCount += res.count;
    }
  }

  // 4. Repair optional Flow Diagram overrides (splitSummary, mergeSummary, flowTransitions)
  for (const m of nextState.milieus_2026.classicMilieus) {
    if (m.splitSummary) {
      const cleaned =
        corruptedCleanupPairs.length > 0
          ? replacePairInString(m.splitSummary, corruptedCleanupPairs)
          : m.splitSummary;
      if (isCorruptedText(cleaned, knownCustomTokens, defaultWords)) {
        const fallback = MILIEU_2026_SPLIT_SUMMARY[m.id as ClassicMilieu2026Id];
        if (fallback) {
          m.splitSummary = replacePairInString(fallback, activeRenamePairs);
          repairedSet.add('milieus_2026');
          repairedCount++;
        }
      } else if (cleaned !== m.splitSummary) {
        m.splitSummary = cleaned;
        repairedSet.add('milieus_2026');
        repairedCount++;
      }
    }
  }
  for (const m of nextState.milieus_2035.milieus) {
    if (m.mergeSummary) {
      const cleaned =
        corruptedCleanupPairs.length > 0
          ? replacePairInString(m.mergeSummary, corruptedCleanupPairs)
          : m.mergeSummary;
      if (isCorruptedText(cleaned, knownCustomTokens, defaultWords)) {
        const fallback = MILIEU_2035_MERGE_SUMMARY[m.id];
        if (fallback) {
          m.mergeSummary = replacePairInString(fallback, activeRenamePairs);
          repairedSet.add('milieus_2035');
          repairedCount++;
        }
      } else if (cleaned !== m.mergeSummary) {
        m.mergeSummary = cleaned;
        repairedSet.add('milieus_2035');
        repairedCount++;
      }
    }
  }
  if (nextState.distribution.flowTransitions) {
    for (const tr of CANONICAL_MILIEU_TRANSITIONS) {
      const key = `${tr.sourceId}->${tr.targetId}`;
      const cur = nextState.distribution.flowTransitions[key];
      if (!cur) continue;
      if (cur.splitReason) {
        const cleaned =
          corruptedCleanupPairs.length > 0
            ? replacePairInString(cur.splitReason, corruptedCleanupPairs)
            : cur.splitReason;
        if (isCorruptedText(cleaned, knownCustomTokens, defaultWords)) {
          cur.splitReason = replacePairInString(tr.splitReason, activeRenamePairs);
          repairedSet.add('distribution');
          repairedCount++;
        } else if (cleaned !== cur.splitReason) {
          cur.splitReason = cleaned;
          repairedSet.add('distribution');
          repairedCount++;
        }
      }
      if (cur.mergeReason) {
        const cleaned =
          corruptedCleanupPairs.length > 0
            ? replacePairInString(cur.mergeReason, corruptedCleanupPairs)
            : cur.mergeReason;
        if (isCorruptedText(cleaned, knownCustomTokens, defaultWords)) {
          cur.mergeReason = replacePairInString(tr.mergeReason, activeRenamePairs);
          repairedSet.add('distribution');
          repairedCount++;
        } else if (cleaned !== cur.mergeReason) {
          cur.mergeReason = cleaned;
          repairedSet.add('distribution');
          repairedCount++;
        }
      }
    }
  }

  // 5. Re-synchronize any lingering default/inflected milieu names onto current custom milieu names
  const syncRes = syncAllMilieuNamesAcrossSite(nextState);
  for (const sec of syncRes.changedSections) {
    repairedSet.add(sec);
    repairedCount++;
  }

  return {
    nextState: syncRes.nextState,
    repairedSections: Array.from(repairedSet),
    repairedCount,
  };
}

const LEGACY_META_MAP_KEYS = {
  footerRight: [
    'Gemeinschaftskunde / GRW · Klasse 12',
    'Gesellschaftslehre · 2026 → 2035',
  ],
  heroEyebrow: [
    'Sozialstruktur Deutschland · Zukunftsstudie 2026 → 2035',
  ],
  heroLead: [
    'Zehn vertraute Lebenswelten lösen sich auf. KI-Automatisierung, Klimakosten und der Renteneintritt der Babyboomer spalten das Land in sechs schwebende Ebenen der Zukunftsfähigkeit.',
    'Die zehn bekannten Gruppen verändern sich. KI, steigende Kosten und die Babyboomer-Rente sortieren unsere Gesellschaft bis 2035 in sechs Gruppen neu.',
    'KI, teure Mieten und die Babyboomer-Rente sortieren unsere zehn Gruppen bis 2035 in sechs Lager neu.',
  ],
  heroShiftsBarTitle: [
    'Drei Strukturverschiebungen bis 2035',
  ],
  stageEyebrow: [
    '01 · Interaktives Raummodell · 2026 vs. 2035',
    '01 · Interaktives 3D-Modell · 2026 vs. 2035',
  ],
  stageDescription: [
    'Drehe den sozialen Raum frei um alle Achsen und vergleiche die 10 klassischen Lebenswelten 2026 mit 6 Zukunfts-Blöcken 2035.',
    'Drehe den Raum um alle Achsen und vergleiche die 10 Gruppen von 2026 mit den 6 Zukunfts-Blöcken 2035.',
    'Drehe den Raum und vergleiche die 10 Gruppen von 2026 mit den 6 Blöcken 2035.',
  ],
  stageMode2026Label: [
    '2026: Klassisch (10 Milieus)',
  ],
  stageMode2035Label: [
    '2035: Schwebend 3D (6 Milieus)',
  ],
  stageAxisKeyX: [
    'Tradition ↔ Neuorientierung (Öko/Tech)',
    'Traditionelle Werte ↔ Öko/Tech & Wandel',
  ],
  stageAxisKeyY: [
    'Untere Schicht ↔ Oberschicht',
  ],
  stageAxisKeyZ: [
    'Krisenfestigkeit & Schutz (0–100)',
    'Schutz vor Krisen (0–100)',
  ],
  gridEyebrow: [
    '02 · Strukturprofil 2035 · Sechs verdichtete Lebenswelten',
    '02 · Die sechs Gruppen 2035 im Überblick',
  ],
  gridHeadline: [
    'Die 6 Milieus im Detail',
  ],
  gridDescription: [
    'Kompakte Übersicht aller sechs Zukunfts-Blöcke nach Bevölkerungsanteil und Krisenresilienz – vertiefende Profile lassen sich gezielt einblenden.',
    'Alle sechs Zukunfts-Gruppen nach Bevölkerungsanteil und Krisenfestigkeit – kurze Erklärungen lassen sich pro Karte aufklappen.',
    'Alle sechs Gruppen 2035 im Überblick – Details lassen sich pro Karte aufklappen.',
  ],
  flowHeadline: [
    'Aufspaltung & Verschmelzung: Wie aus 10 Milieus (2026) 6 Blöcke (2035) werden',
    'Aufspaltung & Verschmelzung: Wie aus 10 Gruppen (2026) 6 (2035) werden',
    'Aufspaltung & Verschmelzung: 10 (2026) → 6 (2035)',
  ],
  flowDescription: [
    'Fahre über ein Milieu oder klicke es an, um zu verfolgen, wohin sich Lebenswelten aufspalten und woraus die sechs Zukunftsblöcke entstehen.',
    'Klicke auf eine Gruppe, um zu verfolgen, wohin sich Lebenswelten aufteilen und woraus die sechs Zukunfts-Gruppen 2035 entstehen.',
    'Klicke auf eine Gruppe, um Abwanderungen und neue Zusammenschlüsse zu sehen.',
  ],
  heroScrollCue: [
    'Direkt per Klick zwischen den Bereichen wechseln',
    'Nach unten scrollen für 3D-Modell, Aufspaltung, Statistik & Selbsttest',
    'Nach unten scrollen für das interaktive 3D-Modell',
    'Nach unten scrollen für Aufspaltung, 3D-Modell, Statistik & Selbsttest',
    'Nach unten scrollen für alle Infos',
    'Nach unten scrollen für die Analyse',
  ],
} as const;

const LEGACY_TRANSFORMATION_EXACT = {
  eyebrow: '03 · Soziologische Analyse · Strukturwandel 2026 → 2035',
  headline: 'Vom 2D-Überlappungsmodell zur schwebenden 3D-Polarisierung',
  description:
    'Warum sich die zehn Lebenswelten der Gegenwart bis 2035 durch KI, Klimakosten und Demografie zu sechs scharf getrennten Strukturblöcken verdichten.',
  arg0Title: 'Verdichtung statt Vielfalt: Aus 10 werden 6 Strukturblöcke',
  arg1Title: 'Die neue Z-Achse: Resilienz wird zur Überlebensfrage',
  arg2Title: 'Polarisierung der Kräfte: Auseinanderdriften der Mitte',
};

const LEGACY_HERO_SHIFT_TITLES = [
  'Verdichtung der Lebenswelten',
  'Neue Höhe: Krisenresilienz',
  'Demografischer Kipp-Punkt',
];

const LEGACY_HERO_SHIFT_TITLES_V3 = [
  'Weniger, aber schärfere Gruppen',
  'Neue Höhe: Krisenfestigkeit',
  'Großer Renten-Schub',
];

const LEGACY_HERO_SHIFT_DETAILS_V2 = [
  'Aus zehn Alltagsstilen entstehen sechs klar getrennte gesellschaftliche Gruppen.',
  'Bildung, Eigentum und KI-Wissen entscheiden, wer 2035 sicher schwebt oder unter Druck gerät.',
  'Mit den Babyboomern wird die ältere Generation zur größten Gruppe im Land.',
];

const LEGACY_MILIEU_PROSE_MARKERS = [
  'Hochgebildete Akademiker und Unternehmer',
  'Hier versammelt sich die klassische',
  'verkörpert die pragmatischen Gewinner',
  'Die einstige Stabilitätsachse',
  'Mit dem vollständigen Renteneintritt',
  'Am unteren Ende des sozialen Raums',
  'Durch KI-Automatisierung in klassischen Büro-',
  'Immobilien- und Vermögensbesitzer',
  'Fachkräfte, die KI-Tools souverän',
  'Demografisch die größte Wählergruppe',
  'Beschäftigte in schlecht bezahlten',
  'Obwohl erhebliches Privat- und Immobilienvermögen',
  'Mit einer Resilienz von 80/100 schwebt',
  'Die niedrige Flughöhe (32/100)',
  'Trotz hoher politischer Sichtbarkeit',
  'Mit nur 12/100 Resilienz ruht',
  'Zusammenschluss des Postmateriellen',
  'Verschmelzung aus dem Postmateriellen',
  'Fortführung des Konservativ-Gehobenen',
  'Zusammenschluss aus dem Milieu der Performer',
  'Rest der ehemaligen Adaptiv-Pragmatischen',
  'Starkes Wachstum des Traditionellen Milieus',
  'Prekäres Milieu plus Absteiger',
  'Hohes Vermögen und Immobilienbesitz sichern den Lebensstandard ab',
  // v3 markers
  'gibt 2035 oft den Ton an',
  'Haushalte ohne finanzielle Polster',
  'Renten steigen oft langsamer als Pflege- und Energiepreise',
  'Sachbearbeiter und Bürokräfte unter Preisdruck',
  'Vermögenspolster',
  'Vermögenspuffer',
  'Krisenresilienz',
  'Eigentumsreserven',
  'Inflationsdruck',
  'Sanierungspflichten dämpfen die Resilienz',
  'Oberschicht / Hohe Ressourcenlage',
  'Obere Mitte / Starke Einkommen',
  'Mittlere Lage / Abstiegssorge',
  'Untere Mitte bis Mitte',
  'Untere Lage / Kaum Reserven',
  'Offen · Öko & Digital',
  'Bewahrend · Sicherheit zuerst',
  'Pragmatisch · Leistung & Technik',
  'Verunsichert · Mitte unter Druck',
  'Traditionell · Sicherheit im Alter',
  'Alltagsbezogen · Wenig Spielraum',
  // v4 brief resilienceMechanism markers -> upgraded to richer Krisenresilienz explanations
  'KI macht ihre Arbeit wertvoller, statt sie zu ersetzen.',
  'Lohnkonkurrenz nahezu vollständig immunisiert',
  'Teure Altbau-Sanierungen drücken die Höhe leicht (58/100).',
  'Geldpolster und eigene Häuser fangen Krisen ab. Teure Pflicht-Sanierungen an alten Häusern drücken den Schutz etwas (58/100).',
  'Gefragtes Wissen in Software, KI oder Klimatechnik bringt gute Löhne und schützt vor Arbeitslosigkeit.',
  'Gefragte Fähigkeiten in Software, KI oder Klimatechnik sichern hohe Gehälter und Schutz vor Jobverlust.',
  'Einfache Büroarbeit übernimmt oft Software, und teure Mieten lassen am Monatsende kaum noch Spielraum.',
  'Einfache Büroarbeit übernimmt oft Software, und teure Mieten lassen am Monatsende kaum Spielraum.',
  'Feste Renten steigen langsamer als Pflege- und Energiepreise; reine Online-Angebote schaffen neue Hürden im Alltag.',
  'Feste Renten halten bei Pflege- und Energiepreisen kaum mit; reine Online-Dienste schaffen neue Hürden.',
  'Ohne eigenes Eigentum schlagen teure Mieten, Heizkosten und CO₂-Preise in unsanierten Wohnungen direkt durch.',
  'Ohne eigenes Eigentum schlagen steigende Mieten, Heizkosten und CO₂-Preise in alten Wohnungen voll durch.',
  'Als gesellschaftliches Leitmilieu',
  'Daraus entstehen ausgeprägte kulturelle Konflikte',
  // v5 repetitive resilienceMechanism prefix markers
  'Krisenresilienz (92/100):',
  'Krisenresilienz (58/100):',
  'Krisenresilienz (80/100):',
  'Krisenresilienz (32/100):',
  'Krisenresilienz (22/100):',
  'Krisenresilienz (12/100):',
  // v6 academic/jargon Firestore markers -> 11th-grade plain German
  'Wirtschaftseliten',
  'postmateriellen und globalen Werten',
  'Stark transformativ',
  'Kapitalrenditen',
  'energieautarkes Eigentum',
  'Inflations-, Energiepreis- und Klimarisiken',
  'bürgerliche Führungselite',
  'klassische Bildungsideale',
  'wirtschaftliche Schwankungen',
  'ökologischen Transformationen',
  'Anpassungsprozesse',
  'Modernisierung & Pragmatismus',
  'Produktivität und Marktwert',
  'ausgesprochen krisenfest',
  'Zwischen Bewahrung und Überforderung',
  'zehren Reallöhne und Rücklagen auf',
  'demografisch größten Wählergruppe',
  'Verwundbarkeit durch Inflation',
  'Streng traditionell & sicherheitsorientiert',
  'nicht-automatisierbare Dienstleistungsjobs',
  'räumliche Segregation',
  'soziale Abkopplung',
  'Überlebens- und gegenwartsorientiert',
];

const LEGACY_MILIEU_2026_PROSE_MARKERS = [
  'Bildungs- und Vermögenselite',
  'Klassische Bildungs- und Besitzeliten',
  'Aufstiegsorientierte Leistungselite',
  'Alltagsästhetik',
  'Konsum-Hedonismus',
  'Prekäre Lebenslage',
  'Durchlässigkeit',
  'Soziale Lage',
  'Grundorientierung',
];

function containsLegacyMarker(text: string, markers = LEGACY_MILIEU_PROSE_MARKERS): boolean {
  return markers.some((marker) => text.includes(marker));
}

const LEGACY_SHARE2026_MAP: Record<MilieuId, number> = {
  avantgarde: 13,
  konservativ: 15,
  digital_adaptiv: 12,
  erodierte_mitte: 25,
  senioren: 18,
  prekariat: 17,
};

const LEGACY_DISTRIBUTION_EXACT = {
  eyebrow: '04 · Mathematische & Soziologische Logik · Kausalketten 2026 → 2035',
  headline: 'Wie kommt die Prozentverteilung 2035 zustande?',
  description:
    'Im SINUS-Modell 2026 verteilen sich 10 Milieus relativ gleichmäßig (8–12 %). Bis 2035 verschieben Demografie, KI-Automatisierung und Klimakosten die Gewichte zu sechs klar abgegrenzten Blöcken.',
  shiftTransitions: ['16 % → 24 %', '20 % → 15 %', '13 % → 16 %'],
};

/**
 * Upgrades legacy default boilerplate & inconsistent baseline shares
 * on loaded CMS documents while leaving custom milieu names and user-edited
 * texts untouched.
 */
export function upgradeLegacySiteContentDefaults(
  state: SiteContentState,
): SiteContentState {
  const defaults = createDefaultSiteContent();
  const next = structuredClone(state);
  let touched = false;

  // 1. Upgrade legacy navLinks order, links referencing removed #milieus-detail, or pre-combined #verteilung navLinks
  if (
    next.meta.navLinks.some((l) => l.href === '#milieus-detail') ||
    (next.meta.navLinks.length === 4 &&
      ((next.meta.navLinks[0]?.href === '#modell-3d' &&
        next.meta.navLinks[1]?.href === '#aufspaltung') ||
        (next.meta.navLinks[0]?.href === '#aufspaltung' &&
          next.meta.navLinks[3]?.href === '#verteilung')))
  ) {
    next.meta.navLinks = structuredClone(defaults.meta.navLinks);
    touched = true;
  }

  for (const [key, oldVals] of Object.entries(LEGACY_META_MAP_KEYS)) {
    const k = key as keyof typeof LEGACY_META_MAP_KEYS;
    const curVal = next.meta[k];
    if (typeof curVal === 'string' && (oldVals as readonly string[]).includes(curVal)) {
      next.meta[k] = defaults.meta[k] as never;
      touched = true;
    }
  }

  if (
    next.meta.heroShifts.length === 3 &&
    (next.meta.heroShifts.every((s, idx) => s.title === LEGACY_HERO_SHIFT_TITLES[idx]) ||
      next.meta.heroShifts.every((s, idx) => s.title === LEGACY_HERO_SHIFT_TITLES_V3[idx]) ||
      next.meta.heroShifts.every((s, idx) => s.detail === LEGACY_HERO_SHIFT_DETAILS_V2[idx]))
  ) {
    next.meta.heroShifts = defaults.meta.heroShifts.map((defShift, idx) => ({
      ...defShift,
      accent: next.meta.heroShifts[idx]?.accent || defShift.accent,
    }));
    touched = true;
  }

  // 1b. Upgrade legacy 3D axis placard labels while keeping custom coordinates/colors
  if (next.axes_rifts.axisLabels.length === defaults.axes_rifts.axisLabels.length) {
    const oldAxisTexts = new Set([
      '← Tradition & Bewahrung',
      'X · Grundorientierung',
      'Neuorientierung · Öko/Tech →',
      'Untere Schicht',
      'Y · Soziale Lage',
      'Oberschicht',
      'Z · Resilienz 2035',
      'Z · Krisenschutz 2035',
    ]);
    for (let i = 0; i < next.axes_rifts.axisLabels.length; i++) {
      const curAx = next.axes_rifts.axisLabels[i];
      const defAx = defaults.axes_rifts.axisLabels[i];
      if (oldAxisTexts.has(curAx.text)) {
        curAx.text = defAx.text;
        curAx.subtext = defAx.subtext;
        touched = true;
      }
    }
  }

  // 2. Align legacy inconsistent 2026 baseline shares ([13,15,12,25,18,17]) to exact flow math ([19,14,12,24,17,14])
  const allLegacyShares = next.milieus_2035.milieus.every(
    (m) => m.share2026 === LEGACY_SHARE2026_MAP[m.id],
  );
  if (allLegacyShares) {
    for (const m of next.milieus_2035.milieus) {
      const def = defaults.milieus_2035.milieus.find((d) => d.id === m.id);
      if (def) {
        m.share2026 = def.share2026;
      }
    }
    touched = true;
  }

  // 2b. Upgrade legacy academic 2035 & 2026 milieu prose fields while keeping custom names, colors & metrics intact
  for (const m of next.milieus_2035.milieus) {
    const def = defaults.milieus_2035.milieus.find((d) => d.id === m.id);
    if (!def) continue;
    const fieldsToCheck = [
      'causalChainSummary',
      'detailedProfile',
      'resilienceMechanism',
      'originFrom2026',
      'socialLayerLabel',
      'valueOrientationLabel',
    ] as const;
    for (const field of fieldsToCheck) {
      if (containsLegacyMarker(m[field])) {
        m[field] = def[field];
        touched = true;
      }
    }
    if (m.causalChain.some((step) => containsLegacyMarker(step))) {
      m.causalChain = [...def.causalChain];
      touched = true;
    }
    if (m.keyDrivers.some((drv) => containsLegacyMarker(drv))) {
      m.keyDrivers = [...def.keyDrivers];
      touched = true;
    }
  }

  for (const c of next.milieus_2026.classicMilieus) {
    const def = defaults.milieus_2026.classicMilieus.find((d) => d.id === c.id);
    if (!def) continue;
    for (const field of ['socialLayer', 'valueOrientation', 'description', 'evolvesInto'] as const) {
      if (containsLegacyMarker(c[field], LEGACY_MILIEU_2026_PROSE_MARKERS)) {
        c[field] = def[field];
        touched = true;
      }
    }
  }

  // 3. Upgrade legacy Transformation header & unedited argument cards / calculation steps
  if (
    next.transformation.eyebrow === LEGACY_TRANSFORMATION_EXACT.eyebrow ||
    next.transformation.eyebrow === '04 · Kurz erklärt · Von 2D nach 3D'
  ) {
    next.transformation.eyebrow = defaults.transformation.eyebrow;
    touched = true;
  }
  if (
    next.transformation.headline === LEGACY_TRANSFORMATION_EXACT.headline ||
    next.transformation.headline === 'Warum aus der 2D-Karte ein schwebendes 3D-Modell wird' ||
    next.transformation.headline === 'Warum aus 2D ein schwebendes 3D-Modell wird'
  ) {
    next.transformation.headline = defaults.transformation.headline;
    touched = true;
  }
  if (
    next.transformation.description === LEGACY_TRANSFORMATION_EXACT.description ||
    next.transformation.description ===
      'Das alte 2D-Modell zeigt nur Geld und Werte. Die neue dritte Dimension (Höhe) zeigt zusätzlich, wie gut eine Gruppe gegen Krisen, KI-Wandel und steigende Kosten geschützt ist.' ||
    next.transformation.description ===
      'Das alte 2D-Modell zeigt nur Geld und Werte. Die neue Höhe (Z-Achse) zeigt zusätzlich, wie krisenfest eine Gruppe 2035 ist.' ||
    next.transformation.description ===
      'Das alte 2D-Modell zeigt nur Geld und Werte. Die neue Höhe (Z-Achse) zeigt zusätzlich, wie gut eine Gruppe gegen Krisen geschützt ist.' ||
    next.transformation.description ===
      'Das alte 2D-Modell zeigt nur Geld und Werte. Die neue Höhe (Z-Achse) misst die Krisenresilienz (0–100): Jobsicherheit vor KI, Geldpolster gegen Miete & Energie sowie Anpassungsfähigkeit.'
  ) {
    next.transformation.description = defaults.transformation.description;
    touched = true;
  }
  const hasLegacyArgsV1 =
    next.transformation.arguments.length === 3 &&
    next.transformation.arguments[0].title === LEGACY_TRANSFORMATION_EXACT.arg0Title &&
    next.transformation.arguments[1].title === LEGACY_TRANSFORMATION_EXACT.arg1Title &&
    next.transformation.arguments[2].title === LEGACY_TRANSFORMATION_EXACT.arg2Title;
  const hasLegacyArgsV2 =
    next.transformation.arguments.length === 3 &&
    next.transformation.arguments[0].body.includes('fein ausdifferenzierte Lebenswelten') &&
    next.transformation.arguments[1].body.includes('zweidimensionale Darstellung') &&
    next.transformation.arguments[2].body.includes('algorithmische Echokammern');
  const hasLegacyArgsV3 =
    next.transformation.arguments.length === 3 &&
    next.transformation.arguments[0].body.includes('Freizeit- und Konsumstile') &&
    next.transformation.arguments[1].body.includes('Krisenfestigkeit') &&
    next.transformation.arguments[2].body.includes('Echokammern');
  if (hasLegacyArgsV1 || hasLegacyArgsV2 || hasLegacyArgsV3) {
    next.transformation.arguments = structuredClone(defaults.transformation.arguments);
    touched = true;
  } else {
    if (
      next.transformation.arguments.length >= 2 &&
      (next.transformation.arguments[1].body ===
        'Gleiches Gehalt reicht 2035 nicht mehr – die Höhe zeigt, wie gut Bildung, Eigentum und KI-Können vor Krisen schützen.' ||
        next.transformation.arguments[1].body ===
          'Gleiches Einkommen reicht 2035 nicht mehr – die Höhe zeigt, wie gut Bildung, Eigentum und KI-Können vor Krisen schützen.' ||
        next.transformation.arguments[1].body.includes('wie gut man Schocks 2035 wegsteckt'))
    ) {
      next.transformation.arguments[1].body = defaults.transformation.arguments[1].body;
      touched = true;
    }
    if (
      next.transformation.arguments.length >= 3 &&
      (next.transformation.arguments[2].body.includes('Soziale Separation') ||
        next.transformation.arguments[2].body.includes('Filterblasen und teure Stadtteile'))
    ) {
      next.transformation.arguments[2].title = defaults.transformation.arguments[2].title;
      next.transformation.arguments[2].body = defaults.transformation.arguments[2].body;
      touched = true;
    }
  }

  if (
    next.transformation.calcEyebrow === 'Quantitative Herleitung · Bevölkerungsanteile' ||
    next.transformation.calcEyebrow === 'Einfach nachgerechnet · Bevölkerungsanteile'
  ) {
    next.transformation.calcEyebrow = defaults.transformation.calcEyebrow;
    touched = true;
  }
  if (
    next.transformation.calcHeadline === 'Rechenweg & Begründung: Wie entstehen die Prozentwerte 2035?' ||
    next.transformation.calcHeadline === 'Wie entstehen die Prozentwerte 2035?'
  ) {
    next.transformation.calcHeadline = defaults.transformation.calcHeadline;
    touched = true;
  }

  if (
    next.transformation.calcSteps.length >= 4 &&
    (next.transformation.calcSteps[0].title === 'Demografischer Faktor (Destatis)' ||
      next.transformation.calcSteps[0].title === 'Demografischer Faktor (Destatis 2025)' ||
      next.transformation.calcSteps[0].title === 'Generationenwechsel (Destatis 2025)' ||
      next.transformation.calcSteps[0].summary.includes('Deshalb wächst die Senioren-Gruppe auf 24 %.'))
  ) {
    next.transformation.calcSteps = defaults.transformation.calcSteps.map((defStep, idx) => ({
      ...defStep,
      color: next.transformation.calcSteps[idx]?.color || defStep.color,
    }));
    touched = true;
  }
  if (
    next.transformation.compHeadline === 'Systemvergleich: SINUS 2026 vs. Transformation 2035' ||
    next.transformation.compDescription === 'Was sich an Achsen, Gruppenzahl und Durchlässigkeit ändert.'
  ) {
    next.transformation.compHeadline = defaults.transformation.compHeadline;
    next.transformation.compDescription = defaults.transformation.compDescription;
    touched = true;
  }
  if (
    next.transformation.comparisonRows.length >= 5 &&
    (next.transformation.comparisonRows[0].model2026.includes('Werteorientierung') ||
      next.transformation.comparisonRows[2].model2026.includes('Durchlässigkeit') ||
      next.transformation.comparisonRows[2].model2035.includes('Mietsegregation'))
  ) {
    next.transformation.comparisonRows = structuredClone(defaults.transformation.comparisonRows);
    touched = true;
  }

  // 4. Upgrade legacy / pre-shortened Distribution copy
  if (
    next.distribution.eyebrow === LEGACY_DISTRIBUTION_EXACT.eyebrow ||
    next.distribution.eyebrow === '05 · Prozentverteilung & Quellen · 2026 → 2035' ||
    next.distribution.eyebrow === '04 · Prozentverteilung & Quellen · 2026 → 2035' ||
    next.distribution.eyebrow === '04 · Prozente & Quellen · 2026 → 2035'
  ) {
    next.distribution.eyebrow = defaults.distribution.eyebrow;
    touched = true;
  }
  if (
    next.distribution.headline === LEGACY_DISTRIBUTION_EXACT.headline ||
    next.distribution.headline === 'Wie sich die Prozente bis 2035 verschieben' ||
    next.distribution.headline === 'Warum genau diese Prozentwerte? Alle 6 Gruppen im Realdaten-Check' ||
    next.distribution.headline === 'Warum genau diese Prozente? Die 6 Gruppen verständlich erklärt' ||
    next.distribution.description ===
      'Startpunkt sind die 10 Gruppen von 2026 (100 %). Babyboomer-Rente, KI und Wohnkosten verschieben die Anteile bis 2035. Die Details stehen unter jeder Karte.'
  ) {
    next.distribution.headline = defaults.distribution.headline;
    next.distribution.description = defaults.distribution.description;
    next.distribution.distCompareHeadline = defaults.distribution.distCompareHeadline;
    next.distribution.distCompareSubtitle = defaults.distribution.distCompareSubtitle;
    next.distribution.ledgerFooterLabel = defaults.distribution.ledgerFooterLabel;
    touched = true;
  }
  if (
    next.distribution.description === LEGACY_DISTRIBUTION_EXACT.description ||
    next.distribution.description ===
      'Startpunkt sind die 10 Gruppen von 2026 (100 %). Babyboomer-Rente, KI und teure Mieten verschieben die Anteile bis 2035. Alle Details stehen unter jeder Karte.'
  ) {
    next.distribution.description = defaults.distribution.description;
    touched = true;
  }
  if (
    next.distribution.causalShifts.length >= 4 &&
    ((next.distribution.causalShifts[0].transition === LEGACY_DISTRIBUTION_EXACT.shiftTransitions[0] &&
      next.distribution.causalShifts[1].transition === LEGACY_DISTRIBUTION_EXACT.shiftTransitions[1] &&
      next.distribution.causalShifts[2].transition === LEGACY_DISTRIBUTION_EXACT.shiftTransitions[2]) ||
      (next.distribution.causalShifts[0].development2035 ?? '').includes('rund 27 % der Bevölkerung sind dann 65 Jahre oder älter') ||
      (next.distribution.causalShifts[0].development2035 ?? '').includes('Übertragen auf das SINUS-Modell wechseln 4 %') ||
      (next.distribution.causalShifts[0].development2035 ?? '').startsWith('Der Hauptgrund ist der große Generationenwechsel:') ||
      (next.distribution.causalShifts[0].baseline2026 ?? '').includes('= 17 % Basis.') ||
      (next.distribution.causalShifts[3]?.subGroups?.[0]?.text ?? '').startsWith('9 % Postmaterielle +') ||
      next.distribution.causalShifts[0].tag === 'Demografie · Destatis (2025)')
  ) {
    next.distribution.causalShifts = defaults.distribution.causalShifts.map((defShift, idx) => {
      const existing = next.distribution.causalShifts[idx];
      return {
        ...defShift,
        accentColor: existing?.accentColor || defShift.accentColor,
        ...(defShift.subGroups
          ? {
              subGroups: defShift.subGroups.map((sg, sIdx) => ({
                ...sg,
                color: existing?.subGroups?.[sIdx]?.color || sg.color,
              })),
            }
          : {}),
      };
    });
    touched = true;
  } else if (next.distribution.causalShifts.length >= 3) {
    if (
      next.distribution.causalShifts[0].question.startsWith('Warum wächst die „') ||
      next.distribution.causalShifts[0].question.includes('auf genau 24 %?')
    ) {
      next.distribution.causalShifts[0].question = defaults.distribution.causalShifts[0].question;
      touched = true;
    }
    if (
      next.distribution.causalShifts[1].question.startsWith('Warum schrumpft die „') ||
      next.distribution.causalShifts[1].question.includes('auf nur noch 15 %?')
    ) {
      next.distribution.causalShifts[1].question = defaults.distribution.causalShifts[1].question;
      touched = true;
    }
    if (
      next.distribution.causalShifts[2].question.startsWith('Warum wächst das „') ||
      next.distribution.causalShifts[2].question.startsWith('Warum steigt das „') ||
      next.distribution.causalShifts[2].question.startsWith('Warum steigt die Gruppe „') ||
      next.distribution.causalShifts[2].question.includes('auf genau 16 %?')
    ) {
      next.distribution.causalShifts[2].question = defaults.distribution.causalShifts[2].question;
      touched = true;
    }
  }

  // 5. Upgrade legacy / pre-shortened Self-Test copy
  if (
    next.self_test.eyebrow === '05 · Interaktive Standortbestimmung & Klassen-Umfrage' ||
    next.self_test.eyebrow === '06 · Interaktive Standortbestimmung & Klassen-Umfrage' ||
    next.self_test.eyebrow === '06 · Selbsttest & Klassen-Umfrage' ||
    next.self_test.eyebrow === '05 · Selbsttest & Klassen-Umfrage'
  ) {
    next.self_test.eyebrow = defaults.self_test.eyebrow;
    touched = true;
  }
  if (next.self_test.headline === 'Milieu-Selbsttest 2035: Wo stehst du in 10 Jahren?') {
    next.self_test.headline = defaults.self_test.headline;
    touched = true;
  }
  if (
    next.self_test.description ===
      'Bestimme deinen eigenen Standort im 3D-Raum oder starte eine Live-Umfrage per QR-Code für den ganzen Kurs.' ||
    next.self_test.description ===
      'Finde deine Position im 3D-Modell oder starte eine Live-Umfrage per QR-Code.'
  ) {
    next.self_test.description = defaults.self_test.description;
    touched = true;
  }
  if (
    next.self_test.questions.length === 10 &&
    (next.self_test.questions[0].text ===
      'Für konsequenten Klimaschutz und gesellschaftlichen Wandel bin ich bereit, meinen eigenen Lebensstil und Konsum spürbar umzustellen.' ||
      next.self_test.questions[0].text ===
        'Für Klimaschutz und Wandel stelle ich meinen eigenen Konsum spürbar um.' ||
      next.self_test.questions[0].dimensionLabel === 'Dimension X · Werte')
  ) {
    next.self_test.questions = structuredClone(defaults.self_test.questions);
    touched = true;
  }
  if (
    next.self_test.secondSentences?.avantgarde ===
      'Damit erfüllst du die typischen Kriterien des Leitmilieus 2035, das technologischen Wandel und Klimatransformation aktiv gestaltet und davon profitiert.' ||
    next.self_test.secondSentences?.avantgarde ===
      'Du gestaltest Technik- und Klimawandel aktiv mit und profitierst davon.'
  ) {
    next.self_test.secondSentences = structuredClone(defaults.self_test.secondSentences);
    touched = true;
  }

  if (!touched) return next;
  return syncAllMilieuNamesAcrossSite(next).nextState;
}
