import assert from 'node:assert/strict';
import test from 'node:test';
import { CLASSIC_MILIEUS_2026, MILIEUS } from '../data/milieus';
import {
  CANONICAL_MILIEU_TRANSITIONS,
  ORDERED_2026_IDS,
  ORDERED_2035_IDS,
  computeSankeyLayout,
} from './milieuFlows';

test('CANONICAL_MILIEU_TRANSITIONS conserve 100% across all 10 2026 milieus and 6 2035 milieus', () => {
  const total2026 = CLASSIC_MILIEUS_2026.reduce((s, m) => s + m.share2026, 0);
  const total2035 = MILIEUS.reduce((s, m) => s + m.share2035, 0);
  assert.equal(total2026, 100);
  assert.equal(total2035, 100);

  for (const m2026 of CLASSIC_MILIEUS_2026) {
    const outSum = CANONICAL_MILIEU_TRANSITIONS.filter(
      (t) => t.sourceId === m2026.id,
    ).reduce((s, t) => s + t.points, 0);
    assert.equal(
      outSum,
      m2026.share2026,
      `2026 outgoing sum mismatch for ${m2026.id}`,
    );
  }

  for (const m2035 of MILIEUS) {
    const inSum = CANONICAL_MILIEU_TRANSITIONS.filter(
      (t) => t.targetId === m2035.id,
    ).reduce((s, t) => s + t.points, 0);
    assert.equal(
      inSum,
      m2035.share2035,
      `2035 incoming sum mismatch for ${m2035.id}`,
    );
  }
});

test('computeSankeyLayout aligns node coordinates and exact slice boundaries without gaps', () => {
  const layout = computeSankeyLayout(CLASSIC_MILIEUS_2026, MILIEUS, {
    topY: 40,
    bottomY: 600,
    leftGap: 8,
    rightGap: 12,
  });

  assert.equal(layout.nodes2026.length, ORDERED_2026_IDS.length);
  assert.equal(layout.nodes2035.length, ORDERED_2035_IDS.length);
  assert.equal(layout.totalPoints, 100);

  // Every 2026 node slice stack fills [y0, y1]
  for (const node of layout.nodes2026) {
    const outLinks = layout.links.filter((l) => l.sourceId === node.id);
    const sliceSum = outLinks.reduce(
      (s, l) => s + (l.sourceY1 - l.sourceY0),
      0,
    );
    assert.ok(
      Math.abs(sliceSum - node.height) < 0.01,
      `Left slices mismatch height for ${node.id}`,
    );
  }

  // Every 2035 node slice stack fills [y0, y1] and has a merge explanation
  for (const node of layout.nodes2035) {
    assert.ok(node.mergeSummary.length > 25, `Missing mergeSummary for ${node.id}`);
    const inLinks = layout.links.filter((l) => l.targetId === node.id);
    const sliceSum = inLinks.reduce(
      (s, l) => s + (l.targetY1 - l.targetY0),
      0,
    );
    assert.ok(
      Math.abs(sliceSum - node.height) < 0.01,
      `Right slices mismatch height for ${node.id}`,
    );
  }

  for (const node of layout.nodes2026) {
    assert.ok(node.splitSummary.length > 25, `Missing splitSummary for ${node.id}`);
  }
  for (const link of layout.links) {
    assert.ok(link.splitReason.length > 25, `Missing splitReason for ${link.id}`);
    assert.ok(link.mergeReason.length > 25, `Missing mergeReason for ${link.id}`);
  }
});
