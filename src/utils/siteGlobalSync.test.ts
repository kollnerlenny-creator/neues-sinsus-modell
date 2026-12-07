import assert from 'node:assert/strict';
import test from 'node:test';
import { createDefaultSiteContent } from '../data/siteContentDefaults.ts';
import {
  countGlobalTextMatches,
  isCorruptedText,
  repairCorruptedSiteContent,
  replaceTextGlobally,
  syncAllMilieuNamesAcrossSite,
  updateMilieu2026Globally,
  updateMilieu2035Globally,
  upgradeLegacySiteContentDefaults,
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
  assert.ok(healedAdaptiv.splitSummary?.includes('Aufstieg'));
  assert.equal(healedAdaptiv.splitSummary?.includes('setreitneirotfnukuz'), false);

  const healedTr1 = repaired.nextState.distribution.flowTransitions?.['c2026_adaptiv_pragmatisch->erodierte_mitte'];
  assert.ok(healedTr1?.splitReason.includes('Bürojobs'));
  assert.ok(healedTr1?.splitReason.includes('weiter steigen'));

  const healedTr2 = repaired.nextState.distribution.flowTransitions?.['c2026_adaptiv_pragmatisch->prekariat'];
  assert.ok(healedTr2?.splitReason.includes('Erspartes'));
  assert.equal(healedTr2?.splitReason.includes('setreitneirotfnukuz'), false);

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
  assert.equal(idReplace.nextState.meta.navLinks[0].href, '#aufspaltung');
});

test('all 16 milieu renames replace inflected German phrases while keeping safe non-milieu phrases intact', () => {
  let state = createDefaultSiteContent();
  for (let i = 0; i < state.milieus_2035.milieus.length; i++) {
    const id = state.milieus_2035.milieus[i].id;
    state = updateMilieu2035Globally(state, id, {
      name: `[[Lang35_${i}]]`,
      shortName: `[[Kurz35_${i}]]`,
    }).nextState;
  }
  for (let i = 0; i < state.milieus_2026.classicMilieus.length; i++) {
    const id = state.milieus_2026.classicMilieus[i].id;
    state = updateMilieu2026Globally(state, id, {
      name: `[[Lang26_${i}]]`,
      shortName: `[[Kurz26_${i}]]`,
    }).nextState;
  }

  // Specific inflected forms across sections and flow summaries must be updated
  const avantgardeMerge = state.milieus_2035.milieus.find((m) => m.id === 'avantgarde')?.mergeSummary ?? '';
  const idxPostMat = state.milieus_2026.classicMilieus.findIndex((m) => m.id === 'c2026_postmateriell');
  assert.ok(avantgardeMerge.includes(`[[Kurz26_${idxPostMat}]]`)); // Postmaterielle -> c2026_postmateriell
  assert.equal(avantgardeMerge.includes('Postmaterielle'), false);

  const shift1Baseline = state.distribution.causalShifts[1].baseline2026 ?? '';
  const idxNostalgisch = state.milieus_2026.classicMilieus.findIndex((m) => m.id === 'c2026_nostalgisch_buergerlich');
  assert.ok(shift1Baseline.includes(`[[Kurz26_${idxNostalgisch}]]`)); // Nostalgisch-Bürgerliche
  assert.equal(shift1Baseline.includes('Nostalgisch-Bürgerliche'), false);

  const calc3 = state.transformation.calcSteps[3].summary;
  assert.ok(calc3.includes('[[Kurz35_2]]')); // Digital-Adaptives Milieu
  assert.ok(calc3.includes('[[Kurz35_1]]')); // Konservativ-Etablierte
  assert.equal(calc3.includes('Digital-Adaptives Milieu'), false);
  assert.equal(calc3.includes('Konservativ-Etablierte'), false);

  const konsumMerge = state.distribution.flowTransitions?.['c2026_konsum_hedonistisch->prekariat']?.mergeReason ?? '';
  const idxKonsum = state.milieus_2026.classicMilieus.findIndex((m) => m.id === 'c2026_konsum_hedonistisch');
  assert.ok(konsumMerge.includes(`[[Kurz26_${idxKonsum}]]`)); // Konsum-Milieu
  assert.equal(konsumMerge.includes('Konsum-Milieu'), false);

  const perfSplitSummary =
    state.milieus_2026.classicMilieus.find((m) => m.id === 'c2026_performer')?.splitSummary ?? '';
  assert.ok(perfSplitSummary.includes('[[Kurz35_1]]')); // Bewahrern -> konservativ shortName
  assert.equal(perfSplitSummary.includes('Bewahrern'), false);

  // Guarded non-milieu uses remain untouched
  const expDesc = state.milieus_2026.classicMilieus.find((m) => m.id === 'c2026_expeditiv')?.description ?? '';
  assert.ok(expDesc.includes('kreative Avantgarde'));
});

test('syncAllMilieuNamesAcrossSite and repairCorruptedSiteContent align lingering old names idempotently', () => {
  const custom = createDefaultSiteContent();
  // Simulate old saved Firestore data where custom milieu names were saved before inflected cascade existed
  const av = custom.milieus_2035.milieus.find((m) => m.id === 'avantgarde')!;
  av.name = 'Neue Tech-Ökologische Avantgarde';
  av.shortName = 'Avantgarde 2035';
  av.detailedProfile = 'Die Tech-Ökologische Avantgarde prägt 2035 viele Bereiche.';

  const kons = custom.milieus_2035.milieus.find((m) => m.id === 'konservativ')!;
  kons.name = 'Vermögens-Bewahrer';
  kons.shortName = 'Bewahrer-Block';

  const firstPass = repairCorruptedSiteContent(custom);
  assert.ok(firstPass.repairedCount > 0);
  assert.ok(firstPass.repairedSections.includes('transformation'));
  assert.ok(firstPass.repairedSections.includes('distribution'));

  const step4Summary = firstPass.nextState.transformation.calcSteps[3].summary;
  assert.ok(step4Summary.includes('Avantgarde 2035'));
  assert.equal(step4Summary.includes('Tech-Öko Avantgarde'), false);

  const avProfile = firstPass.nextState.milieus_2035.milieus.find((m) => m.id === 'avantgarde')!.detailedProfile;
  assert.ok(avProfile.includes('Neue Tech-Ökologische Avantgarde'));
  assert.equal(avProfile.includes('Neue Neue'), false);

  // Second pass must be a complete no-op (100% idempotent even with substring custom names)
  const secondPass = repairCorruptedSiteContent(firstPass.nextState);
  assert.equal(secondPass.repairedCount, 0);
  assert.deepEqual(secondPass.repairedSections, []);

  const thirdSync = syncAllMilieuNamesAcrossSite(firstPass.nextState);
  assert.equal(thirdSync.changedSections.length, 0);
});

test('upgradeLegacySiteContentDefaults upgrades legacy v1 boilerplate and shares while preserving custom names', () => {
  const legacy = createDefaultSiteContent();
  legacy.meta.navLinks = [
    { href: '#modell-3d', label: '3D-Modell' },
    { href: '#milieus-detail', label: 'Die 6 Milieus' },
    { href: '#transformation', label: 'Transformation' },
    { href: '#verteilung', label: 'Verteilung' },
    { href: '#selbsttest', label: 'Selbsttest' },
  ];
  const oldShares: Record<string, number> = {
    avantgarde: 13,
    konservativ: 15,
    digital_adaptiv: 12,
    erodierte_mitte: 25,
    senioren: 18,
    prekariat: 17,
  };
  for (const m of legacy.milieus_2035.milieus) {
    m.share2026 = oldShares[m.id];
  }
  legacy.distribution.causalShifts[0].transition = '16 % → 24 %';
  legacy.distribution.causalShifts[1].transition = '20 % → 15 %';
  legacy.distribution.causalShifts[2].transition = '13 % → 16 %';

  // User already customized a milieu name -> must be preserved after upgrade!
  const renamed = updateMilieu2035Globally(legacy, 'senioren', {
    name: 'Ältere Generation 2035',
    shortName: 'Ältere Generation',
  }).nextState;

  const upgraded = upgradeLegacySiteContentDefaults(renamed);
  assert.equal(upgraded.meta.navLinks.length, 3);
  assert.equal(
    upgraded.milieus_2035.milieus.find((m) => m.id === 'senioren')?.name,
    'Ältere Generation 2035',
  );
  assert.equal(
    upgraded.milieus_2035.milieus.find((m) => m.id === 'senioren')?.share2026,
    17,
  );
  assert.equal(
    upgraded.milieus_2035.milieus.find((m) => m.id === 'erodierte_mitte')?.share2026,
    24,
  );
  assert.equal(upgraded.distribution.causalShifts[0].transition, '17 % → 24 %');
  assert.equal(upgraded.distribution.causalShifts[1].transition, '24 % → 15 %');
  assert.equal(upgraded.distribution.causalShifts[2].transition, '14 % → 16 %');
  assert.ok(
    upgraded.distribution.causalShifts[0].question.includes('Ältere Generation'),
  );
});

test('upgradeLegacySiteContentDefaults simplifies verbose v2 Firestore milieu prose & transformation cards while keeping custom names', () => {
  const base = createDefaultSiteContent();
  base.meta.heroShifts[0].title = 'Verdichtung der Lebenswelten';
  base.meta.heroShifts[1].title = 'Neue Höhe: Krisenresilienz';
  base.meta.heroShifts[2].title = 'Demografischer Kipp-Punkt';

  base.transformation.arguments[0].title = 'Warum schrumpft die Zahl der Milieus von 10 auf 6?';
  base.transformation.arguments[0].body =
    'Im SINUS-Modell von 2026 existieren 10 fein ausdifferenzierte Lebenswelten...';
  base.transformation.arguments[1].body =
    'Eine zweidimensionale Darstellung (Geld/Bildung vs. Werte) reicht 2035 nicht mehr aus.';
  base.transformation.arguments[2].body =
    'Während sich die 10 Kreise 2026 stark überlappen, führen algorithmische Echokammern zu Gräben.';

  const m0 = base.milieus_2035.milieus.find((m) => m.id === 'avantgarde')!;
  m0.detailedProfile = 'Hochgebildete Akademiker und Unternehmer profitieren massiv...';
  const m5 = base.milieus_2035.milieus.find((m) => m.id === 'prekariat')!;
  m5.detailedProfile = 'Am unteren Ende des sozialen Raums konzentrieren sich Haushalte...';

  base.distribution.causalShifts[2].question =
    'Warum wächst das „Abgehängte überfordertes Milieu“ auf 16 %?';

  const renamed = updateMilieu2035Globally(base, 'prekariat', {
    name: 'überfordertes Milieu',
    shortName: 'überfordertes Milieu',
  }).nextState;

  const upgraded = upgradeLegacySiteContentDefaults(renamed);
  assert.equal(upgraded.meta.heroShifts[0].title, 'Weniger, aber schärfere Gruppen');
  assert.ok(upgraded.transformation.arguments[0].body.includes('ähnliche Lebenswelten'));
  assert.ok(
    upgraded.milieus_2035.milieus
      .find((m) => m.id === 'avantgarde')
      ?.detailedProfile.includes('in Tech-Firmen, Unis und Medien oft den Ton an'),
  );
  assert.ok(
    upgraded.milieus_2035.milieus
      .find((m) => m.id === 'prekariat')
      ?.detailedProfile.includes('Haushalte ohne Erspartes'),
  );
  assert.equal(
    upgraded.distribution.causalShifts[2].question,
    'Warum wächst die Gruppe „überfordertes Milieu“ auf 16 %?',
  );
});

test('upgradeLegacySiteContentDefaults upgrades v3 jargon to 11th-grade copy while keeping custom names and colors', () => {
  const v3 = createDefaultSiteContent();
  v3.meta.footerRight = 'Gesellschaftslehre · 2026 → 2035';
  v3.meta.heroShifts[0].title = 'Weniger, aber schärfere Gruppen';
  v3.meta.heroShifts[1].title = 'Neue Höhe: Krisenfestigkeit';
  v3.meta.heroShifts[1].accent = '#12abcd';
  v3.meta.heroShifts[2].title = 'Großer Renten-Schub';

  v3.axes_rifts.axisLabels[1].text = 'X · Grundorientierung';
  v3.axes_rifts.axisLabels[4].text = 'Y · Soziale Lage';
  v3.axes_rifts.axisLabels[6].text = 'Z · Resilienz 2035';

  const av = v3.milieus_2035.milieus.find((m) => m.id === 'avantgarde')!;
  av.socialLayerLabel = 'Oberschicht / Hohe Ressourcenlage';
  av.detailedProfile = 'Diese Gruppe gibt 2035 oft den Ton an.';

  const kons = v3.milieus_2035.milieus.find((m) => m.id === 'konservativ')!;
  kons.resilienceMechanism = 'Große Vermögenspolster und Eigentum federn Krisen ab.';

  const exp26 = v3.milieus_2026.classicMilieus.find((m) => m.id === 'c2026_expeditiv')!;
  exp26.socialLayer = 'Soziale Lage · Aufsteiger';
  exp26.valueOrientation = 'Grundorientierung · Wandel';

  v3.transformation.headline = 'Warum aus 2D ein schwebendes 3D-Modell wird';
  v3.transformation.arguments[0].body =
    'KI, hohe Wohnkosten und der Renten-Schub lassen ähnliche Freizeit- und Konsumstile zusammenwachsen.';
  v3.transformation.arguments[1].body =
    'Geld allein reicht 2035 nicht mehr. Die Höhe (Z-Achse) zeigt die Krisenfestigkeit.';
  v3.transformation.arguments[2].body =
    'Statt Übergängen entstehen durch digitale Echokammern und teure Viertel klare Gräben.';

  v3.distribution.headline = 'Warum genau diese Prozente? Die 6 Gruppen verständlich erklärt';
  v3.self_test.questions[0].dimensionLabel = 'Dimension X · Werte';

  const renamed = updateMilieu2035Globally(v3, 'avantgarde', {
    name: 'Zukunfts-Elite 2035',
    shortName: 'Zukunfts-Elite',
    colorHex: '#11cc99',
  }).nextState;

  const upgraded = upgradeLegacySiteContentDefaults(renamed);
  assert.equal(upgraded.meta.footerRight, 'Gemeinschaftskunde / GRW · Oberstufe');
  assert.equal(upgraded.meta.heroShifts[1].title, 'Neue Höhe: Krisenschutz');
  assert.equal(upgraded.meta.heroShifts[1].accent, '#11cc99');
  assert.equal(upgraded.axes_rifts.axisLabels[1].text, 'X · Werte & Einstellung');
  assert.equal(upgraded.axes_rifts.axisLabels[4].text, 'Y · Geld & Bildung');
  assert.equal(upgraded.axes_rifts.axisLabels[6].text, 'Z · Krisenresilienz 2035');

  const upgradedAv = upgraded.milieus_2035.milieus.find((m) => m.id === 'avantgarde')!;
  assert.equal(upgradedAv.name, 'Zukunfts-Elite 2035');
  assert.equal(upgradedAv.shortName, 'Zukunfts-Elite');
  assert.equal(upgradedAv.colorHex, '#11cc99');
  assert.equal(upgradedAv.socialLayerLabel, 'Hohes Einkommen · Öko & Digital');

  const upgradedKons = upgraded.milieus_2035.milieus.find((m) => m.id === 'konservativ')!;
  assert.ok(upgradedKons.resilienceMechanism.includes('Geldpolster'));

  const upgradedExp26 = upgraded.milieus_2026.classicMilieus.find((m) => m.id === 'c2026_expeditiv')!;
  assert.equal(upgradedExp26.socialLayer, 'Gutes Einkommen / Junge Mitte');

  assert.equal(
    upgraded.transformation.headline,
    'Warum aus einer flachen 2D-Karte ein 3D-Modell wird',
  );
  assert.equal(
    upgraded.distribution.headline,
    'Warum genau diese Prozente? Die 6 Gruppen erklärt',
  );
  assert.equal(upgraded.self_test.questions[0].dimensionLabel, 'X · Werte & Einstellung');

  // Idempotent on second pass
  const secondPass = upgradeLegacySiteContentDefaults(upgraded);
  assert.deepEqual(secondPass, upgraded);
});

test('upgradeLegacySiteContentDefaults enriches brief Krisenresilienz explanations while keeping custom user milieu names', () => {
  const v4 = createDefaultSiteContent();
  v4.meta.stageAxisKeyZ = 'Schutz vor Krisen (0–100)';
  v4.transformation.description =
    'Das alte 2D-Modell zeigt nur Geld und Werte. Die neue Höhe (Z-Achse) zeigt zusätzlich, wie gut eine Gruppe gegen Krisen geschützt ist.';
  v4.transformation.arguments[1].body =
    'Gleiches Einkommen reicht 2035 nicht mehr – die Höhe zeigt, wie gut Bildung, Eigentum und KI-Können vor Krisen schützen.';

  const kons = v4.milieus_2035.milieus.find((m) => m.id === 'konservativ')!;
  kons.name = 'Konservativ wirtschaftliches Milieu';
  kons.shortName = 'Konservativ wirtschaftliches Milieu';
  kons.resilienceMechanism = 'Rücklagen und Immobilien federn Krisen ab. Teure Altbau-Sanierungen drücken die Höhe leicht (58/100).';

  const senioren = v4.milieus_2035.milieus.find((m) => m.id === 'senioren')!;
  senioren.name = 'Traditionelle Senioren';
  senioren.shortName = 'Traditionelle Senioren';
  senioren.resilienceMechanism = 'Feste Renten halten bei Pflege- und Energiepreisen kaum mit; reine Online-Dienste schaffen neue Hürden.';

  const upgraded = upgradeLegacySiteContentDefaults(v4);
  assert.ok(upgraded.meta.stageAxisKeyZ.includes('Krisenresilienz'));
  assert.ok(upgraded.transformation.description.includes('wie gut eine Gruppe gegen Krisen geschützt ist'));
  assert.ok(upgraded.transformation.arguments[1].body.includes('CO₂-Heizkosten'));

  const upgradedKons = upgraded.milieus_2035.milieus.find((m) => m.id === 'konservativ')!;
  assert.equal(upgradedKons.name, 'Konservativ wirtschaftliches Milieu');
  assert.ok(upgradedKons.resilienceMechanism.includes('58 von 100'));
  assert.ok(upgradedKons.resilienceMechanism.includes('Vorsicht bei KI'));

  const upgradedSen = upgraded.milieus_2035.milieus.find((m) => m.id === 'senioren')!;
  assert.equal(upgradedSen.name, 'Traditionelle Senioren');
  assert.ok(upgradedSen.resilienceMechanism.includes('Feste Renten'));
  assert.ok(upgradedSen.resilienceMechanism.includes('Banken'));
});

