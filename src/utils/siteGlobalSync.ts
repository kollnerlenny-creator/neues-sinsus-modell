import type {
  ClassicMilieu2026Spec,
  MilieuId,
  MilieuSpec,
} from '../data/milieus';
import type {
  ContentSectionId,
  SiteContentState,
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

function replacePairInString(
  input: string,
  pairs: Array<{ from: string; to: string }>,
): string {
  let out = input;
  for (const { from, to } of pairs) {
    if (!from || from === to) continue;
    out = out.split(from).join(to);
  }
  return out;
}

function cascadePairsIntoFlowFallbacks(
  nextState: SiteContentState,
  pairs: Array<{ from: string; to: string }>,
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
  pairs: Array<{ from: string; to: string }>,
  currentKey?: string,
): { value: T; changed: boolean } {
  if (pairs.length === 0) return { value, changed: false };

  if (typeof value === 'string') {
    if (currentKey && PROTECTED_TEXT_KEYS.has(currentKey)) {
      return { value, changed: false };
    }
    const next = replacePairInString(value, pairs);
    return { value: next as unknown as T, changed: next !== value };
  }

  if (Array.isArray(value)) {
    let anyChanged = false;
    const nextArr = value.map((item) => {
      const res = replaceTextInSectionStrings(item, pairs);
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
      if (typeof v === 'string' && PROTECTED_TEXT_KEYS.has(k)) {
        nextObj[k] = v;
        continue;
      }
      const res = replaceTextInSectionStrings(v, pairs, k);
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

/**
 * Updates a 2035 milieu globally across all 7 SiteContent sections:
 * - Renames old name / shortName occurrences across texts, cards, causal chains & self-test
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

  const nextState = structuredClone(state);
  const changed = new Set<ContentSectionId>();

  // 1. Build rename pairs (longer string first so substring collisions don't double-replace)
  const renamePairs: Array<{ from: string; to: string }> = [];
  if (
    typeof patch.name === 'string' &&
    patch.name.trim().length > 0 &&
    patch.name.trim() !== prevMilieu.name
  ) {
    renamePairs.push({ from: prevMilieu.name, to: patch.name.trim() });
  }
  if (
    typeof patch.shortName === 'string' &&
    patch.shortName.trim().length > 0 &&
    patch.shortName.trim() !== prevMilieu.shortName &&
    patch.shortName.trim() !== prevMilieu.name
  ) {
    renamePairs.push({ from: prevMilieu.shortName, to: patch.shortName.trim() });
  }
  renamePairs.sort((a, b) => b.from.length - a.from.length);

  // 2. Cascade name changes across all sections BEFORE writing final patch onto target milieu
  if (renamePairs.length > 0) {
    const sectionsToCascade: ContentSectionId[] = [
      'meta',
      'milieus_2035',
      'milieus_2026',
      'transformation',
      'distribution',
      'self_test',
    ];
    for (const secId of sectionsToCascade) {
      const res = replaceTextInSectionStrings(nextState[secId], renamePairs);
      if (res.changed) {
        (nextState as unknown as Record<ContentSectionId, unknown>)[secId] =
          res.value;
        changed.add(secId);
      }
    }
    cascadePairsIntoFlowFallbacks(nextState, renamePairs, changed);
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

  const nextState = structuredClone(state);
  const changed = new Set<ContentSectionId>();

  const renamePairs: Array<{ from: string; to: string }> = [];
  if (
    typeof patch.name === 'string' &&
    patch.name.trim().length > 0 &&
    patch.name.trim() !== prevMilieu.name
  ) {
    renamePairs.push({ from: prevMilieu.name, to: patch.name.trim() });
  }
  if (
    typeof patch.shortName === 'string' &&
    patch.shortName.trim().length > 0 &&
    patch.shortName.trim() !== prevMilieu.shortName &&
    patch.shortName.trim() !== prevMilieu.name
  ) {
    renamePairs.push({ from: prevMilieu.shortName, to: patch.shortName.trim() });
  }
  renamePairs.sort((a, b) => b.from.length - a.from.length);

  if (renamePairs.length > 0) {
    const sectionsToCascade: ContentSectionId[] = [
      'meta',
      'milieus_2035',
      'milieus_2026',
      'transformation',
      'distribution',
      'self_test',
    ];
    for (const secId of sectionsToCascade) {
      const res = replaceTextInSectionStrings(nextState[secId], renamePairs);
      if (res.changed) {
        (nextState as unknown as Record<ContentSectionId, unknown>)[secId] =
          res.value;
        changed.add(secId);
      }
    }
    cascadePairsIntoFlowFallbacks(nextState, renamePairs, changed);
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
