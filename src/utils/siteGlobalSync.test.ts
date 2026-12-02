import assert from 'node:assert/strict';
import test from 'node:test';
import { createDefaultSiteContent } from '../data/siteContentDefaults.ts';
import {
  countGlobalTextMatches,
  isCorruptedText,
  repairCorruptedSiteContent,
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
    'c2026_performer',
    {
      name: 'Leistungs-Elite 2026',
      shortName: 'Leistungs-Elite',
    },
  );

  assert.ok(changedSections.includes('milieus_2026'));
  assert.ok(changedSections.includes('milieus_2035'));

  const updated2026 = nextState.milieus_2026.classicMilieus.find(
    (m) => m.id === 'c2026_performer',
  );
  assert.ok(updated2026);
  assert.equal(updated2026.name, 'Leistungs-Elite 2026');
  assert.equal(updated2026.shortName, 'Leistungs-Elite');

  const digitalAdaptiv2035 = nextState.milieus_2035.milieus.find(
    (m) => m.id === 'digital_adaptiv',
  );
  assert.ok(digitalAdaptiv2035);
  assert.ok(digitalAdaptiv2035.originFrom2026.includes('Leistungs-Elite'));
});

test('short names (<4 chars) and word boundaries never corrupt prose words or inflected neighbors', () => {
  const base = createDefaultSiteContent();
  // Simulate a milieu temporarily having a short 1-2 char name and then being renamed
  base.milieus_2035.milieus[4].shortName = 'ü';
  const step1 = updateMilieu2035Globally(base, 'prekariat', {
    shortName: 'überfordertes Milieu',
  });
  const serialized = JSON.stringify(step1.nextState);
  assert.equal(serialized.includes('Büberfordertes'), false);
  assert.equal(serialized.includes('drüberfordertes'), false);

  // Renaming 2026 "Traditionell" must NOT corrupt 2035 "Traditionelle Senioren"
  const step2 = updateMilieu2026Globally(createDefaultSiteContent(), 'c2026_traditionell', {
    name: 'Klassik-Stamm',
    shortName: 'Klassik',
  });
  const senioren = step2.nextState.milieus_2035.milieus.find(
    (m) => m.id === 'senioren',
  );
  assert.equal(senioren?.name, 'Traditionelle Senioren-Mehrheit');
});

test('repairCorruptedSiteContent heals keystroke-cascade gibberish while keeping valid custom names', () => {
  const corrupted = createDefaultSiteContent();

  // Set user's valid custom names
  const avantgarde = corrupted.milieus_2035.milieus.find((m) => m.id === 'avantgarde')!;
  avantgarde.name = 'ökologisches-zukunftsorientiertes';
  avantgarde.shortName = 'Digital-Angepasstes-Leistungs-Milieu';

  const mitte = corrupted.milieus_2035.milieus.find((m) => m.id === 'erodierte_mitte')!;
  mitte.shortName = 'gespaltenes Arbeitnehmermilieu';

  const prekariat = corrupted.milieus_2035.milieus.find((m) => m.id === 'prekariat')!;
  prekariat.shortName = 'überfordertes Milieu';

  // Inject exact corruption examples from the screenshot
  const adaptiv = corrupted.milieus_2026.classicMilieus.find(
    (m) => m.id === 'c2026_adaptiv_pragmatisch',
  )!;
  adaptiv.splitSummary =
    'Die klassische Mitte zerbricht an drei Kräften gleichzeitig: KI-Weiterbildung ermökologisches-zukunftsorientiertessetreitneirotfnukuz-sehcsigologlicht Aufstieg, Automatisierung drüberfordertessetredrofrebckt Büroverwaltung.';

  corrupted.distribution.flowTransitions = {
    'c2026_adaptiv_pragmatisch->erodierte_mitte': {
      splitReason:
        'Sachbearbeiter und klassische Büberfordertessetredrofreroangestellte spüberfordertessetredrofreren direkten Rationalisierungsdruck.',
      mergeReason: 'Direkter Druck durch KI.',
    },
    'c2026_adaptiv_pragmatisch->prekariat': {
      splitReason:
        'Haushalte ohne Vermökologisches-zukunftsorientiertessetreitneirotfnukuz-sehcsigologenspolster verlieren den Anschluss.',
      mergeReason: 'Ohne Polster droht Abstieg.',
    },
  };

  // Inject corrupted 2026 shortNames from screenshot
  const konservativ26 = corrupted.milieus_2026.classicMilieus.find(
    (m) => m.id === 'c2026_konservativ_gehoben',
  )!;
  konservativ26.shortName = 'KonservativeGehoben';

  const neoOeko26 = corrupted.milieus_2026.classicMilieus.find(
    (m) => m.id === 'c2026_neo_oekologisch',
  )!;
  neoOeko26.shortName = 'Neo-Öko-Zukunftsmilieukologisch';

  const nostalgisch26 = corrupted.milieus_2026.classicMilieus.find(
    (m) => m.id === 'c2026_nostalgisch_buergerlich',
  )!;
  nostalgisch26.shortName = 'Nostalgisch-Büberfordertesrgerlich';

  // Custom milieu names remain intact
  assert.equal(isCorruptedText('ermökologisches-zukunftsorientiertessetreitneirotfnukuz-sehcsigologlicht'), true);
  assert.equal(isCorruptedText('Digital-Angepasstes-Leistungs-Milieu', new Set(['Digital-Angepasstes-Leistungs-Milieu'])), false);

  const cleanCheck = repairCorruptedSiteContent(createDefaultSiteContent());
  assert.equal(cleanCheck.repairedCount, 0);

  const repaired = repairCorruptedSiteContent(corrupted);
  assert.ok(repaired.repairedCount >= 6);
  assert.ok(repaired.repairedSections.includes('milieus_2026'));
  assert.ok(repaired.repairedSections.includes('distribution'));

  assert.equal(
    repaired.nextState.milieus_2026.classicMilieus.find(
      (m) => m.id === 'c2026_konservativ_gehoben',
    )?.shortName,
    'Konservativ-Gehoben',
  );
  assert.equal(
    repaired.nextState.milieus_2026.classicMilieus.find(
      (m) => m.id === 'c2026_neo_oekologisch',
    )?.shortName,
    'Neo-Ökologisch',
  );
  assert.equal(
    repaired.nextState.milieus_2026.classicMilieus.find(
      (m) => m.id === 'c2026_nostalgisch_buergerlich',
    )?.shortName,
    'Nostalgisch-Bürgerlich',
  );

  const healedAdaptiv = repaired.nextState.milieus_2026.classicMilieus.find(
    (m) => m.id === 'c2026_adaptiv_pragmatisch',
  )!;
  assert.ok(healedAdaptiv.splitSummary?.includes('ermöglicht'));
  assert.equal(healedAdaptiv.splitSummary?.includes('setreitneirotfnukuz'), false);

  const healedTr1 = repaired.nextState.distribution.flowTransitions?.['c2026_adaptiv_pragmatisch->erodierte_mitte'];
  assert.ok(healedTr1?.splitReason.includes('Büroangestellte'));
  assert.ok(healedTr1?.splitReason.includes('spüren'));

  const healedTr2 = repaired.nextState.distribution.flowTransitions?.['c2026_adaptiv_pragmatisch->prekariat'];
  assert.ok(healedTr2?.splitReason.includes('Vermögenspolster'));

  // Custom milieu names remain intact
  assert.equal(
    repaired.nextState.milieus_2035.milieus.find((m) => m.id === 'avantgarde')?.shortName,
    'Digital-Angepasstes-Leistungs-Milieu',
  );
  assert.equal(
    repaired.nextState.milieus_2035.milieus.find((m) => m.id === 'prekariat')?.shortName,
    'überfordertes Milieu',
  );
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
