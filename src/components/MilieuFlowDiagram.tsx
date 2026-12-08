import {
  ArrowLeftRight,
  ArrowUpDown,
  Compass,
  Download,
  GitBranch,
  GitMerge,
  RotateCcw,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSiteContent } from '../context/ContentContext';
import type { MilieuId } from '../data/milieus';
import {
  type ClassicMilieu2026Id,
  type ComputedFlowLink,
  computeSankeyLayout,
} from '../utils/milieuFlows';
import { hexToRgba, toPastelHex } from '../utils/pastelColor';
import { EditableNumber, EditableText } from './EditableText';
import { MilieuDistributionEvidencePanel } from './MilieuDistributionEvidencePanel';

export interface FlowPinRequest {
  side: '2026' | '2035';
  id: string;
  nonce: number;
}

type SelectedNode =
  | { side: '2026'; id: ClassicMilieu2026Id }
  | { side: '2035'; id: MilieuId }
  | null;

type FilterMode = 'all' | 'splits' | 'merges';
type DiagramOrientation = 'vertical' | 'horizontal';

// Horizontal viewBox constants
const H_WIDTH = 1160;
const H_HEIGHT = 650;
const H_LEFT_BAR_X = 258;
const H_BAR_WIDTH = 14;
const H_RIGHT_BAR_X = 870;
const H_RIBBON_X0 = H_LEFT_BAR_X + H_BAR_WIDTH;
const H_RIBBON_X1 = H_RIGHT_BAR_X;

// Vertical viewBox constants (ribbons & bars only; 2026 & 2035 buttons sit in compact single rows above/below)
const V_WIDTH = 1160;
const V_HEIGHT = 356;
const V_STACK_LEFT = 6;
const V_STACK_RIGHT = 1154;
const V_TOP_BAR_Y = 4;
const V_BAR_THICKNESS = 14;
const V_BOT_BAR_Y = 336;
const V_RIBBON_Y0 = V_TOP_BAR_Y + V_BAR_THICKNESS;
const V_RIBBON_Y1 = V_BOT_BAR_Y;

function buildHorizontalRibbonPath(link: ComputedFlowLink): string {
  const dx = H_RIBBON_X1 - H_RIBBON_X0;
  const c1x = H_RIBBON_X0 + dx * 0.46;
  const c2x = H_RIBBON_X1 - dx * 0.46;
  return [
    `M ${H_RIBBON_X0} ${link.sourceY0.toFixed(2)}`,
    `C ${c1x.toFixed(2)} ${link.sourceY0.toFixed(2)}, ${c2x.toFixed(2)} ${link.targetY0.toFixed(2)}, ${H_RIBBON_X1} ${link.targetY0.toFixed(2)}`,
    `L ${H_RIBBON_X1} ${link.targetY1.toFixed(2)}`,
    `C ${c2x.toFixed(2)} ${link.targetY1.toFixed(2)}, ${c1x.toFixed(2)} ${link.sourceY1.toFixed(2)}, ${H_RIBBON_X0} ${link.sourceY1.toFixed(2)}`,
    'Z',
  ].join(' ');
}

function buildHorizontalCenterPath(link: ComputedFlowLink): string {
  const sy = (link.sourceY0 + link.sourceY1) / 2;
  const ty = (link.targetY0 + link.targetY1) / 2;
  const dx = H_RIBBON_X1 - H_RIBBON_X0;
  const c1x = H_RIBBON_X0 + dx * 0.46;
  const c2x = H_RIBBON_X1 - dx * 0.46;
  return `M ${H_RIBBON_X0} ${sy.toFixed(2)} C ${c1x.toFixed(2)} ${sy.toFixed(2)}, ${c2x.toFixed(2)} ${ty.toFixed(2)}, ${H_RIBBON_X1} ${ty.toFixed(2)}`;
}

function buildVerticalRibbonPath(link: ComputedFlowLink): string {
  const dy = V_RIBBON_Y1 - V_RIBBON_Y0;
  const c1y = V_RIBBON_Y0 + dy * 0.46;
  const c2y = V_RIBBON_Y1 - dy * 0.46;
  return [
    `M ${link.sourceY0.toFixed(2)} ${V_RIBBON_Y0}`,
    `C ${link.sourceY0.toFixed(2)} ${c1y.toFixed(2)}, ${link.targetY0.toFixed(2)} ${c2y.toFixed(2)}, ${link.targetY0.toFixed(2)} ${V_RIBBON_Y1}`,
    `L ${link.targetY1.toFixed(2)} ${V_RIBBON_Y1}`,
    `C ${link.targetY1.toFixed(2)} ${c2y.toFixed(2)}, ${link.sourceY1.toFixed(2)} ${c1y.toFixed(2)}, ${link.sourceY1.toFixed(2)} ${V_RIBBON_Y0}`,
    'Z',
  ].join(' ');
}

function buildVerticalCenterPath(link: ComputedFlowLink): string {
  const sx = (link.sourceY0 + link.sourceY1) / 2;
  const tx = (link.targetY0 + link.targetY1) / 2;
  const dy = V_RIBBON_Y1 - V_RIBBON_Y0;
  const c1y = V_RIBBON_Y0 + dy * 0.46;
  const c2y = V_RIBBON_Y1 - dy * 0.46;
  return `M ${sx.toFixed(2)} ${V_RIBBON_Y0} C ${sx.toFixed(2)} ${c1y.toFixed(2)}, ${tx.toFixed(2)} ${c2y.toFixed(2)}, ${tx.toFixed(2)} ${V_RIBBON_Y1}`;
}


function fitSvgTextSize(text: string, baseSize: number, maxWidth: number): number {
  const estWidth = text.length * baseSize * 0.56;
  if (estWidth <= maxWidth) return baseSize;
  return Math.max(9.5, Math.floor(baseSize * (maxWidth / estWidth) * 10) / 10);
}

function deOverlapY(
  items: Array<{ id: string; desiredY: number }>,
  minGap = 28,
  minY = 48,
  maxY = H_HEIGHT - 36,
): Map<string, number> {
  const sorted = [...items].sort((a, b) => a.desiredY - b.desiredY);
  const placed: Array<{ id: string; y: number }> = [];

  for (let i = 0; i < sorted.length; i++) {
    let y = Math.max(minY, Math.min(maxY, sorted[i].desiredY));
    if (i > 0 && y - placed[i - 1].y < minGap) {
      y = placed[i - 1].y + minGap;
    }
    placed.push({ id: sorted[i].id, y });
  }

  for (let i = placed.length - 1; i >= 0; i--) {
    if (i === placed.length - 1 && placed[i].y > maxY) {
      placed[i].y = maxY;
    } else if (i < placed.length - 1 && placed[i + 1].y - placed[i].y < minGap) {
      placed[i].y = Math.max(minY, placed[i + 1].y - minGap);
    }
  }

  return new Map(placed.map((p) => [p.id, p.y]));
}


/** Places vertical-mode callout chips across staggered Y lanes when their X positions sit close */
function staggerVerticalCallouts(
  items: Array<{ id: string; desiredX: number; width: number }>,
  lanesY: number[],
): Map<string, { x: number; y: number }> {
  const sorted = [...items].sort((a, b) => a.desiredX - b.desiredX);
  const laneLastRight = lanesY.map(() => -999);
  const result = new Map<string, { x: number; y: number }>();

  for (const item of sorted) {
    const x = Math.max(item.width / 2 + 12, Math.min(V_WIDTH - item.width / 2 - 12, item.desiredX));
    const leftEdge = x - item.width / 2;
    let chosenLane = 0;
    for (let li = 0; li < lanesY.length; li++) {
      if (leftEdge > laneLastRight[li] + 10) {
        chosenLane = li;
        break;
      }
      if (laneLastRight[li] < laneLastRight[chosenLane]) {
        chosenLane = li;
      }
    }
    laneLastRight[chosenLane] = x + item.width / 2;
    result.set(item.id, { x, y: lanesY[chosenLane] });
  }
  return result;
}

export function MilieuFlowDiagram({
  standaloneSection = true,
  externalPinRequest = null,
  onFocusIn3D,
}: {
  standaloneSection?: boolean;
  externalPinRequest?: FlowPinRequest | null;
  onFocusIn3D?: (target: { side: '2026' | '2035'; id: string }) => void;
}) {
  const {
    content,
    updateSectionDraft,
    updateMilieu2035Field,
    updateMilieu2026Field,
    canInlineEdit,
  } = useSiteContent();
  const classicMilieus = content.milieus_2026.classicMilieus;
  const milieus2035 = content.milieus_2035.milieus;
  const transitionOverrides = content.distribution.flowTransitions;

  const svgRef = useRef<SVGSVGElement | null>(null);
  const [orientation, setOrientation] = useState<DiagramOrientation>('vertical');
  const [pinnedNode, setPinnedNode] = useState<SelectedNode>(null);
  const [flowAnimNonce, setFlowAnimNonce] = useState(0);
  const [hoveredNode, setHoveredNode] = useState<SelectedNode>(null);
  const [hoveredLinkId, setHoveredLinkId] = useState<string | null>(null);
  const [filterMode, setFilterMode] = useState<FilterMode>('all');

  // Mobile explorer state
  const [mobileDirection, setMobileDirection] = useState<'2026_to_2035' | '2035_from_2026'>(
    '2026_to_2035',
  );
  const [mobile2026Id, setMobile2026Id] = useState<ClassicMilieu2026Id>(
    'c2026_adaptiv_pragmatisch',
  );
  const [mobile2035Id, setMobile2035Id] = useState<MilieuId>('avantgarde');

  useEffect(() => {
    if (!externalPinRequest) return;
    if (externalPinRequest.side === '2026') {
      const id = externalPinRequest.id as ClassicMilieu2026Id;
      setPinnedNode({ side: '2026', id });
      setMobileDirection('2026_to_2035');
      setMobile2026Id(id);
    } else {
      const id = externalPinRequest.id as MilieuId;
      setPinnedNode({ side: '2035', id });
      setMobileDirection('2035_from_2026');
      setMobile2035Id(id);
    }
    setFlowAnimNonce((n) => n + 1);
  }, [externalPinRequest]);

  const layoutH = useMemo(
    () =>
      computeSankeyLayout(classicMilieus, milieus2035, {
        topY: 44,
        bottomY: 616,
        leftGap: 9,
        rightGap: 14,
        transitionOverrides,
      }),
    [classicMilieus, milieus2035, transitionOverrides],
  );

  const layoutV = useMemo(
    () =>
      computeSankeyLayout(classicMilieus, milieus2035, {
        topY: V_STACK_LEFT,
        bottomY: V_STACK_RIGHT,
        leftGap: 10,
        rightGap: 16,
        transitionOverrides,
      }),
    [classicMilieus, milieus2035, transitionOverrides],
  );

  const layout = orientation === 'vertical' ? layoutV : layoutH;

  const node2026Map = useMemo(
    () => new Map(layout.nodes2026.map((n) => [n.id, n])),
    [layout.nodes2026],
  );
  const node2035Map = useMemo(
    () => new Map(layout.nodes2035.map((n) => [n.id, n])),
    [layout.nodes2035],
  );

  // Pinned selection stays locked in place; hover previews only when nothing is pinned
  const activeNode: SelectedNode = pinnedNode ?? hoveredNode;
  const effectiveHoveredLinkId = pinnedNode ? null : hoveredLinkId;
  const hasSpecificHighlight = Boolean(effectiveHoveredLinkId || activeNode);

  const isLinkActive = (link: ComputedFlowLink): boolean => {
    if (effectiveHoveredLinkId) return link.id === effectiveHoveredLinkId;
    if (activeNode) {
      return activeNode.side === '2026'
        ? link.sourceId === activeNode.id
        : link.targetId === activeNode.id;
    }
    if (filterMode === 'splits') {
      return Boolean(node2026Map.get(link.sourceId)?.isSplit);
    }
    if (filterMode === 'merges') {
      return (node2035Map.get(link.targetId)?.incomingCount ?? 0) > 1;
    }
    return true;
  };

  // Horizontal SVG callouts
  const horizontalCallouts = useMemo(() => {
    if (orientation !== 'horizontal') return [];
    if (effectiveHoveredLinkId) {
      const link = layoutH.links.find((l) => l.id === effectiveHoveredLinkId);
      if (!link) return [];
      const src = node2026Map.get(link.sourceId);
      const tgt = node2035Map.get(link.targetId);
      const midY = ((link.sourceY0 + link.sourceY1) / 2 + (link.targetY0 + link.targetY1) / 2) / 2;
      return [
        {
          link,
          x: (H_RIBBON_X0 + H_RIBBON_X1) / 2,
          y: Math.max(48, Math.min(H_HEIGHT - 36, midY)),
          label: `${src?.shortName ?? ''} → ${tgt?.shortName ?? ''}: ${link.points} %`,
          accent: toPastelHex(link.targetColorHex),
        },
      ];
    }
    if (!activeNode) return [];

    const matching = layoutH.links.filter((l) =>
      activeNode.side === '2026'
        ? l.sourceId === activeNode.id
        : l.targetId === activeNode.id,
    );

    if (activeNode.side === '2026') {
      const yMap = deOverlapY(
        matching.map((l) => ({ id: l.id, desiredY: (l.targetY0 + l.targetY1) / 2 })),
      );
      return matching.map((link) => {
        const tgt = node2035Map.get(link.targetId);
        return {
          link,
          x: 706,
          y: yMap.get(link.id) ?? (link.targetY0 + link.targetY1) / 2,
          label: `${link.points} % → ${tgt?.shortName ?? ''}`,
          accent: toPastelHex(link.targetColorHex),
        };
      });
    }

    const yMap = deOverlapY(
      matching.map((l) => ({ id: l.id, desiredY: (l.sourceY0 + l.sourceY1) / 2 })),
    );
    return matching.map((link) => {
      const src = node2026Map.get(link.sourceId);
      return {
        link,
        x: 438,
        y: yMap.get(link.id) ?? (link.sourceY0 + link.sourceY1) / 2,
        label: `${src?.shortName ?? ''}: ${link.points} %`,
        accent: toPastelHex(link.sourceColorHex),
      };
    });
  }, [orientation, effectiveHoveredLinkId, activeNode, layoutH.links, node2026Map, node2035Map]);

  // Vertical SVG callouts (positioned cleanly inside the ribbon zone between top and bottom bars)
  const verticalCallouts = useMemo(() => {
    if (orientation !== 'vertical') return [];
    if (effectiveHoveredLinkId) {
      const link = layoutV.links.find((l) => l.id === effectiveHoveredLinkId);
      if (!link) return [];
      const src = node2026Map.get(link.sourceId);
      const tgt = node2035Map.get(link.targetId);
      const label = `${src?.shortName ?? ''} → ${tgt?.shortName ?? ''}: ${link.points} %`;
      const width = Math.max(160, label.length * 7.6 + 22);
      const midX = ((link.sourceY0 + link.sourceY1) / 2 + (link.targetY0 + link.targetY1) / 2) / 2;
      return [
        {
          link,
          x: Math.max(width / 2 + 12, Math.min(V_WIDTH - width / 2 - 12, midX)),
          y: (V_RIBBON_Y0 + V_RIBBON_Y1) / 2,
          width,
          label,
          accent: toPastelHex(link.targetColorHex),
        },
      ];
    }
    if (!activeNode) return [];

    const matching = layoutV.links.filter((l) =>
      activeNode.side === '2026'
        ? l.sourceId === activeNode.id
        : l.targetId === activeNode.id,
    );

    const prepared = matching.map((link) => {
      if (activeNode.side === '2026') {
        const tgt = node2035Map.get(link.targetId);
        const label = `${link.points} % → ${tgt?.shortName ?? ''}`;
        return {
          link,
          label,
          width: Math.max(145, label.length * 7.6 + 22),
          desiredX: (link.targetY0 + link.targetY1) / 2,
          accent: toPastelHex(link.targetColorHex),
        };
      }
      const src = node2026Map.get(link.sourceId);
      const label = `${src?.shortName ?? ''}: ${link.points} %`;
      return {
        link,
        label,
        width: Math.max(145, label.length * 7.6 + 22),
        desiredX: (link.sourceY0 + link.sourceY1) / 2,
        accent: toPastelHex(link.sourceColorHex),
      };
    });

    const lanes =
      activeNode.side === '2026' ? [276, 310, 242] : [76, 110, 144];
    const posMap = staggerVerticalCallouts(
      prepared.map((p) => ({ id: p.link.id, desiredX: p.desiredX, width: p.width })),
      lanes,
    );

    return prepared.map((p) => {
      const pos = posMap.get(p.link.id) ?? { x: p.desiredX, y: lanes[0] };
      return {
        ...p,
        x: pos.x,
        y: pos.y,
      };
    });
  }, [orientation, effectiveHoveredLinkId, activeNode, layoutV.links, node2026Map, node2035Map]);

  const inspectedDesktopNode: Exclude<SelectedNode, null> =
    activeNode ?? { side: '2026', id: 'c2026_adaptiv_pragmatisch' };

  const inspectedDesktopLinks = useMemo(() => {
    if (inspectedDesktopNode.side === '2026') {
      return layout.links.filter((l) => l.sourceId === inspectedDesktopNode.id);
    }
    return layout.links
      .filter((l) => l.targetId === inspectedDesktopNode.id)
      .sort((a, b) => b.points - a.points);
  }, [inspectedDesktopNode, layout.links]);

  const mobileLinks = useMemo(() => {
    if (mobileDirection === '2026_to_2035') {
      return layout.links.filter((l) => l.sourceId === mobile2026Id);
    }
    return layout.links
      .filter((l) => l.targetId === mobile2035Id)
      .sort((a, b) => b.points - a.points);
  }, [mobileDirection, mobile2026Id, mobile2035Id, layout.links]);

  const handleTogglePin = (node: Exclude<SelectedNode, null>) => {
    setPinnedNode((prev) => {
      if (prev && prev.side === node.side && prev.id === node.id) {
        return null;
      }
      setFlowAnimNonce((n) => n + 1);
      return node;
    });
  };

  const handleExportSvg = () => {
    const svgEl = svgRef.current;
    if (!svgEl) return;
    const cloned = svgEl.cloneNode(true) as SVGSVGElement;
    cloned.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    const vb = (cloned.getAttribute('viewBox') || `0 0 ${V_WIDTH} ${V_HEIGHT}`).split(/\s+/);
    const w = vb[2] || String(V_WIDTH);
    const h = vb[3] || String(V_HEIGHT);
    cloned.setAttribute('width', w);
    cloned.setAttribute('height', h);
    const bgRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    bgRect.setAttribute('x', '0');
    bgRect.setAttribute('y', '0');
    bgRect.setAttribute('width', w);
    bgRect.setAttribute('height', h);
    bgRect.setAttribute('fill', '#080a0f');
    cloned.insertBefore(bgRect, cloned.firstChild);

    const serialized = new XMLSerializer()
      .serializeToString(cloned)
      .replace(/var\(--font-sans\)/g, 'system-ui, -apple-system, sans-serif');
    const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sinus-aufspaltung-${orientation}.svg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const cardContent = (
    <div
      className="linear-fade-window overflow-hidden rounded-3xl p-5 sm:p-6 xl:p-9"
      data-testid="milieu-flow-diagram"
    >
      {/* Header & Filter Bar */}
      <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-5 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <p className="mb-1.5 text-sm font-medium tracking-wide text-[#9ea4b0]">
            01 · Aufspaltung &amp; Prozentwerte · 2026 → 2035
          </p>
          <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#f7f8f8]">
            <EditableText
              value={
                content.meta.flowHeadline ??
                'Aufspaltung & Verschmelzung: 10 (2026) → 6 (2035)'
              }
              multiline
              onCommit={(val) =>
                updateSectionDraft('meta', (p) => ({ ...p, flowHeadline: val }))
              }
            />
          </h3>
          <p className="mt-1 text-sm sm:text-[15px] text-[#9ea4b0]">
            <EditableText
              value={
                content.meta.flowDescription ??
                'Klicke eine 2026-Gruppe für die Aufspaltung an – oder eine 2035-Gruppe für Vergleichsbalken, Erklärung & Quellen.'
              }
              multiline
              onCommit={(val) =>
                updateSectionDraft('meta', (p) => ({
                  ...p,
                  flowDescription: val,
                }))
              }
            />
          </p>
        </div>

        <div className="hidden md:flex flex-wrap items-center gap-2 shrink-0">
          {/* Orientation Switcher */}
          <div
            role="group"
            aria-label="Diagramm-Ausrichtung"
            className="inline-flex items-center rounded-2xl border border-white/[0.09] bg-white/[0.03] p-1"
          >
            <button
              type="button"
              onClick={() => setOrientation('vertical')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                orientation === 'vertical'
                  ? 'bg-white/[0.12] text-[#f7f8f8]'
                  : 'text-[#9ea4b0] hover:text-[#f7f8f8]'
              }`}
            >
              <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Oben → Unten</span>
            </button>
            <button
              type="button"
              onClick={() => setOrientation('horizontal')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                orientation === 'horizontal'
                  ? 'bg-white/[0.12] text-[#f7f8f8]'
                  : 'text-[#9ea4b0] hover:text-[#f7f8f8]'
              }`}
            >
              <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Links → Rechts</span>
            </button>
          </div>

          {/* Stream Filter */}
          <div className="inline-flex items-center rounded-2xl border border-white/[0.09] bg-white/[0.03] p-1">
            <button
              type="button"
              onClick={() => {
                setFilterMode('all');
                setPinnedNode(null);
              }}
              className={`min-h-[38px] rounded-xl px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                filterMode === 'all' && !pinnedNode
                  ? 'bg-white/[0.12] text-[#f7f8f8]'
                  : 'text-[#9ea4b0] hover:text-[#f7f8f8]'
              }`}
            >
              Alle Wege
            </button>
            <button
              type="button"
              onClick={() => {
                setFilterMode('splits');
                setPinnedNode(null);
              }}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                filterMode === 'splits' && !pinnedNode
                  ? 'bg-white/[0.12] text-[#f7f8f8]'
                  : 'text-[#9ea4b0] hover:text-[#f7f8f8]'
              }`}
            >
              <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Teilt sich auf</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setFilterMode('merges');
                setPinnedNode(null);
              }}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                filterMode === 'merges' && !pinnedNode
                  ? 'bg-white/[0.12] text-[#f7f8f8]'
                  : 'text-[#9ea4b0] hover:text-[#f7f8f8]'
              }`}
            >
              <GitMerge className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Wächst zusammen</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportSvg}
            data-testid="export-flow-svg-btn"
            title="Diagramm als SVG herunterladen"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl border border-white/[0.12] bg-white/[0.04] px-3 py-1.5 text-sm font-medium text-[#e2e8f0] hover:bg-white/[0.09] whitespace-nowrap cursor-pointer transition-colors"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>SVG</span>
          </button>

          {pinnedNode && (
            <button
              type="button"
              onClick={() => setPinnedNode(null)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl border border-white/[0.12] bg-white/[0.04] px-3 py-1.5 text-sm font-medium text-[#e2e8f0] hover:bg-white/[0.09] whitespace-nowrap cursor-pointer transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Lösen</span>
            </button>
          )}
        </div>
      </div>

      {/* Desktop Interactive Sankey */}
      <div
        className="hidden md:block pt-5"
        onMouseLeave={() => {
          setHoveredNode(null);
          setHoveredLinkId(null);
        }}
      >
        {orientation === 'vertical' ? (
          <div>
            {/* Top Header Row */}
            <div className="mb-2.5 text-center text-sm font-semibold text-[#cbd5e1]">
              2026 · 10 bekannte Gruppen (100 %)
            </div>

            {/* Top 10 Milieu Buttons — compact single row side-by-side above the 10 bars */}
            <div lang="de" className="mb-2.5 grid grid-cols-5 lg:grid-cols-10 gap-1 xl:gap-1.5">
              {layoutV.nodes2026.map((node) => {
                const pastel = toPastelHex(node.colorHex);
                const isPinned =
                  pinnedNode?.side === '2026' && pinnedNode.id === node.id;
                const isSelfSelected =
                  activeNode?.side === '2026' && activeNode.id === node.id;
                const isConnectedToBottom =
                  activeNode?.side === '2035' &&
                  layoutV.links.some(
                    (l) => l.targetId === activeNode.id && l.sourceId === node.id,
                  );
                const isLinkConnected =
                  effectiveHoveredLinkId !== null &&
                  effectiveHoveredLinkId.startsWith(`${node.id}->`);

                const highlighted =
                  isSelfSelected ||
                  isConnectedToBottom ||
                  isLinkConnected ||
                  (!hasSpecificHighlight &&
                    (filterMode === 'all' ||
                      (filterMode === 'splits' && node.isSplit) ||
                      filterMode === 'merges'));

                const isEmphasized = isSelfSelected || isConnectedToBottom || isLinkConnected;

                return (
                  <button
                    key={`vbtn26-${node.id}`}
                    type="button"
                    onMouseEnter={() => {
                      if (!pinnedNode) {
                        setHoveredLinkId(null);
                        setHoveredNode({ side: '2026', id: node.id });
                      }
                    }}
                    onMouseLeave={() => setHoveredNode(null)}
                    onClick={() => handleTogglePin({ side: '2026', id: node.id })}
                    aria-pressed={isPinned}
                    aria-label={`2026: ${node.name} (${node.share2026} Prozent)`}
                    title={`${node.name} (${node.share2026} %) – Klicken zum Fixieren`}
                    style={{
                      borderColor: isPinned
                        ? hexToRgba(pastel, 0.9)
                        : isEmphasized
                          ? hexToRgba(pastel, 0.72)
                          : 'rgba(255, 255, 255, 0.12)',
                      backgroundColor: '#101521',
                      backgroundImage: isEmphasized
                        ? `linear-gradient(${hexToRgba(pastel, isPinned ? 0.22 : 0.15)}, ${hexToRgba(pastel, isPinned ? 0.22 : 0.15)})`
                        : undefined,
                    }}
                    className={`group flex min-h-[54px] flex-col justify-between rounded-xl border px-1.5 xl:px-2 py-1.5 text-left transition-colors duration-150 hover:border-white/30 hover:bg-[#171d2c] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                      isPinned ? 'ring-1 ring-white/35' : ''
                    }`}
                  >
                    <div
                      className={`flex h-full flex-col justify-between transition-opacity duration-150 group-hover:opacity-100 ${
                        highlighted ? 'opacity-100' : 'opacity-45'
                      }`}
                    >
                      <span className="text-xs font-semibold leading-[1.2] tracking-[-0.015em] text-[#f7f8f8] hyphens-auto">
                        {node.shortName}
                      </span>
                      <div className="mt-1 flex items-center gap-1 text-xs leading-none text-[#9ea4b0] tabular-nums whitespace-nowrap">
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: pastel }}
                          aria-hidden="true"
                        />
                        <span className="font-bold" style={{ color: pastel }}>
                          {node.share2026} %
                        </span>
                        <span className="text-[#9ea4b0]">
                          {node.isSplit ? `· ${node.outgoingCount}` : '· 1'}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Vertical Sankey Bars & Ribbons */}
            <svg
              ref={svgRef}
              viewBox={`0 0 ${V_WIDTH} ${V_HEIGHT}`}
              className="h-auto w-full select-none overflow-visible"
              role="img"
              aria-label="Diagramm von oben nach unten: oben 10 Gruppen 2026, unten 6 Gruppen 2035"
            >
              <defs>
                {layoutV.links.map((link) => {
                  const gradId = `vgrad-${link.sourceId}-${link.targetId}`;
                  return (
                    <linearGradient
                      key={gradId}
                      id={gradId}
                      x1="0"
                      y1={V_RIBBON_Y0}
                      x2="0"
                      y2={V_RIBBON_Y1}
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor={toPastelHex(link.sourceColorHex)} />
                      <stop offset="100%" stopColor={toPastelHex(link.targetColorHex)} />
                    </linearGradient>
                  );
                })}
              </defs>

              {/* Base Interactive Ribbons (never unmounted so hover never gets stuck) */}
              {layoutV.links.map((link) => {
                const active = isLinkActive(link);
                const gradId = `vgrad-${link.sourceId}-${link.targetId}`;
                const opacity =
                  hasSpecificHighlight || filterMode !== 'all'
                    ? active
                      ? pinnedNode
                        ? 0.22
                        : hasSpecificHighlight
                          ? 0.82
                          : 0.58
                      : 0.06
                    : 0.36;
                return (
                  <path
                    key={link.id}
                    d={buildVerticalRibbonPath(link)}
                    fill={`url(#${gradId})`}
                    fillOpacity={opacity}
                    onMouseEnter={() => {
                      if (!pinnedNode) setHoveredLinkId(link.id);
                    }}
                    onMouseLeave={() => setHoveredLinkId(null)}
                    onClick={() => handleTogglePin({ side: '2026', id: link.sourceId })}
                    className="cursor-pointer transition-opacity duration-150"
                  />
                );
              })}

              {/* Pouring Distribution Animation Overlay on Click */}
              {pinnedNode && (
                <g
                  key={`vpour-${flowAnimNonce}`}
                  className="flow-reveal-v"
                  pointerEvents="none"
                  data-testid="flow-pour-overlay"
                >
                  {layoutV.links.map((link) => {
                    if (!isLinkActive(link)) return null;
                    const gradId = `vgrad-${link.sourceId}-${link.targetId}`;
                    return (
                      <path
                        key={`vpour-path-${link.id}`}
                        d={buildVerticalRibbonPath(link)}
                        fill={`url(#${gradId})`}
                        fillOpacity={0.86}
                      />
                    );
                  })}
                </g>
              )}

              {/* Non-interactive Active Center Streams & Flowing Particles */}
              {hasSpecificHighlight &&
                layoutV.links.map((link) => {
                  if (!isLinkActive(link)) return null;
                  const centerPath = buildVerticalCenterPath(link);
                  const particleCount = link.points >= 8 ? 4 : link.points >= 4 ? 3 : 2;
                  const dur = Math.max(1.35, 2.35 - link.points * 0.06);
                  const accent = toPastelHex(link.targetColorHex);
                  return (
                    <g key={`vstream-${link.id}`} pointerEvents="none">
                      <path
                        d={centerPath}
                        fill="none"
                        stroke="#ffffff"
                        strokeOpacity={0.55}
                        strokeWidth={Math.min(2.5, 1.15 + link.points * 0.13)}
                        strokeLinecap="round"
                        className="flow-dash-stream"
                      />
                      {Array.from({ length: particleCount }).map((_, pIdx) => {
                        const beginOffset = -((pIdx * dur) / particleCount);
                        return (
                          <circle
                            key={`vpt-${link.id}-${pIdx}`}
                            r={Math.min(4.2, 2.3 + link.points * 0.14)}
                            fill="#ffffff"
                            fillOpacity={0.94}
                            stroke={accent}
                            strokeWidth={1.6}
                          >
                            <animateMotion
                              dur={`${dur.toFixed(2)}s`}
                              begin={`${beginOffset.toFixed(2)}s`}
                              repeatCount="indefinite"
                              path={centerPath}
                            />
                          </circle>
                        );
                      })}
                    </g>
                  );
                })}

              {/* Top Color Segments (10 classic 2026 milieus) */}
              {layoutV.nodes2026.map((node) => {
                const pastel = toPastelHex(node.colorHex);
                const isSelfSelected =
                  activeNode?.side === '2026' && activeNode.id === node.id;
                const isConnectedToBottom =
                  activeNode?.side === '2035' &&
                  layoutV.links.some(
                    (l) => l.targetId === activeNode.id && l.sourceId === node.id,
                  );
                const isLinkConnected =
                  effectiveHoveredLinkId !== null &&
                  effectiveHoveredLinkId.startsWith(`${node.id}->`);

                const highlighted =
                  isSelfSelected ||
                  isConnectedToBottom ||
                  isLinkConnected ||
                  (!hasSpecificHighlight &&
                    (filterMode === 'all' ||
                      (filterMode === 'splits' && node.isSplit) ||
                      filterMode === 'merges'));

                return (
                  <g
                    key={`v26bar-${node.id}`}
                    style={{ opacity: highlighted ? 1 : 0.3 }}
                    className="cursor-pointer transition-opacity duration-150"
                    onMouseEnter={() => {
                      if (!pinnedNode) {
                        setHoveredLinkId(null);
                        setHoveredNode({ side: '2026', id: node.id });
                      }
                    }}
                    onMouseLeave={() => setHoveredNode(null)}
                    onClick={() => handleTogglePin({ side: '2026', id: node.id })}
                  >
                    <rect
                      x={node.y0 - 3}
                      y={V_TOP_BAR_Y - 4}
                      width={node.height + 6}
                      height={V_BAR_THICKNESS + 10}
                      fill="transparent"
                    />
                    {isSelfSelected && (
                      <rect
                        x={node.y0 - 2}
                        y={V_TOP_BAR_Y - 3}
                        width={node.height + 4}
                        height={V_BAR_THICKNESS + 6}
                        rx={6}
                        fill="none"
                        stroke="#ffffff"
                        strokeOpacity={0.85}
                        strokeWidth={1.5}
                      />
                    )}
                    <rect
                      x={node.y0}
                      y={V_TOP_BAR_Y}
                      width={node.height}
                      height={V_BAR_THICKNESS}
                      rx={4}
                      fill={pastel}
                    />
                  </g>
                );
              })}

              {/* Bottom Color Segments (6 condensed 2035 blocks) */}
              {layoutV.nodes2035.map((node) => {
                const pastel = toPastelHex(node.colorHex);
                const isSelfSelected =
                  activeNode?.side === '2035' && activeNode.id === node.id;
                const isConnectedToTop =
                  activeNode?.side === '2026' &&
                  layoutV.links.some(
                    (l) => l.sourceId === activeNode.id && l.targetId === node.id,
                  );
                const isLinkConnected =
                  effectiveHoveredLinkId !== null &&
                  effectiveHoveredLinkId.endsWith(`->${node.id}`);

                const highlighted =
                  isSelfSelected ||
                  isConnectedToTop ||
                  isLinkConnected ||
                  (!hasSpecificHighlight &&
                    (filterMode === 'all' ||
                      filterMode === 'splits' ||
                      (filterMode === 'merges' && node.incomingCount > 1)));

                return (
                  <g
                    key={`v35bar-${node.id}`}
                    style={{ opacity: highlighted ? 1 : 0.3 }}
                    className="cursor-pointer transition-opacity duration-150"
                    onMouseEnter={() => {
                      if (!pinnedNode) {
                        setHoveredLinkId(null);
                        setHoveredNode({ side: '2035', id: node.id });
                      }
                    }}
                    onMouseLeave={() => setHoveredNode(null)}
                    onClick={() => handleTogglePin({ side: '2035', id: node.id })}
                  >
                    <rect
                      x={node.y0 - 3}
                      y={V_BOT_BAR_Y - 6}
                      width={node.height + 6}
                      height={V_BAR_THICKNESS + 10}
                      fill="transparent"
                    />
                    {isSelfSelected && (
                      <rect
                        x={node.y0 - 2}
                        y={V_BOT_BAR_Y - 3}
                        width={node.height + 4}
                        height={V_BAR_THICKNESS + 6}
                        rx={6}
                        fill="none"
                        stroke="#ffffff"
                        strokeOpacity={0.85}
                        strokeWidth={1.5}
                      />
                    )}
                    <rect
                      x={node.y0}
                      y={V_BOT_BAR_Y}
                      width={node.height}
                      height={V_BAR_THICKNESS}
                      rx={4}
                      fill={pastel}
                    />
                  </g>
                );
              })}

              {/* Vertical Callout Pills on Active Ribbons */}
              {verticalCallouts.map(({ link, x, y, width, label, accent }) => (
                <g key={`vcall-${link.id}`} pointerEvents="none">
                  <rect
                    x={x - width / 2}
                    y={y - 12}
                    width={width}
                    height={24}
                    rx={7}
                    fill="#0b0e14"
                    fillOpacity={0.94}
                    stroke={hexToRgba(accent, 0.55)}
                    strokeWidth={1}
                  />
                  <text
                    x={x}
                    y={y + 4.5}
                    textAnchor="middle"
                    fill="#f7f8f8"
                    fontSize="12"
                    fontWeight="600"
                    fontFamily="var(--font-sans)"
                  >
                    {label}
                  </text>
                </g>
              ))}
            </svg>

            {/* Bottom 6 Milieu Buttons — compact single row side-by-side beneath the 6 bars */}
            <div lang="de" className="mt-2.5 grid grid-cols-3 md:grid-cols-6 gap-1.5">
              {layoutV.nodes2035.map((node) => {
                const pastel = toPastelHex(node.colorHex);
                const isPinned =
                  pinnedNode?.side === '2035' && pinnedNode.id === node.id;
                const isSelfSelected =
                  activeNode?.side === '2035' && activeNode.id === node.id;
                const isConnectedToTop =
                  activeNode?.side === '2026' &&
                  layoutV.links.some(
                    (l) => l.sourceId === activeNode.id && l.targetId === node.id,
                  );
                const isLinkConnected =
                  effectiveHoveredLinkId !== null &&
                  effectiveHoveredLinkId.endsWith(`->${node.id}`);

                const highlighted =
                  isSelfSelected ||
                  isConnectedToTop ||
                  isLinkConnected ||
                  (!hasSpecificHighlight &&
                    (filterMode === 'all' ||
                      filterMode === 'splits' ||
                      (filterMode === 'merges' && node.incomingCount > 1)));

                const isEmphasized = isSelfSelected || isConnectedToTop || isLinkConnected;

                return (
                  <button
                    key={`vbtn35-${node.id}`}
                    type="button"
                    onMouseEnter={() => {
                      if (!pinnedNode) {
                        setHoveredLinkId(null);
                        setHoveredNode({ side: '2035', id: node.id });
                      }
                    }}
                    onMouseLeave={() => setHoveredNode(null)}
                    onClick={() => handleTogglePin({ side: '2035', id: node.id })}
                    aria-pressed={isPinned}
                    aria-label={`2035: ${node.name} (${node.share2035} Prozent)`}
                    title={`${node.name} (${node.share2035} %) – Klicken zum Fixieren`}
                    style={{
                      borderColor: isPinned
                        ? hexToRgba(pastel, 0.9)
                        : isEmphasized
                          ? hexToRgba(pastel, 0.72)
                          : 'rgba(255, 255, 255, 0.12)',
                      backgroundColor: '#101521',
                      backgroundImage: isEmphasized
                        ? `linear-gradient(${hexToRgba(pastel, isPinned ? 0.22 : 0.15)}, ${hexToRgba(pastel, isPinned ? 0.22 : 0.15)})`
                        : undefined,
                    }}
                    className={`group flex min-h-[54px] flex-col justify-between rounded-xl border px-2.5 py-1.5 text-left transition-colors duration-150 hover:border-white/30 hover:bg-[#171d2c] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                      isPinned ? 'ring-1 ring-white/35' : ''
                    }`}
                  >
                    <div
                      className={`flex h-full flex-col justify-between transition-opacity duration-150 group-hover:opacity-100 ${
                        highlighted ? 'opacity-100' : 'opacity-45'
                      }`}
                    >
                      <span className="text-xs font-semibold leading-[1.2] tracking-[-0.015em] text-[#f7f8f8] hyphens-auto">
                        {node.shortName}
                      </span>
                      <div className="mt-1 flex items-center gap-1.5 text-xs leading-none text-[#9ea4b0] tabular-nums whitespace-nowrap">
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: pastel }}
                          aria-hidden="true"
                        />
                        <span className="font-bold" style={{ color: pastel }}>
                          {node.share2035} %
                        </span>
                        <span>· aus {node.incomingCount} Gr.</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Bottom Summary Caption */}
            <div className="mt-2.5 text-center text-sm font-semibold text-[#cbd5e1]">
              2035 · 6 Gruppen (100 %)
            </div>
          </div>
        ) : (
          <svg
            ref={svgRef}
            viewBox={`0 0 ${H_WIDTH} ${H_HEIGHT}`}
            className="h-auto w-full select-none overflow-visible"
            role="img"
            aria-label="Horizontales Aufspaltungs- und Verschmelzungsdiagramm der SINUS-Milieus von 2026 nach 2035"
          >
            <defs>
              {layoutH.links.map((link) => {
                const gradId = `hgrad-${link.sourceId}-${link.targetId}`;
                return (
                  <linearGradient
                    key={gradId}
                    id={gradId}
                    x1={H_RIBBON_X0}
                    y1="0"
                    x2={H_RIBBON_X1}
                    y2="0"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor={toPastelHex(link.sourceColorHex)} />
                    <stop offset="100%" stopColor={toPastelHex(link.targetColorHex)} />
                  </linearGradient>
                );
              })}
            </defs>

            <text
              x={H_LEFT_BAR_X + H_BAR_WIDTH}
              y={20}
              textAnchor="end"
              fill="#cbd5e1"
              fontSize="13.5"
              fontWeight="600"
              fontFamily="var(--font-sans)"
            >
              2026 · 10 bekannte Gruppen (100 %)
            </text>
            <text
              x={H_RIGHT_BAR_X}
              y={20}
              textAnchor="start"
              fill="#cbd5e1"
              fontSize="13.5"
              fontWeight="600"
              fontFamily="var(--font-sans)"
            >
              2035 · 6 Gruppen (100 %)
            </text>

            {/* Base Interactive Horizontal Ribbons (continuously mounted so hover never sticks) */}
            {layoutH.links.map((link) => {
              const active = isLinkActive(link);
              const gradId = `hgrad-${link.sourceId}-${link.targetId}`;
              const opacity =
                hasSpecificHighlight || filterMode !== 'all'
                  ? active
                    ? pinnedNode
                      ? 0.22
                      : hasSpecificHighlight
                        ? 0.8
                        : 0.56
                    : 0.06
                  : 0.35;
              return (
                <path
                  key={link.id}
                  d={buildHorizontalRibbonPath(link)}
                  fill={`url(#${gradId})`}
                  fillOpacity={opacity}
                  onMouseEnter={() => {
                    if (!pinnedNode) setHoveredLinkId(link.id);
                  }}
                  onMouseLeave={() => setHoveredLinkId(null)}
                  onClick={() => handleTogglePin({ side: '2026', id: link.sourceId })}
                  className="cursor-pointer transition-opacity duration-150"
                />
              );
            })}

            {/* Pouring Distribution Animation Overlay on Click */}
            {pinnedNode && (
              <g
                key={`hpour-${flowAnimNonce}`}
                className="flow-reveal-h"
                pointerEvents="none"
                data-testid="flow-pour-overlay"
              >
                {layoutH.links.map((link) => {
                  if (!isLinkActive(link)) return null;
                  const gradId = `hgrad-${link.sourceId}-${link.targetId}`;
                  return (
                    <path
                      key={`hpour-path-${link.id}`}
                      d={buildHorizontalRibbonPath(link)}
                      fill={`url(#${gradId})`}
                      fillOpacity={0.84}
                    />
                  );
                })}
              </g>
            )}

            {hasSpecificHighlight &&
              layoutH.links.map((link) => {
                if (!isLinkActive(link)) return null;
                const centerPath = buildHorizontalCenterPath(link);
                const particleCount = link.points >= 8 ? 4 : link.points >= 4 ? 3 : 2;
                const dur = Math.max(1.35, 2.35 - link.points * 0.06);
                const accent = toPastelHex(link.targetColorHex);
                return (
                  <g key={`hstream-${link.id}`} pointerEvents="none">
                    <path
                      d={centerPath}
                      fill="none"
                      stroke="#ffffff"
                      strokeOpacity={0.55}
                      strokeWidth={Math.min(2.5, 1.15 + link.points * 0.13)}
                      strokeLinecap="round"
                      className="flow-dash-stream"
                    />
                    {Array.from({ length: particleCount }).map((_, pIdx) => {
                      const beginOffset = -((pIdx * dur) / particleCount);
                      return (
                        <circle
                          key={`hpt-${link.id}-${pIdx}`}
                          r={Math.min(4.2, 2.3 + link.points * 0.14)}
                          fill="#ffffff"
                          fillOpacity={0.94}
                          stroke={accent}
                          strokeWidth={1.6}
                        >
                          <animateMotion
                            dur={`${dur.toFixed(2)}s`}
                            begin={`${beginOffset.toFixed(2)}s`}
                            repeatCount="indefinite"
                            path={centerPath}
                          />
                        </circle>
                      );
                    })}
                  </g>
                );
              })}

            {layoutH.nodes2026.map((node) => {
              const pastel = toPastelHex(node.colorHex);
              const midY = (node.y0 + node.y1) / 2;
              const isSelfSelected =
                activeNode?.side === '2026' && activeNode.id === node.id;
              const isConnectedToRight =
                activeNode?.side === '2035' &&
                layoutH.links.some(
                  (l) => l.targetId === activeNode.id && l.sourceId === node.id,
                );
              const isLinkConnected =
                effectiveHoveredLinkId !== null &&
                effectiveHoveredLinkId.startsWith(`${node.id}->`);

              const highlighted =
                isSelfSelected ||
                isConnectedToRight ||
                isLinkConnected ||
                (!hasSpecificHighlight &&
                  (filterMode === 'all' ||
                    (filterMode === 'splits' && node.isSplit) ||
                    filterMode === 'merges'));
              const isEmphasized = isSelfSelected || isConnectedToRight || isLinkConnected;

              return (
                <g
                  key={`h26-${node.id}`}
                  style={{ opacity: highlighted ? 1 : 0.35 }}
                  className="cursor-pointer transition-opacity duration-150"
                  onMouseEnter={() => {
                    if (!pinnedNode) {
                      setHoveredLinkId(null);
                      setHoveredNode({ side: '2026', id: node.id });
                    }
                  }}
                  onMouseLeave={() => setHoveredNode(null)}
                  onClick={() => handleTogglePin({ side: '2026', id: node.id })}
                  role="button"
                  tabIndex={0}
                  aria-label={`2026: ${node.name} (${node.share2026} Prozent)`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleTogglePin({ side: '2026', id: node.id });
                    }
                  }}
                >
                  {/* Seamless hit bridge across button + bar */}
                  <rect
                    x={8}
                    y={Math.min(node.y0, midY - 21) - 2}
                    width={H_LEFT_BAR_X + H_BAR_WIDTH}
                    height={Math.max(node.height, 44) + 4}
                    fill="transparent"
                  />
                  {/* Button pill behind left label */}
                  <rect
                    x={8}
                    y={midY - 21}
                    width={H_LEFT_BAR_X - 18}
                    height={42}
                    rx={9}
                    fill={isEmphasized ? hexToRgba(pastel, 0.16) : '#111622'}
                    stroke={isEmphasized ? hexToRgba(pastel, 0.72) : 'rgba(255,255,255,0.11)'}
                    strokeWidth={1}
                  />
                  {isSelfSelected && (
                    <rect
                      x={H_LEFT_BAR_X - 3}
                      y={node.y0 - 2}
                      width={H_BAR_WIDTH + 6}
                      height={node.height + 4}
                      rx={6}
                      fill="none"
                      stroke="#ffffff"
                      strokeOpacity={0.75}
                      strokeWidth={1.5}
                    />
                  )}
                  <rect
                    x={H_LEFT_BAR_X}
                    y={node.y0}
                    width={H_BAR_WIDTH}
                    height={node.height}
                    rx={4}
                    fill={pastel}
                  />
                  <text
                    x={H_LEFT_BAR_X - 20}
                    y={midY - (node.isSplit ? 2 : -4)}
                    textAnchor="end"
                    fill={isSelfSelected ? '#ffffff' : '#e2e8f0'}
                    fontSize={fitSvgTextSize(`${node.shortName} ${node.share2026} %`, 13, 216)}
                    fontWeight={isSelfSelected ? '700' : '600'}
                    fontFamily="var(--font-sans)"
                  >
                    {node.shortName}{' '}
                    <tspan fill={pastel} fontWeight="700">
                      {node.share2026} %
                    </tspan>
                  </text>
                  {node.isSplit && (
                    <text
                      x={H_LEFT_BAR_X - 20}
                      y={midY + 13}
                      textAnchor="end"
                      fill="#9ea4b0"
                      fontSize="12"
                      fontFamily="var(--font-sans)"
                    >
                      teilt sich in {node.outgoingCount} Wege
                    </text>
                  )}
                </g>
              );
            })}

            {layoutH.nodes2035.map((node) => {
              const pastel = toPastelHex(node.colorHex);
              const midY = (node.y0 + node.y1) / 2;
              const isSelfSelected =
                activeNode?.side === '2035' && activeNode.id === node.id;
              const isConnectedToLeft =
                activeNode?.side === '2026' &&
                layoutH.links.some(
                  (l) => l.sourceId === activeNode.id && l.targetId === node.id,
                );
              const isLinkConnected =
                effectiveHoveredLinkId !== null &&
                effectiveHoveredLinkId.endsWith(`->${node.id}`);

              const highlighted =
                isSelfSelected ||
                isConnectedToLeft ||
                isLinkConnected ||
                (!hasSpecificHighlight &&
                  (filterMode === 'all' ||
                    filterMode === 'splits' ||
                    (filterMode === 'merges' && node.incomingCount > 1)));
              const isEmphasized = isSelfSelected || isConnectedToLeft || isLinkConnected;

              return (
                <g
                  key={`h35-${node.id}`}
                  style={{ opacity: highlighted ? 1 : 0.35 }}
                  className="cursor-pointer transition-opacity duration-150"
                  onMouseEnter={() => {
                    if (!pinnedNode) {
                      setHoveredLinkId(null);
                      setHoveredNode({ side: '2035', id: node.id });
                    }
                  }}
                  onMouseLeave={() => setHoveredNode(null)}
                  onClick={() => handleTogglePin({ side: '2035', id: node.id })}
                  role="button"
                  tabIndex={0}
                  aria-label={`2035: ${node.name} (${node.share2035} Prozent)`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleTogglePin({ side: '2035', id: node.id });
                    }
                  }}
                >
                  {/* Seamless hit bridge across bar + button */}
                  <rect
                    x={H_RIGHT_BAR_X - 6}
                    y={Math.min(node.y0, midY - 23) - 2}
                    width={H_WIDTH - H_RIGHT_BAR_X + 6}
                    height={Math.max(node.height, 48) + 4}
                    fill="transparent"
                  />
                  {/* Button pill behind right label */}
                  <rect
                    x={H_RIGHT_BAR_X + H_BAR_WIDTH + 10}
                    y={midY - 23}
                    width={H_WIDTH - (H_RIGHT_BAR_X + H_BAR_WIDTH + 18)}
                    height={48}
                    rx={10}
                    fill={isEmphasized ? hexToRgba(pastel, 0.16) : '#111622'}
                    stroke={isEmphasized ? hexToRgba(pastel, 0.72) : 'rgba(255,255,255,0.11)'}
                    strokeWidth={1}
                  />
                  {isSelfSelected && (
                    <rect
                      x={H_RIGHT_BAR_X - 3}
                      y={node.y0 - 2}
                      width={H_BAR_WIDTH + 6}
                      height={node.height + 4}
                      rx={6}
                      fill="none"
                      stroke="#ffffff"
                      strokeOpacity={0.75}
                      strokeWidth={1.5}
                    />
                  )}
                  <rect
                    x={H_RIGHT_BAR_X}
                    y={node.y0}
                    width={H_BAR_WIDTH}
                    height={node.height}
                    rx={4}
                    fill={pastel}
                  />
                  <text
                    x={H_RIGHT_BAR_X + H_BAR_WIDTH + 22}
                    y={midY - 3}
                    textAnchor="start"
                    fill={isSelfSelected ? '#ffffff' : '#f7f8f8'}
                    fontSize={fitSvgTextSize(`${node.shortName} ${node.share2035} %`, 14, 232)}
                    fontWeight="600"
                    fontFamily="var(--font-sans)"
                  >
                    {node.shortName}{' '}
                    <tspan fill={pastel} fontWeight="700">
                      {node.share2035} %
                    </tspan>
                  </text>
                  <text
                    x={H_RIGHT_BAR_X + H_BAR_WIDTH + 22}
                    y={midY + 15}
                    textAnchor="start"
                    fill="#9ea4b0"
                    fontSize="12"
                    fontFamily="var(--font-sans)"
                  >
                    {node.incomingCount > 1
                      ? `aus ${node.incomingCount} Gruppen`
                      : 'direkte Fortführung'}
                  </text>
                </g>
              );
            })}

            {horizontalCallouts.map(({ link, x, y, label, accent }) => {
              const boxWidth = Math.max(138, label.length * 7.6 + 22);
              return (
                <g key={`hcall-${link.id}`} pointerEvents="none">
                  <rect
                    x={x - boxWidth / 2}
                    y={y - 12}
                    width={boxWidth}
                    height={24}
                    rx={7}
                    fill="#0b0e14"
                    fillOpacity={0.94}
                    stroke={hexToRgba(accent, 0.55)}
                    strokeWidth={1}
                  />
                  <text
                    x={x}
                    y={y + 4.5}
                    textAnchor="middle"
                    fill="#f7f8f8"
                    fontSize="12"
                    fontWeight="600"
                    fontFamily="var(--font-sans)"
                  >
                    {label}
                  </text>
                </g>
              );
            })}
          </svg>
        )}

        {/* Live Inspector Bar */}
        <div className="mt-5 border-t border-white/[0.08] pt-5">
          <DesktopInspector
            inspectedNode={inspectedDesktopNode}
            links={inspectedDesktopLinks}
            node2026Map={node2026Map}
            node2035Map={node2035Map}
            isPreview={!activeNode}
            isPinned={Boolean(pinnedNode)}
            animNonce={flowAnimNonce}
            canInlineEdit={canInlineEdit}
            onSelectNode={(n) => {
              setPinnedNode(n);
              setFlowAnimNonce((prev) => prev + 1);
            }}
            onUnpin={() => setPinnedNode(null)}
            onFocusIn3D={onFocusIn3D}
            onUpdateNode2026Name={(id, name) => updateMilieu2026Field(id, { name })}
            onUpdateNode2035Name={(id, name) => updateMilieu2035Field(id, { name })}
            onUpdateNode2026Share={(id, share2026) =>
              updateMilieu2026Field(id, { share2026 })
            }
            onUpdateNode2035Share={(id, share2035) =>
              updateMilieu2035Field(id, { share2035 })
            }
            onUpdateSplitSummary={(id, splitSummary) =>
              updateMilieu2026Field(id, { splitSummary })
            }
            onUpdateMergeSummary={(id, mergeSummary) =>
              updateMilieu2035Field(id, { mergeSummary })
            }
            onUpdateTransitionReason={(linkId, side, text, fallbackPair) =>
              updateSectionDraft('distribution', (p) => {
                const prevMap = p.flowTransitions ?? {};
                const cur = prevMap[linkId] ?? fallbackPair;
                return {
                  ...p,
                  flowTransitions: {
                    ...prevMap,
                    [linkId]:
                      side === '2026'
                        ? { ...cur, splitReason: text }
                        : { ...cur, mergeReason: text },
                  },
                };
              })
            }
          />
        </div>
      </div>

      {/* Mobile Touch-Friendly Bidirectional Explorer (< md) */}
      <div className="md:hidden pt-5 space-y-5">
        <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-white/[0.09] bg-white/[0.03] p-1">
          <button
            type="button"
            onClick={() => setMobileDirection('2026_to_2035')}
            className={`min-h-[44px] rounded-xl px-3 py-2 text-sm font-semibold transition-colors cursor-pointer ${
              mobileDirection === '2026_to_2035'
                ? 'bg-white/[0.13] text-[#f7f8f8]'
                : 'text-[#9ea4b0] hover:text-[#f7f8f8]'
            }`}
          >
            2026 → 2035 (Wohin?)
          </button>
          <button
            type="button"
            onClick={() => setMobileDirection('2035_from_2026')}
            className={`min-h-[44px] rounded-xl px-3 py-2 text-sm font-semibold transition-colors cursor-pointer ${
              mobileDirection === '2035_from_2026'
                ? 'bg-white/[0.13] text-[#f7f8f8]'
                : 'text-[#9ea4b0] hover:text-[#f7f8f8]'
            }`}
          >
            2035 ← 2026 (Woraus?)
          </button>
        </div>

        {mobileDirection === '2026_to_2035' ? (
          <div className="grid grid-cols-2 gap-2">
            {layout.nodes2026.map((n) => {
              const pastel = toPastelHex(n.colorHex);
              const selected = n.id === mobile2026Id;
              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setMobile2026Id(n.id)}
                  style={
                    selected
                      ? {
                          borderColor: hexToRgba(pastel, 0.65),
                          backgroundColor: hexToRgba(pastel, 0.14),
                        }
                      : undefined
                  }
                  className={`flex min-h-[48px] flex-col justify-between rounded-2xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                    selected
                      ? ''
                      : 'border-white/[0.08] bg-white/[0.025] hover:bg-white/[0.05]'
                  }`}
                >
                  <span className="text-sm font-semibold leading-tight text-[#f7f8f8]">
                    {n.shortName}
                  </span>
                  <span className="mt-1 tabular-nums text-xs font-medium" style={{ color: pastel }}>
                    {n.share2026} % · {n.isSplit ? `${n.outgoingCount} Ziele` : '1 Ziel'}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {layout.nodes2035.map((n) => {
              const pastel = toPastelHex(n.colorHex);
              const selected = n.id === mobile2035Id;
              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setMobile2035Id(n.id)}
                  style={
                    selected
                      ? {
                          borderColor: hexToRgba(pastel, 0.65),
                          backgroundColor: hexToRgba(pastel, 0.14),
                        }
                      : undefined
                  }
                  className={`flex min-h-[48px] flex-col justify-between rounded-2xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                    selected
                      ? ''
                      : 'border-white/[0.08] bg-white/[0.025] hover:bg-white/[0.05]'
                  }`}
                >
                  <span className="text-sm font-semibold leading-tight text-[#f7f8f8]">
                    {n.shortName}
                  </span>
                  <span className="mt-1 tabular-nums text-xs font-medium" style={{ color: pastel }}>
                    {n.share2035} % · {n.incomingCount} Quellen
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {(() => {
          const active2026 = node2026Map.get(mobile2026Id);
          const active2035 = node2035Map.get(mobile2035Id);
          const activeColor = toPastelHex(
            mobileDirection === '2026_to_2035'
              ? active2026?.colorHex ?? '#F8D07A'
              : active2035?.colorHex ?? '#7BE0B8',
          );
          const title =
            mobileDirection === '2026_to_2035'
              ? active2026?.name ?? ''
              : active2035?.name ?? '';
          const total =
            mobileDirection === '2026_to_2035'
              ? active2026?.share2026 ?? 0
              : active2035?.share2035 ?? 0;

          const summary =
            mobileDirection === '2026_to_2035'
              ? active2026?.splitSummary ?? ''
              : active2035?.mergeSummary ?? '';

          return (
            <div className="border-t border-white/[0.08] pt-4 space-y-4">
              <div className="flex items-baseline justify-between gap-3">
                <div>
                  <div className="text-xs font-medium text-[#9ea4b0]">
                    {mobileDirection === '2026_to_2035'
                      ? 'Gruppe 2026 · Aufteilung bis 2035 (10 → 6)'
                      : 'Gruppe 2035 · Zusammensetzung aus 2026 (6 ← 10)'}
                  </div>
                  <div className="mt-0.5 font-display text-lg font-semibold text-[#f7f8f8]">
                    {mobileDirection === '2026_to_2035' ? (
                      <EditableText
                        value={title}
                        onCommit={(val) =>
                          updateMilieu2026Field(mobile2026Id, { name: val })
                        }
                      />
                    ) : (
                      <EditableText
                        value={title}
                        onCommit={(val) =>
                          updateMilieu2035Field(mobile2035Id, { name: val })
                        }
                      />
                    )}
                  </div>
                </div>
                <span
                  className="tabular-nums text-2xl font-semibold shrink-0"
                  style={{ color: activeColor }}
                >
                  {total} %
                </span>
              </div>

              {summary && (
                <p className="text-sm leading-relaxed text-[#cbd5e1]">
                  <span className="font-semibold text-[#f7f8f8]">Kurz erklärt: </span>
                  {mobileDirection === '2026_to_2035' ? (
                    <EditableText
                      value={summary}
                      multiline
                      onCommit={(val) =>
                        updateMilieu2026Field(mobile2026Id, { splitSummary: val })
                      }
                    />
                  ) : (
                    <EditableText
                      value={summary}
                      multiline
                      onCommit={(val) =>
                        updateMilieu2035Field(mobile2035Id, { mergeSummary: val })
                      }
                    />
                  )}
                </p>
              )}

              <div className="flex h-4 w-full overflow-hidden rounded-full bg-white/[0.06] gap-0.5">
                {mobileLinks.map((link) => {
                  const segColor = toPastelHex(
                    mobileDirection === '2026_to_2035'
                      ? link.targetColorHex
                      : link.sourceColorHex,
                  );
                  const pct =
                    mobileDirection === '2026_to_2035'
                      ? link.pctOfSource
                      : link.pctOfTarget;
                  return (
                    <div
                      key={link.id}
                      style={{ width: `${pct}%`, backgroundColor: segColor }}
                      className="h-full first:rounded-l-full last:rounded-r-full"
                    />
                  );
                })}
              </div>

              <div className="space-y-2.5">
                {mobileLinks.map((link) => {
                  const otherNode =
                    mobileDirection === '2026_to_2035'
                      ? node2035Map.get(link.targetId)
                      : node2026Map.get(link.sourceId);
                  const otherColor = toPastelHex(
                    mobileDirection === '2026_to_2035'
                      ? link.targetColorHex
                      : link.sourceColorHex,
                  );
                  const pctShare =
                    mobileDirection === '2026_to_2035'
                      ? link.pctOfSource
                      : link.pctOfTarget;
                  const reasonText =
                    mobileDirection === '2026_to_2035'
                      ? link.splitReason
                      : link.mergeReason;

                  return (
                    <div
                      key={link.id}
                      className="flex min-h-[52px] w-full flex-col gap-1.5 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-3.5 text-left"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (mobileDirection === '2026_to_2035') {
                            setMobileDirection('2035_from_2026');
                            setMobile2035Id(link.targetId);
                          } else {
                            setMobileDirection('2026_to_2035');
                            setMobile2026Id(link.sourceId);
                          }
                        }}
                        className="flex w-full items-start justify-between gap-2 text-left cursor-pointer"
                      >
                        <div className="flex items-start gap-2 min-w-0">
                          <span
                            className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: otherColor }}
                            aria-hidden="true"
                          />
                          <span className="text-[15px] font-semibold leading-snug break-words text-[#f7f8f8]">
                            {otherNode?.shortName}
                          </span>
                        </div>
                        <span
                          className="tabular-nums text-sm font-semibold shrink-0"
                          style={{ color: otherColor }}
                        >
                          {link.points} % ({pctShare} %)
                        </span>
                      </button>
                      <p className="text-sm leading-relaxed text-[#b4bac4]">
                        <EditableText
                          value={reasonText}
                          multiline
                          onCommit={(val) =>
                            updateSectionDraft('distribution', (p) => {
                              const prevMap = p.flowTransitions ?? {};
                              const cur = prevMap[link.id] ?? {
                                splitReason: link.splitReason,
                                mergeReason: link.mergeReason,
                              };
                              return {
                                ...p,
                                flowTransitions: {
                                  ...prevMap,
                                  [link.id]:
                                    mobileDirection === '2026_to_2035'
                                      ? { ...cur, splitReason: val }
                                      : { ...cur, mergeReason: val },
                                },
                              };
                            })
                          }
                        />
                      </p>
                    </div>
                  );
                })}
              </div>

              {mobileDirection === '2035_from_2026' && (
                <MilieuDistributionEvidencePanel milieuId={mobile2035Id} />
              )}

              {onFocusIn3D && (
                <button
                  type="button"
                  onClick={() =>
                    onFocusIn3D(
                      mobileDirection === '2026_to_2035'
                        ? { side: '2026', id: mobile2026Id }
                        : { side: '2035', id: mobile2035Id },
                    )
                  }
                  data-testid="mobile-flow-focus-3d-btn"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-white/[0.16] bg-white/[0.06] px-4 py-2.5 text-sm font-semibold text-[#f7f8f8] hover:bg-white/[0.12] cursor-pointer transition-colors"
                >
                  <Compass className="h-4 w-4" style={{ color: activeColor }} aria-hidden="true" />
                  <span>Im 3D-Modell fokussieren</span>
                </button>
              )}
            </div>
          );
        })()}
      </div>
    </div>
  );

  if (!standaloneSection) {
    return cardContent;
  }

  return (
    <section
      id="aufspaltung"
      className="section-anchor border-t border-white/[0.07] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {cardContent}
      </div>
    </section>
  );
}

interface DesktopInspectorProps {
  inspectedNode: Exclude<SelectedNode, null>;
  links: ComputedFlowLink[];
  node2026Map: Map<ClassicMilieu2026Id, ReturnType<typeof computeSankeyLayout>['nodes2026'][number]>;
  node2035Map: Map<MilieuId, ReturnType<typeof computeSankeyLayout>['nodes2035'][number]>;
  isPreview: boolean;
  isPinned: boolean;
  animNonce: number;
  canInlineEdit: boolean;
  onSelectNode: (node: Exclude<SelectedNode, null>) => void;
  onUnpin: () => void;
  onFocusIn3D?: (target: { side: '2026' | '2035'; id: string }) => void;
  onUpdateNode2026Name: (id: ClassicMilieu2026Id, name: string) => void;
  onUpdateNode2035Name: (id: MilieuId, name: string) => void;
  onUpdateNode2026Share: (id: ClassicMilieu2026Id, share: number) => void;
  onUpdateNode2035Share: (id: MilieuId, share: number) => void;
  onUpdateSplitSummary: (id: ClassicMilieu2026Id, text: string) => void;
  onUpdateMergeSummary: (id: MilieuId, text: string) => void;
  onUpdateTransitionReason: (
    linkId: string,
    side: '2026' | '2035',
    text: string,
    fallbackPair: { splitReason: string; mergeReason: string },
  ) => void;
}

function DesktopInspector({
  inspectedNode,
  links,
  node2026Map,
  node2035Map,
  isPreview,
  isPinned,
  animNonce,
  canInlineEdit,
  onSelectNode,
  onUnpin,
  onFocusIn3D,
  onUpdateNode2026Name,
  onUpdateNode2035Name,
  onUpdateNode2026Share,
  onUpdateNode2035Share,
  onUpdateSplitSummary,
  onUpdateMergeSummary,
  onUpdateTransitionReason,
}: DesktopInspectorProps) {
  const isFrom2026 = inspectedNode.side === '2026';
  const node2026 = isFrom2026 ? node2026Map.get(inspectedNode.id) : undefined;
  const node2035 = !isFrom2026 ? node2035Map.get(inspectedNode.id) : undefined;
  const pastel = toPastelHex(
    (isFrom2026 ? node2026?.colorHex : node2035?.colorHex) ?? '#7BE0B8',
  );
  const title = (isFrom2026 ? node2026?.name : node2035?.name) ?? '';
  const total = isFrom2026 ? node2026?.share2026 ?? 0 : node2035?.share2035 ?? 0;
  const summary =
    (isFrom2026 ? node2026?.splitSummary : node2035?.mergeSummary) ?? '';

  return (
    <div className="mt-5 border-t border-white/[0.07] pt-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#9ea4b0]">
            <span>
              {isFrom2026
                ? 'Gruppe 2026 · Aufteilung bis 2035 (10 → 6)'
                : 'Gruppe 2035 · Zusammensetzung aus 2026 (6 ← 10)'}
            </span>
            {isPreview && (
              <>
                <span aria-hidden="true">·</span>
                <span>Beispielansicht (Klicken zum Fixieren)</span>
              </>
            )}
            {isPinned && (
              <>
                <span aria-hidden="true">·</span>
                <span
                  className="font-semibold"
                  style={{ color: pastel }}
                >
                  Fixiert
                </span>
                <button
                  type="button"
                  onClick={onUnpin}
                  className="rounded-lg border border-white/[0.12] bg-white/[0.04] px-2 py-0.5 text-xs text-[#e2e8f0] hover:bg-white/[0.09] cursor-pointer transition-colors"
                >
                  Lösen
                </button>
              </>
            )}
          </div>
          <h4 className="mt-1 font-display text-lg sm:text-xl font-semibold text-[#f7f8f8]">
            {isFrom2026 ? (
              <EditableText
                value={title}
                onCommit={(val) => onUpdateNode2026Name(inspectedNode.id, val)}
              />
            ) : (
              <EditableText
                value={title}
                onCommit={(val) => onUpdateNode2035Name(inspectedNode.id, val)}
              />
            )}
          </h4>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          {onFocusIn3D && (
            <button
              type="button"
              onClick={() =>
                onFocusIn3D({ side: inspectedNode.side, id: inspectedNode.id })
              }
              data-testid="flow-focus-3d-btn"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/[0.15] bg-white/[0.06] px-3.5 py-1.5 text-sm font-medium text-[#f7f8f8] hover:border-white/[0.28] hover:bg-white/[0.12] whitespace-nowrap cursor-pointer transition-colors"
            >
              <Compass className="h-4 w-4" style={{ color: pastel }} aria-hidden="true" />
              <span>Im 3D-Modell fokussieren</span>
            </button>
          )}
          <div className="text-right">
            <div className="tabular-nums text-2xl font-semibold" style={{ color: pastel }}>
              {isFrom2026 ? (
                <EditableNumber
                  value={total}
                  min={0}
                  max={100}
                  step={0.5}
                  suffix=" %"
                  onCommit={(val) => onUpdateNode2026Share(inspectedNode.id, val)}
                />
              ) : (
                <EditableNumber
                  value={total}
                  min={0}
                  max={100}
                  step={0.5}
                  suffix=" %"
                  onCommit={(val) => onUpdateNode2035Share(inspectedNode.id, val)}
                />
              )}
            </div>
            <div className="text-xs text-[#9ea4b0]">
              {isFrom2026
                ? `${links.length} Ziel-Gruppe${links.length === 1 ? '' : 'n'} 2035`
                : `aus ${links.length} Gruppe${links.length === 1 ? '' : 'n'} 2026`}
            </div>
          </div>
        </div>
      </div>

      {summary && (
        <p className="mt-2.5 max-w-4xl text-sm sm:text-[15px] leading-relaxed text-[#cbd5e1]">
          <span className="font-semibold text-[#f7f8f8]">Kurz erklärt: </span>
          {isFrom2026 ? (
            <EditableText
              value={summary}
              multiline
              onCommit={(val) => onUpdateSplitSummary(inspectedNode.id, val)}
            />
          ) : (
            <EditableText
              value={summary}
              multiline
              onCommit={(val) => onUpdateMergeSummary(inspectedNode.id, val)}
            />
          )}
        </p>
      )}

      <div
        key={`dist-bar-${inspectedNode.side}-${inspectedNode.id}-${animNonce}`}
        className="mt-4 flex h-3.5 w-full overflow-hidden rounded-full bg-white/[0.06] gap-0.5 flow-bar-distribute"
      >
        {links.map((link) => {
          const segColor = toPastelHex(
            isFrom2026 ? link.targetColorHex : link.sourceColorHex,
          );
          const pct = isFrom2026 ? link.pctOfSource : link.pctOfTarget;
          return (
            <div
              key={`seg-${link.id}`}
              style={{ width: `${pct}%`, backgroundColor: segColor }}
              className="h-full first:rounded-l-full last:rounded-r-full transition-all duration-300"
            />
          );
        })}
      </div>

      <div
        className={`mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 ${
          links.length === 1
            ? 'lg:grid-cols-1'
            : links.length === 4
              ? 'lg:grid-cols-4'
              : links.length === 2
                ? 'lg:grid-cols-2'
                : 'lg:grid-cols-3'
        }`}
      >
        {links.map((link) => {
          const other = isFrom2026
            ? node2035Map.get(link.targetId)
            : node2026Map.get(link.sourceId);
          const otherColor = toPastelHex(
            isFrom2026 ? link.targetColorHex : link.sourceColorHex,
          );
          const pctShare = isFrom2026 ? link.pctOfSource : link.pctOfTarget;
          const reasonText = isFrom2026 ? link.splitReason : link.mergeReason;
          const targetSelection = isFrom2026
            ? ({ side: '2035', id: link.targetId } as const)
            : ({ side: '2026', id: link.sourceId } as const);

          return (
            <div
              key={`card-${link.id}`}
              onClick={() => {
                if (!canInlineEdit) {
                  onSelectNode(targetSelection);
                }
              }}
              className={`flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 text-left transition-colors ${
                canInlineEdit
                  ? ''
                  : 'hover:border-white/[0.16] hover:bg-white/[0.045] cursor-pointer'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2 min-w-0">
                    <span
                      className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: otherColor }}
                      aria-hidden="true"
                    />
                    <span className="text-sm sm:text-[15px] font-semibold leading-snug break-words text-[#f7f8f8]">
                      {other?.shortName}
                    </span>
                  </div>
                  <span
                    className="tabular-nums text-sm sm:text-[15px] font-semibold shrink-0"
                    style={{ color: otherColor }}
                  >
                    {link.points} %
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#b4bac4]">
                  <EditableText
                    value={reasonText}
                    multiline
                    onCommit={(val) =>
                      onUpdateTransitionReason(
                        link.id,
                        inspectedNode.side,
                        val,
                        {
                          splitReason: link.splitReason,
                          mergeReason: link.mergeReason,
                        },
                      )
                    }
                  />
                </p>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-[#9ea4b0]">
                <span className="tabular-nums">
                  {pctShare} % dieser Gruppe
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectNode(targetSelection);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg px-1.5 py-0.5 text-[#cbd5e1] hover:bg-white/[0.08] hover:text-white cursor-pointer transition-colors"
                >
                  <span>Wechseln</span>
                  <ArrowLeftRight className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {!isFrom2026 && (
        <MilieuDistributionEvidencePanel milieuId={inspectedNode.id as MilieuId} />
      )}
    </div>
  );
}
