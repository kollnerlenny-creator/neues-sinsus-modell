import { ArrowLeftRight, GitBranch, GitMerge, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSiteContent } from '../context/ContentContext';
import type { MilieuId } from '../data/milieus';
import {
  type ClassicMilieu2026Id,
  type ComputedFlowLink,
  computeSankeyLayout,
} from '../utils/milieuFlows';
import { hexToRgba, toPastelHex } from '../utils/pastelColor';

type SelectedNode =
  | { side: '2026'; id: ClassicMilieu2026Id }
  | { side: '2035'; id: MilieuId }
  | null;

type FilterMode = 'all' | 'splits' | 'merges';

const SVG_WIDTH = 1160;
const SVG_HEIGHT = 650;
const LEFT_BAR_X = 258;
const BAR_WIDTH = 14;
const RIGHT_BAR_X = 870;
const RIBBON_X0 = LEFT_BAR_X + BAR_WIDTH;
const RIBBON_X1 = RIGHT_BAR_X;

function buildRibbonPath(link: ComputedFlowLink): string {
  const dx = RIBBON_X1 - RIBBON_X0;
  const c1x = RIBBON_X0 + dx * 0.46;
  const c2x = RIBBON_X1 - dx * 0.46;
  return [
    `M ${RIBBON_X0} ${link.sourceY0.toFixed(2)}`,
    `C ${c1x.toFixed(2)} ${link.sourceY0.toFixed(2)}, ${c2x.toFixed(2)} ${link.targetY0.toFixed(2)}, ${RIBBON_X1} ${link.targetY0.toFixed(2)}`,
    `L ${RIBBON_X1} ${link.targetY1.toFixed(2)}`,
    `C ${c2x.toFixed(2)} ${link.targetY1.toFixed(2)}, ${c1x.toFixed(2)} ${link.sourceY1.toFixed(2)}, ${RIBBON_X0} ${link.sourceY1.toFixed(2)}`,
    'Z',
  ].join(' ');
}

function buildCenterStrokePath(link: ComputedFlowLink): string {
  const sy = (link.sourceY0 + link.sourceY1) / 2;
  const ty = (link.targetY0 + link.targetY1) / 2;
  const dx = RIBBON_X1 - RIBBON_X0;
  const c1x = RIBBON_X0 + dx * 0.46;
  const c2x = RIBBON_X1 - dx * 0.46;
  return `M ${RIBBON_X0} ${sy.toFixed(2)} C ${c1x.toFixed(2)} ${sy.toFixed(2)}, ${c2x.toFixed(2)} ${ty.toFixed(2)}, ${RIBBON_X1} ${ty.toFixed(2)}`;
}

/** Ensures callout tags along active ribbons never overlap vertically */
function deOverlapPositions(
  items: Array<{ id: string; desiredY: number }>,
  minGap = 28,
  minY = 48,
  maxY = SVG_HEIGHT - 36,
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

  // Push upward gently if last item exceeded maxY
  for (let i = placed.length - 1; i >= 0; i--) {
    if (i === placed.length - 1 && placed[i].y > maxY) {
      placed[i].y = maxY;
    } else if (i < placed.length - 1 && placed[i + 1].y - placed[i].y < minGap) {
      placed[i].y = Math.max(minY, placed[i + 1].y - minGap);
    }
  }

  return new Map(placed.map((p) => [p.id, p.y]));
}

export function MilieuFlowDiagram() {
  const { content } = useSiteContent();
  const classicMilieus = content.milieus_2026.classicMilieus;
  const milieus2035 = content.milieus_2035.milieus;

  const [pinnedNode, setPinnedNode] = useState<SelectedNode>(null);
  const [hoveredNode, setHoveredNode] = useState<SelectedNode>(null);
  const [hoveredLinkId, setHoveredLinkId] = useState<string | null>(null);
  const [filterMode, setFilterMode] = useState<FilterMode>('all');

  // Mobile explorer state (default to Adaptiv-Pragmatische Mitte to showcase the 4-way split right away)
  const [mobileDirection, setMobileDirection] = useState<'2026_to_2035' | '2035_from_2026'>(
    '2026_to_2035',
  );
  const [mobile2026Id, setMobile2026Id] = useState<ClassicMilieu2026Id>(
    'c2026_adaptiv_pragmatisch',
  );
  const [mobile2035Id, setMobile2035Id] = useState<MilieuId>('avantgarde');

  const layout = useMemo(
    () =>
      computeSankeyLayout(classicMilieus, milieus2035, {
        topY: 44,
        bottomY: 616,
        leftGap: 9,
        rightGap: 14,
      }),
    [classicMilieus, milieus2035],
  );

  const node2026Map = useMemo(
    () => new Map(layout.nodes2026.map((n) => [n.id, n])),
    [layout.nodes2026],
  );
  const node2035Map = useMemo(
    () => new Map(layout.nodes2035.map((n) => [n.id, n])),
    [layout.nodes2035],
  );

  const activeNode: SelectedNode = hoveredNode ?? pinnedNode;

  const isLinkActive = (link: ComputedFlowLink): boolean => {
    if (hoveredLinkId) {
      return link.id === hoveredLinkId;
    }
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

  const hasSpecificHighlight = Boolean(hoveredLinkId || activeNode);

  // Links to annotate cleanly on desktop SVG when a node or link is highlighted
  const activeCalloutData = useMemo(() => {
    if (hoveredLinkId) {
      const link = layout.links.find((l) => l.id === hoveredLinkId);
      if (!link) return [];
      const src = node2026Map.get(link.sourceId);
      const tgt = node2035Map.get(link.targetId);
      const midY = ((link.sourceY0 + link.sourceY1) / 2 + (link.targetY0 + link.targetY1) / 2) / 2;
      return [
        {
          link,
          x: (RIBBON_X0 + RIBBON_X1) / 2,
          y: Math.max(48, Math.min(SVG_HEIGHT - 36, midY)),
          label: `${src?.shortName ?? ''} → ${tgt?.shortName ?? ''}: ${link.points} %`,
          accent: toPastelHex(link.targetColorHex),
        },
      ];
    }

    if (!activeNode) return [];

    const matching = layout.links.filter((l) =>
      activeNode.side === '2026'
        ? l.sourceId === activeNode.id
        : l.targetId === activeNode.id,
    );

    if (activeNode.side === '2026') {
      // Spread callouts vertically near the target column (x = 710) where targets have ample spacing
      const yMap = deOverlapPositions(
        matching.map((l) => ({
          id: l.id,
          desiredY: (l.targetY0 + l.targetY1) / 2,
        })),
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
    } else {
      // Spread callouts vertically near the source column (x = 434)
      const yMap = deOverlapPositions(
        matching.map((l) => ({
          id: l.id,
          desiredY: (l.sourceY0 + linkAnchorY(l)) / 2,
        })),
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
    }
  }, [hoveredLinkId, activeNode, layout.links, node2026Map, node2035Map]);

  // Detail inspector node (pinned or hovered, fallback to Adaptiv-Pragmatische Mitte if none)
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
    setPinnedNode((prev) =>
      prev && prev.side === node.side && prev.id === node.id ? null : node,
    );
  };

  return (
    <div
      id="aufspaltung"
      className="linear-fade-window scroll-mt-24 mt-8 overflow-hidden rounded-3xl p-5 sm:p-8 lg:p-9"
      data-testid="milieu-flow-diagram"
    >
      {/* Header & Filter Bar */}
      <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#f7f8f8]">
            Aufspaltung & Verschmelzung: Welches Milieu wird zu welchem?
          </h3>
          <p className="mt-1 text-sm sm:text-[15px] text-[#9ea4b0]">
            Fahre über ein Milieu oder klicke es an, um die genauen Prozentströme von 2026 (10 Milieus) nach 2035 (6 Blöcke) zu verfolgen.
          </p>
        </div>

        <div className="hidden md:flex flex-wrap items-center gap-2 shrink-0">
          <div className="inline-flex items-center rounded-2xl border border-white/[0.09] bg-white/[0.03] p-1">
            <button
              type="button"
              onClick={() => {
                setFilterMode('all');
                setPinnedNode(null);
              }}
              className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                filterMode === 'all' && !pinnedNode
                  ? 'bg-white/[0.12] text-[#f7f8f8]'
                  : 'text-[#9ea4b0] hover:text-[#f7f8f8]'
              }`}
            >
              Alle Ströme
            </button>
            <button
              type="button"
              onClick={() => {
                setFilterMode('splits');
                setPinnedNode(null);
              }}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                filterMode === 'splits' && !pinnedNode
                  ? 'bg-white/[0.12] text-[#f7f8f8]'
                  : 'text-[#9ea4b0] hover:text-[#f7f8f8]'
              }`}
            >
              <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Aufspaltungen</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setFilterMode('merges');
                setPinnedNode(null);
              }}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                filterMode === 'merges' && !pinnedNode
                  ? 'bg-white/[0.12] text-[#f7f8f8]'
                  : 'text-[#9ea4b0] hover:text-[#f7f8f8]'
              }`}
            >
              <GitMerge className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Verschmelzungen</span>
            </button>
          </div>

          {pinnedNode && (
            <button
              type="button"
              onClick={() => setPinnedNode(null)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl border border-white/[0.12] bg-white/[0.04] px-3.5 py-1.5 text-sm font-medium text-[#e2e8f0] hover:bg-white/[0.09] whitespace-nowrap cursor-pointer transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Auswahl lösen</span>
            </button>
          )}
        </div>
      </div>

      {/* Desktop Interactive SVG Sankey */}
      <div className="hidden md:block pt-5">
        <svg
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          className="h-auto w-full select-none overflow-visible"
          role="img"
          aria-label="Aufspaltungs- und Verschmelzungsdiagramm der SINUS-Milieus von 2026 nach 2035"
        >
          <defs>
            {layout.links.map((link) => {
              const gradId = `grad-${link.sourceId}-${link.targetId}`;
              return (
                <linearGradient
                  key={gradId}
                  id={gradId}
                  x1={RIBBON_X0}
                  y1="0"
                  x2={RIBBON_X1}
                  y2="0"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor={toPastelHex(link.sourceColorHex)} />
                  <stop offset="100%" stopColor={toPastelHex(link.targetColorHex)} />
                </linearGradient>
              );
            })}
          </defs>

          {/* Column headers */}
          <text
            x={LEFT_BAR_X + BAR_WIDTH}
            y={20}
            textAnchor="end"
            fill="#cbd5e1"
            fontSize="13.5"
            fontWeight="600"
            fontFamily="var(--font-sans)"
          >
            2026 · 10 klassische Milieus (100 %)
          </text>
          <text
            x={RIGHT_BAR_X}
            y={20}
            textAnchor="start"
            fill="#cbd5e1"
            fontSize="13.5"
            fontWeight="600"
            fontFamily="var(--font-sans)"
          >
            2035 · 6 Strukturblöcke (100 %)
          </text>

          {/* Flow Ribbons (inactive pass first, active ribbons on top so highlights sit crisply above dimmed bands) */}
          {layout.links.map((link) => {
            const active = isLinkActive(link);
            if (active && (hasSpecificHighlight || filterMode !== 'all')) return null;
            const pathD = buildRibbonPath(link);
            const gradId = `grad-${link.sourceId}-${link.targetId}`;
            const opacity = hasSpecificHighlight || filterMode !== 'all' ? 0.055 : 0.34;
            return (
              <path
                key={link.id}
                d={pathD}
                fill={`url(#${gradId})`}
                fillOpacity={opacity}
                onMouseEnter={() => setHoveredLinkId(link.id)}
                onMouseLeave={() => setHoveredLinkId(null)}
                onClick={() => handleTogglePin({ side: '2026', id: link.sourceId })}
                className="cursor-pointer transition-opacity duration-200"
              />
            );
          })}

          {(hasSpecificHighlight || filterMode !== 'all') &&
            layout.links.map((link) => {
              const active = isLinkActive(link);
              if (!active) return null;
              const pathD = buildRibbonPath(link);
              const gradId = `grad-${link.sourceId}-${link.targetId}`;
              return (
                <g key={`active-${link.id}`}>
                  <path
                    d={pathD}
                    fill={`url(#${gradId})`}
                    fillOpacity={hasSpecificHighlight ? 0.78 : 0.56}
                    onMouseEnter={() => setHoveredLinkId(link.id)}
                    onMouseLeave={() => setHoveredLinkId(null)}
                    onClick={() => handleTogglePin({ side: '2026', id: link.sourceId })}
                    className="cursor-pointer transition-opacity duration-200"
                  />
                  {hasSpecificHighlight && (
                    <path
                      d={buildCenterStrokePath(link)}
                      fill="none"
                      stroke="#ffffff"
                      strokeOpacity={0.28}
                      strokeWidth={1.25}
                      pointerEvents="none"
                    />
                  )}
                </g>
              );
            })}

          {/* Left Nodes (2026) */}
          {layout.nodes2026.map((node) => {
            const pastel = toPastelHex(node.colorHex);
            const midY = (node.y0 + node.y1) / 2;
            const isSelfSelected =
              activeNode?.side === '2026' && activeNode.id === node.id;
            const isConnectedToRight =
              activeNode?.side === '2035' &&
              layout.links.some(
                (l) => l.targetId === activeNode.id && l.sourceId === node.id,
              );
            const isLinkConnected =
              hoveredLinkId !== null && hoveredLinkId.startsWith(`${node.id}->`);

            const highlighted =
              isSelfSelected ||
              isConnectedToRight ||
              isLinkConnected ||
              (!hasSpecificHighlight &&
                (filterMode === 'all' ||
                  (filterMode === 'splits' && node.isSplit) ||
                  filterMode === 'merges'));

            const opacity = highlighted ? 1 : 0.3;

            return (
              <g
                key={node.id}
                style={{ opacity }}
                className="cursor-pointer transition-opacity duration-200"
                onMouseEnter={() => setHoveredNode({ side: '2026', id: node.id })}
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
                {/* Generous invisible hit area for effortless clicking */}
                <rect
                  x={0}
                  y={node.y0 - 4}
                  width={LEFT_BAR_X + BAR_WIDTH + 10}
                  height={node.height + 8}
                  fill="transparent"
                />
                {isSelfSelected && (
                  <rect
                    x={LEFT_BAR_X - 3}
                    y={node.y0 - 2}
                    width={BAR_WIDTH + 6}
                    height={node.height + 4}
                    rx={6}
                    fill="none"
                    stroke="#ffffff"
                    strokeOpacity={0.75}
                    strokeWidth={1.5}
                  />
                )}
                <rect
                  x={LEFT_BAR_X}
                  y={node.y0}
                  width={BAR_WIDTH}
                  height={node.height}
                  rx={4}
                  fill={pastel}
                />
                {/* Label + Share to the left */}
                <text
                  x={LEFT_BAR_X - 12}
                  y={midY - (node.isSplit ? 2 : -4)}
                  textAnchor="end"
                  fill={isSelfSelected ? '#ffffff' : '#e2e8f0'}
                  fontSize="13.5"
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
                    x={LEFT_BAR_X - 12}
                    y={midY + 13}
                    textAnchor="end"
                    fill="#9ea4b0"
                    fontSize="12"
                    fontFamily="var(--font-sans)"
                  >
                    spaltet sich in {node.outgoingCount} Ströme
                  </text>
                )}
              </g>
            );
          })}

          {/* Right Nodes (2035) */}
          {layout.nodes2035.map((node) => {
            const pastel = toPastelHex(node.colorHex);
            const midY = (node.y0 + node.y1) / 2;
            const isSelfSelected =
              activeNode?.side === '2035' && activeNode.id === node.id;
            const isConnectedToLeft =
              activeNode?.side === '2026' &&
              layout.links.some(
                (l) => l.sourceId === activeNode.id && l.targetId === node.id,
              );
            const isLinkConnected =
              hoveredLinkId !== null && hoveredLinkId.endsWith(`->${node.id}`);

            const highlighted =
              isSelfSelected ||
              isConnectedToLeft ||
              isLinkConnected ||
              (!hasSpecificHighlight &&
                (filterMode === 'all' ||
                  filterMode === 'splits' ||
                  (filterMode === 'merges' && node.incomingCount > 1)));

            const opacity = highlighted ? 1 : 0.3;

            return (
              <g
                key={node.id}
                style={{ opacity }}
                className="cursor-pointer transition-opacity duration-200"
                onMouseEnter={() => setHoveredNode({ side: '2035', id: node.id })}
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
                <rect
                  x={RIGHT_BAR_X - 10}
                  y={node.y0 - 4}
                  width={SVG_WIDTH - RIGHT_BAR_X + 10}
                  height={node.height + 8}
                  fill="transparent"
                />
                {isSelfSelected && (
                  <rect
                    x={RIGHT_BAR_X - 3}
                    y={node.y0 - 2}
                    width={BAR_WIDTH + 6}
                    height={node.height + 4}
                    rx={6}
                    fill="none"
                    stroke="#ffffff"
                    strokeOpacity={0.75}
                    strokeWidth={1.5}
                  />
                )}
                <rect
                  x={RIGHT_BAR_X}
                  y={node.y0}
                  width={BAR_WIDTH}
                  height={node.height}
                  rx={4}
                  fill={pastel}
                />
                {/* Label + Share to the right */}
                <text
                  x={RIGHT_BAR_X + BAR_WIDTH + 14}
                  y={midY - 3}
                  textAnchor="start"
                  fill={isSelfSelected ? '#ffffff' : '#f7f8f8'}
                  fontSize="14.5"
                  fontWeight="600"
                  fontFamily="var(--font-sans)"
                >
                  {node.shortName}{' '}
                  <tspan fill={pastel} fontWeight="700">
                    {node.share2035} %
                  </tspan>
                </text>
                <text
                  x={RIGHT_BAR_X + BAR_WIDTH + 14}
                  y={midY + 15}
                  textAnchor="start"
                  fill="#9ea4b0"
                  fontSize="12.5"
                  fontFamily="var(--font-sans)"
                >
                  {node.incomingCount > 1
                    ? `entsteht aus ${node.incomingCount} Milieus`
                    : 'direkte Fortführung'}
                </text>
              </g>
            );
          })}

          {/* Crisp Non-Overlapping Percentage Callouts on Active Ribbons */}
          {activeCalloutData.map(({ link, x, y, label, accent }) => {
            const boxWidth = Math.max(138, label.length * 7.6 + 22);
            return (
              <g key={`callout-${link.id}`} pointerEvents="none">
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

        {/* Quick Preset Exploration Strip + Live Inspector Bar */}
        <div className="mt-5 border-t border-white/[0.08] pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium text-[#9ea4b0]">
                Direkt prüfen:
              </span>
              {(
                [
                  {
                    label: 'Adaptiv-Pragmatische Mitte (4-fach)',
                    node: { side: '2026', id: 'c2026_adaptiv_pragmatisch' } as const,
                  },
                  {
                    label: 'Expeditiv (3-fach)',
                    node: { side: '2026', id: 'c2026_expeditiv' } as const,
                  },
                  {
                    label: 'Tech-Öko Avantgarde (Merge)',
                    node: { side: '2035', id: 'avantgarde' } as const,
                  },
                  {
                    label: 'Traditionelle Senioren (24 %)',
                    node: { side: '2035', id: 'senioren' } as const,
                  },
                ] as const
              ).map((preset) => {
                const isSelected =
                  pinnedNode?.side === preset.node.side &&
                  pinnedNode?.id === preset.node.id;
                const accent =
                  preset.node.side === '2026'
                    ? toPastelHex(node2026Map.get(preset.node.id)?.colorHex ?? '#F8D07A')
                    : toPastelHex(node2035Map.get(preset.node.id)?.colorHex ?? '#7BE0B8');
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setPinnedNode(preset.node)}
                    style={
                      isSelected
                        ? {
                            borderColor: hexToRgba(accent, 0.55),
                            backgroundColor: hexToRgba(accent, 0.14),
                            color: '#f7f8f8',
                          }
                        : undefined
                    }
                    className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? ''
                        : 'border-white/[0.09] bg-white/[0.03] text-[#cbd5e1] hover:bg-white/[0.07] hover:text-white'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Crisp Detail Inspector for the Focused/Default Milieu */}
          <DesktopInspector
            inspectedNode={inspectedDesktopNode}
            links={inspectedDesktopLinks}
            node2026Map={node2026Map}
            node2035Map={node2035Map}
            isPreview={!activeNode}
            onSelectNode={(n) => setPinnedNode(n)}
          />
        </div>
      </div>

      {/* Mobile Touch-Friendly Bidirectional Explorer (< md) */}
      <div className="md:hidden pt-5 space-y-5">
        {/* Direction Switcher */}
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

        {/* Selector Grid (>= 44px touch targets) */}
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

        {/* Active Flow Result */}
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

          return (
            <div className="border-t border-white/[0.08] pt-4 space-y-4">
              <div className="flex items-baseline justify-between gap-3">
                <div>
                  <div className="text-xs font-medium text-[#9ea4b0]">
                    {mobileDirection === '2026_to_2035'
                      ? 'Ausgangsmilieu 2026 · Verteilung bis 2035'
                      : 'Zukunftsmilieu 2035 · Zusammensetzung aus 2026'}
                  </div>
                  <div className="mt-0.5 font-display text-lg font-semibold text-[#f7f8f8]">
                    {title}
                  </div>
                </div>
                <span
                  className="tabular-nums text-2xl font-semibold shrink-0"
                  style={{ color: activeColor }}
                >
                  {total} %
                </span>
              </div>

              {/* Proportional stacked composition bar */}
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

                  return (
                    <button
                      key={link.id}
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
                      className="flex min-h-[52px] w-full flex-col gap-1.5 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-3.5 text-left active:bg-white/[0.06] cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: otherColor }}
                            aria-hidden="true"
                          />
                          <span className="truncate text-[15px] font-semibold text-[#f7f8f8]">
                            {otherNode?.shortName}
                          </span>
                        </div>
                        <span
                          className="tabular-nums text-sm font-semibold shrink-0"
                          style={{ color: otherColor }}
                        >
                          {link.points} % ({pctShare} %)
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed text-[#b4bac4]">
                        {link.reason}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}

function linkAnchorY(link: ComputedFlowLink): number {
  return link.sourceY1;
}

interface DesktopInspectorProps {
  inspectedNode: Exclude<SelectedNode, null>;
  links: ComputedFlowLink[];
  node2026Map: Map<ClassicMilieu2026Id, ReturnType<typeof computeSankeyLayout>['nodes2026'][number]>;
  node2035Map: Map<MilieuId, ReturnType<typeof computeSankeyLayout>['nodes2035'][number]>;
  isPreview: boolean;
  onSelectNode: (node: Exclude<SelectedNode, null>) => void;
}

function DesktopInspector({
  inspectedNode,
  links,
  node2026Map,
  node2035Map,
  isPreview,
  onSelectNode,
}: DesktopInspectorProps) {
  const isFrom2026 = inspectedNode.side === '2026';
  const node2026 = isFrom2026 ? node2026Map.get(inspectedNode.id) : undefined;
  const node2035 = !isFrom2026 ? node2035Map.get(inspectedNode.id) : undefined;
  const pastel = toPastelHex(
    (isFrom2026 ? node2026?.colorHex : node2035?.colorHex) ?? '#7BE0B8',
  );
  const title = (isFrom2026 ? node2026?.name : node2035?.name) ?? '';
  const total = isFrom2026 ? node2026?.share2026 ?? 0 : node2035?.share2035 ?? 0;

  return (
    <div className="mt-5 border-t border-white/[0.07] pt-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#9ea4b0]">
            <span>
              {isFrom2026
                ? 'Ausgangsmilieu 2026 · Aufteilung nach 2035'
                : 'Zukunftsblock 2035 · Zusammensetzung aus 2026'}
            </span>
            {isPreview && (
              <>
                <span aria-hidden="true">·</span>
                <span>Beispielansicht (Hover oder Klick zum Wechseln)</span>
              </>
            )}
          </div>
          <h4 className="mt-1 font-display text-lg font-semibold text-[#f7f8f8]">
            {title}
          </h4>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="tabular-nums text-2xl font-semibold" style={{ color: pastel }}>
              {total} %
            </div>
            <div className="text-xs text-[#9ea4b0]">
              {isFrom2026
                ? `${links.length} Ziel-Milieu${links.length === 1 ? '' : 's'} 2035`
                : `aus ${links.length} Quell-Milieu${links.length === 1 ? '' : 's'} 2026`}
            </div>
          </div>
        </div>
      </div>

      {/* Segmented Ratio Bar */}
      <div className="mt-4 flex h-3.5 w-full overflow-hidden rounded-full bg-white/[0.06] gap-0.5">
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

      {/* Connected Milieu Flows */}
      <div
        className={`mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 ${
          links.length === 4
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

          return (
            <button
              key={`card-${link.id}`}
              type="button"
              onClick={() =>
                onSelectNode(
                  isFrom2026
                    ? { side: '2035', id: link.targetId }
                    : { side: '2026', id: link.sourceId },
                )
              }
              className="flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5 text-left transition-colors hover:border-white/[0.16] hover:bg-white/[0.045] cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: otherColor }}
                      aria-hidden="true"
                    />
                    <span className="truncate text-sm font-semibold text-[#f7f8f8]">
                      {other?.shortName}
                    </span>
                  </div>
                  <span
                    className="tabular-nums text-sm font-semibold shrink-0"
                    style={{ color: otherColor }}
                  >
                    {link.points} %
                  </span>
                </div>
                <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#b4bac4]">
                  {link.reason}
                </p>
              </div>
              <div className="mt-2.5 flex items-center justify-between text-xs text-[#9ea4b0]">
                <span className="tabular-nums">
                  {pctShare} % dieses {isFrom2026 ? 'Quellmilieus' : 'Zukunftsblocks'}
                </span>
                <span className="inline-flex items-center gap-1 text-[#cbd5e1]">
                  <span>Wechseln</span>
                  <ArrowLeftRight className="h-3 w-3" aria-hidden="true" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
