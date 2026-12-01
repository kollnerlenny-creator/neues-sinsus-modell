import assert from 'node:assert/strict';
import test from 'node:test';
import { createDefaultSiteContent } from '../data/siteContentDefaults.ts';
import {
  countGlobalTextMatches,
  replaceTextGlobally,
  updateMilieu2026Globally,
  updateMilieu2035Globally,
} from './siteGlobalSync.ts';

test('updateMilieu2035Globally cascades name, shortName, colorHex, share2035 and resilienceScore globally', () => {
  const base = createDefaultSiteContent();
  const { nextState, changedSections } = updateMilieu2035Globally(
    base,
    'avantgarde',
    {
      name: 'Klima-Pioniere',
      shortName: 'Klima-Pionier',
      colorHex: '#22c55e',
      share2035: 19,
      resilienceScore: 80,
    },
  );

  assert.ok(changedSections.includes('milieus_2035'));
  assert.ok(changedSections.includes('milieus_2026'));
  assert.ok(changedSections.includes('distribution'));
  assert.ok(changedSections.includes('transformation'));
  assert.ok(changedSections.includes('meta'));

  const updated = nextState.milieus_2035.milieus.find((m) => m.id === 'avantgarde');
  assert.ok(updated);
  assert.equal(updated.name, 'Klima-Pioniere');
  assert.equal(updated.shortName, 'Klima-Pionier');
  assert.equal(updated.colorHex, '#22c55e');
  assert.equal(updated.emissiveHex, '#22c55e');
  assert.equal(updated.share2035, 19);
  assert.equal(updated.resilienceScore, 80);
  // 0.8 + (80 / 100) * 6.5 = 6.0
  assert.equal(updated.elevation2035, 6.0);

  // Old names should no longer linger in visible texts across cascaded sections
  const serializedDist = JSON.stringify(nextState.distribution.causalShifts);
  assert.equal(serializedDist.includes('Tech-Ökologische Avantgarde'), false);
  assert.ok(serializedDist.includes('Klima-Pioniere'));

  // Sub-groups and accents synced cleanly
  const avantgardeShift = nextState.distribution.causalShifts[3];
  assert.equal(avantgardeShift.accentColor, '#22c55e');
  const calcStep = nextState.transformation.calcSteps[3];
  assert.equal(calcStep.color, '#22c55e');
  const heroShift = nextState.meta.heroShifts[1];
  assert.equal(heroShift.accent, '#22c55e');

  // Flow splitSummary of postmateriell (2026) should receive updated shortName
  const postMat = nextState.milieus_2026.classicMilieus.find(
    (m) => m.id === 'c2026_postmateriell',
  );
  assert.ok(postMat?.splitSummary);
  assert.ok(postMat.splitSummary.includes('Klima-Pionier'));
  assert.equal(postMat.splitSummary.includes('Tech-Öko Avantgarde'), false);
});

test('updateMilieu2026Globally cascades classic milieu renames into 2035 origins and flow fallbacks', () => {
  const base = createDefaultSiteContent();
  const { nextState, changedSections } = updateMilieu2026Globally(
    base,
    'c2026_expeditiv',
    {
      name: 'Digitale Avantgarde 2026',
      shortName: 'Digi-Avantgarde',
    },
  );

  assert.ok(changedSections.includes('milieus_2026'));
  assert.ok(changedSections.includes('milieus_2035'));

  const updated2026 = nextState.milieus_2026.classicMilieus.find(
    (m) => m.id === 'c2026_expeditiv',
  );
  assert.ok(updated2026);
  assert.equal(updated2026.name, 'Digitale Avantgarde 2026');
  assert.equal(updated2026.shortName, 'Digi-Avantgarde');

  const avantgarde2035 = nextState.milieus_2035.milieus.find(
    (m) => m.id === 'avantgarde',
  );
  assert.ok(avantgarde2035);
  assert.ok(avantgarde2035.originFrom2026.includes('Digi-Avantgarde'));
});

test('countGlobalTextMatches and replaceTextGlobally cover sections and flow fallbacks while keeping protected keys intact', () => {
  const base = createDefaultSiteContent();
  const counts = countGlobalTextMatches(base, 'Babyboomer', false);
  assert.ok(counts.totalMatches > 0);
  assert.ok(counts.sectionCount >= 1);

  const { nextState, changedSections, occurrenceCount } = replaceTextGlobally(
    base,
    'Babyboomer',
    'Alterskohorte 1960er',
    false,
  );
  assert.equal(occurrenceCount, counts.totalMatches);
  assert.ok(changedSections.length >= 1);

  const afterCounts = countGlobalTextMatches(nextState, 'Babyboomer', false);
  assert.equal(afterCounts.totalMatches, 0);

  // Protected keys (such as milieu IDs / hrefs / colorHex) must remain unchanged even if queried
  const idReplace = replaceTextGlobally(base, 'avantgarde', 'NEU', true);
  assert.equal(
    idReplace.nextState.milieus_2035.milieus.find((m) => m.id === 'avantgarde')?.id,
    'avantgarde',
  );
  assert.equal(idReplace.nextState.meta.navLinks[0].href, '#modell-3d');
});
