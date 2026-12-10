import {
  Activity,
  Clock,
  Globe,
  Laptop,
  Monitor,
  Radio,
  Smartphone,
  Tablet,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { AdminAnalyticsSnapshot } from '../services/siteAnalytics';
import { hexToRgba } from '../utils/pastelColor';
import {
  aggregateDeviceBreakdowns,
  ANALYTICS_SECTION_LABELS,
  buildContinuousDailySeries,
  buildContinuousHourlySeries,
  DEVICE_TYPE_LABELS,
  formatBerlinDayKey,
  partitionPresenceSessions,
  type BreakdownItem,
  type DeviceType,
  type TimeSeriesPoint,
} from '../utils/siteAnalyticsMath';

interface AdminAnalyticsDashboardProps {
  analytics: AdminAnalyticsSnapshot;
}

type TimeRange = '24h' | '7d' | '30d';
type DeviceScope = '30d' | 'today' | 'live';

function DeviceIcon({
  type,
  className,
  style,
}: {
  type: DeviceType;
  className?: string;
  style?: React.CSSProperties;
}) {
  if (type === 'mobile') {
    return <Smartphone className={className} style={style} aria-hidden="true" />;
  }
  if (type === 'tablet') {
    return <Tablet className={className} style={style} aria-hidden="true" />;
  }
  return <Laptop className={className} style={style} aria-hidden="true" />;
}

function formatRelativeSeconds(fromMs: number, nowMs: number): string {
  const diffSec = Math.max(0, Math.round((nowMs - fromMs) / 1000));
  if (diffSec < 15) return 'gerade aktiv';
  if (diffSec < 60) return `vor ${diffSec} Sek.`;
  const mins = Math.round(diffSec / 60);
  return `vor ${mins} Min.`;
}

function formatDuration(startedAtMs: number, nowMs: number): string {
  const diffSec = Math.max(0, Math.round((nowMs - startedAtMs) / 1000));
  if (diffSec < 60) return `${diffSec} Sek.`;
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins} Min.`;
  const hrs = Math.floor(mins / 60);
  return `${hrs} Std. ${mins % 60} Min.`;
}

function computeNiceMax(rawMax: number): number {
  if (rawMax <= 4) return 4;
  if (rawMax <= 10) return 10;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawMax)));
  const scaled = rawMax / magnitude;
  if (scaled <= 1.5) return 1.5 * magnitude;
  if (scaled <= 2) return 2 * magnitude;
  if (scaled <= 3) return 3 * magnitude;
  if (scaled <= 5) return 5 * magnitude;
  if (scaled <= 8) return 8 * magnitude;
  return 10 * magnitude;
}

function HorizontalBreakdownList({
  items,
  emptyLabel,
}: {
  items: BreakdownItem[];
  emptyLabel: string;
}) {
  if (items.length === 0) {
    return (
      <div className="py-6 text-center text-xs text-[#8a8f98]">{emptyLabel}</div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item.key} className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
            <span className="font-medium text-[#e2e8f0] truncate">{item.label}</span>
            <span className="tabular-nums shrink-0 text-[#cbd5e1]">
              <span className="font-semibold text-[#f7f8f8]">{item.count}</span>
              <span className="ml-1.5 text-[#8a8f98]">({item.percent} %)</span>
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${Math.max(item.count > 0 ? 4 : 0, item.percent)}%`,
                backgroundColor: item.color,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function DeviceDonutChart({
  devices,
  total,
}: {
  devices: BreakdownItem[];
  total: number;
}) {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;

  const segments = useMemo(() => {
    if (total <= 0) return [];
    let offset = 0;
    return devices
      .filter((d) => d.count > 0)
      .map((d) => {
        const len = (d.count / total) * circumference;
        const seg = {
          ...d,
          dashArray: `${Math.max(0, len - 2)} ${circumference}`,
          dashOffset: -offset,
        };
        offset += len;
        return seg;
      });
  }, [devices, total, circumference]);

  return (
    <div className="flex flex-col sm:flex-row items-center gap-5">
      <div className="relative h-28 w-28 shrink-0">
        <svg viewBox="0 0 112 112" className="h-full w-full -rotate-90">
          <circle
            cx="56"
            cy="56"
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.07)"
            strokeWidth="12"
          />
          {segments.map((seg) => (
            <circle
              key={seg.key}
              cx="56"
              cy="56"
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth="12"
              strokeLinecap="butt"
              strokeDasharray={seg.dashArray}
              strokeDashoffset={seg.dashOffset}
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="tabular-nums text-lg font-semibold text-[#f7f8f8] leading-none">
            {total}
          </span>
          <span className="mt-0.5 text-[11px] text-[#8a8f98]">Gesamt</span>
        </div>
      </div>

      <div className="w-full flex-1 space-y-2.5">
        {devices.map((d) => (
          <div
            key={d.key}
            className="flex items-center justify-between gap-2 text-xs sm:text-sm"
          >
            <span className="flex items-center gap-2 min-w-0 text-[#cbd5e1]">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: d.color }}
                aria-hidden="true"
              />
              <DeviceIcon
                type={d.key as DeviceType}
                className="h-3.5 w-3.5 shrink-0 text-[#8a8f98]"
              />
              <span className="truncate">{d.label}</span>
            </span>
            <span className="tabular-nums shrink-0 font-medium text-[#f7f8f8]">
              {d.count}{' '}
              <span className="text-[#8a8f98] font-normal">({d.percent} %)</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function TrafficAreaChart({
  series,
  range,
}: {
  series: TimeSeriesPoint[];
  range: TimeRange;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  useEffect(() => {
    setHoveredIdx(null);
  }, [range, series.length]);

  const width = 760;
  const height = 228;
  const padLeft = 40;
  const padRight = 16;
  const padTop = 16;
  const padBottom = 32;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const rawMax = Math.max(
    0,
    ...series.map((p) => Math.max(p.views, p.uniqueSessions)),
  );
  const yMax = computeNiceMax(rawMax);
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(yMax * t));

  const coords = useMemo(() => {
    const count = Math.max(1, series.length);
    return series.map((pt, idx) => {
      const x =
        count === 1
          ? padLeft + innerW / 2
          : padLeft + (idx / (count - 1)) * innerW;
      const yViews = padTop + innerH - (pt.views / yMax) * innerH;
      const ySessions = padTop + innerH - (pt.uniqueSessions / yMax) * innerH;
      return { x, yViews, ySessions, pt, idx };
    });
  }, [series, innerW, innerH, yMax]);

  const areaPath = useMemo(() => {
    if (coords.length === 0) return '';
    const linePart = coords
      .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.yViews.toFixed(1)}`)
      .join(' ');
    const baseline = padTop + innerH;
    return `${linePart} L ${coords[coords.length - 1].x.toFixed(1)} ${baseline} L ${coords[0].x.toFixed(1)} ${baseline} Z`;
  }, [coords, innerH]);

  const viewsLinePath = useMemo(
    () =>
      coords
        .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.yViews.toFixed(1)}`)
        .join(' '),
    [coords],
  );

  const sessionsLinePath = useMemo(
    () =>
      coords
        .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.ySessions.toFixed(1)}`)
        .join(' '),
    [coords],
  );

  const labelStep = range === '24h' ? 4 : range === '7d' ? 1 : 5;
  const activeCoord =
    hoveredIdx !== null && coords[hoveredIdx]
      ? coords[hoveredIdx]
      : coords[coords.length - 1] ?? null;

  return (
    <div>
      {/* Selected Slot Readout */}
      {activeCoord && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-[#070a0f] px-3.5 py-2 text-xs">
          <span className="font-medium text-[#e2e8f0]">
            {hoveredIdx === null ? 'Aktuellster Zeitraum: ' : ''}
            {activeCoord.pt.fullLabel}
          </span>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 tabular-nums">
            <span className="text-[#7BE0B8] font-semibold">
              {activeCoord.pt.views} Aufrufe
            </span>
            <span className="text-[#93C0FC] font-medium">
              {activeCoord.pt.uniqueSessions} Besucher
            </span>
            <span className="text-[#8a8f98] hidden sm:inline">
              {activeCoord.pt.desktop} Desktop · {activeCoord.pt.mobile} Mobil ·{' '}
              {activeCoord.pt.tablet} Tablet
            </span>
          </div>
        </div>
      )}

      <div className="w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-52 sm:h-60 w-full select-none"
          role="img"
          aria-label="Diagramm der Seitenaufrufe über die Zeit"
          onMouseLeave={() => setHoveredIdx(null)}
        >
          <defs>
            <linearGradient id="viewsAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7BE0B8" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#7BE0B8" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal Y grid & ticks */}
          {yTicks.map((tickVal) => {
            const y = padTop + innerH - (tickVal / yMax) * innerH;
            return (
              <g key={tickVal}>
                <line
                  x1={padLeft}
                  x2={width - padRight}
                  y1={y}
                  y2={y}
                  stroke="rgba(255,255,255,0.07)"
                  strokeDasharray={tickVal === 0 ? undefined : '3 4'}
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  fill="#8a8f98"
                  fontSize="11"
                  className="tabular-nums"
                >
                  {tickVal}
                </text>
              </g>
            );
          })}

          {/* Area & lines */}
          {areaPath && <path d={areaPath} fill="url(#viewsAreaGrad)" />}
          {sessionsLinePath && (
            <path
              d={sessionsLinePath}
              fill="none"
              stroke="#93C0FC"
              strokeWidth="1.8"
              strokeDasharray="4 3"
              strokeLinejoin="round"
            />
          )}
          {viewsLinePath && (
            <path
              d={viewsLinePath}
              fill="none"
              stroke="#7BE0B8"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          )}

          {/* Hover vertical guideline */}
          {activeCoord && hoveredIdx !== null && (
            <line
              x1={activeCoord.x}
              x2={activeCoord.x}
              y1={padTop}
              y2={padTop + innerH}
              stroke="rgba(255,255,255,0.22)"
              strokeDasharray="3 3"
            />
          )}

          {/* Data dots & X axis labels */}
          {coords.map((c) => {
            const showLabel =
              c.idx === coords.length - 1 || c.idx % labelStep === 0;
            const isActive = hoveredIdx === c.idx;
            const barColW = Math.max(12, innerW / Math.max(1, coords.length));

            return (
              <g key={c.pt.key}>
                {showLabel && (
                  <text
                    x={c.x}
                    y={height - 8}
                    textAnchor="middle"
                    fill={isActive ? '#f7f8f8' : '#8a8f98'}
                    fontSize="11"
                    className="tabular-nums"
                  >
                    {c.pt.label}
                  </text>
                )}

                {(isActive || c.pt.views > 0) && (
                  <circle
                    cx={c.x}
                    cy={c.yViews}
                    r={isActive ? 5 : 2.6}
                    fill={isActive ? '#f7f8f8' : '#7BE0B8'}
                    stroke="#0b0e14"
                    strokeWidth={isActive ? 2 : 1}
                  />
                )}

                {/* Invisible wide hit column for smooth hover / tap */}
                <rect
                  x={c.x - barColW / 2}
                  y={padTop}
                  width={barColW}
                  height={innerH + padBottom}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIdx(c.idx)}
                  onClick={() => setHoveredIdx(c.idx)}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

export function AdminAnalyticsDashboard({
  analytics,
}: AdminAnalyticsDashboardProps) {
  const [timeRange, setTimeRange] = useState<TimeRange>('24h');
  const [deviceScope, setDeviceScope] = useState<DeviceScope>('30d');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  // Refresh relative timestamps ("vor X Sek.") cleanly on client clock
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 10_000);
    return () => window.clearInterval(id);
  }, []);

  const { liveSessions, recentSessions } = useMemo(
    () => partitionPresenceSessions(analytics.presenceSessions, nowMs),
    [analytics.presenceSessions, nowMs],
  );

  const nowDate = useMemo(() => new Date(nowMs), [nowMs]);
  const todayKey = useMemo(() => formatBerlinDayKey(nowDate), [nowDate]);
  const todayRecord = useMemo(
    () => analytics.dailyRecords.find((d) => d.dayKey === todayKey) ?? null,
    [analytics.dailyRecords, todayKey],
  );

  const hourlySeries = useMemo(
    () => buildContinuousHourlySeries(analytics.hourlyRecords, nowDate, 24),
    [analytics.hourlyRecords, nowDate],
  );

  const daily7Series = useMemo(
    () => buildContinuousDailySeries(analytics.dailyRecords, nowDate, 7),
    [analytics.dailyRecords, nowDate],
  );

  const daily30Series = useMemo(
    () => buildContinuousDailySeries(analytics.dailyRecords, nowDate, 30),
    [analytics.dailyRecords, nowDate],
  );

  const activeSeries =
    timeRange === '24h'
      ? hourlySeries
      : timeRange === '7d'
        ? daily7Series
        : daily30Series;

  const seriesTotals = useMemo(() => {
    const views = activeSeries.reduce((s, p) => s + p.views, 0);
    const sessions = activeSeries.reduce((s, p) => s + p.uniqueSessions, 0);
    const peak = activeSeries.reduce((m, p) => Math.max(m, p.views), 0);
    return { views, sessions, peak };
  }, [activeSeries]);

  const total30d = useMemo(
    () =>
      analytics.dailyRecords.reduce(
        (acc, d) => ({
          views: acc.views + d.views,
          sessions: acc.sessions + d.uniqueSessions,
        }),
        { views: 0, sessions: 0 },
      ),
    [analytics.dailyRecords],
  );

  const breakdown = useMemo(
    () =>
      aggregateDeviceBreakdowns(
        analytics.dailyRecords,
        liveSessions,
        deviceScope,
        nowDate,
      ),
    [analytics.dailyRecords, liveSessions, deviceScope, nowDate],
  );

  const topDevice30d = useMemo(() => {
    const overall = aggregateDeviceBreakdowns(
      analytics.dailyRecords,
      liveSessions,
      '30d',
      nowDate,
    );
    const sorted = [...overall.devices].sort((a, b) => b.count - a.count);
    return sorted[0] ?? null;
  }, [analytics.dailyRecords, liveSessions, nowDate]);

  const liveDeviceSummary = useMemo(() => {
    if (liveSessions.length === 0) return 'Aktuell niemand auf der Seite';
    const d = liveSessions.filter((s) => s.deviceType === 'desktop').length;
    const m = liveSessions.filter((s) => s.deviceType === 'mobile').length;
    const t = liveSessions.filter((s) => s.deviceType === 'tablet').length;
    return [
      m > 0 ? `${m} Mobil` : null,
      d > 0 ? `${d} Desktop` : null,
      t > 0 ? `${t} Tablet` : null,
    ]
      .filter(Boolean)
      .join(' · ');
  }, [liveSessions]);

  const liveSectionBars = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of liveSessions) {
      counts.set(s.currentSection, (counts.get(s.currentSection) ?? 0) + 1);
    }
    return (
      Object.entries(ANALYTICS_SECTION_LABELS) as Array<[keyof typeof ANALYTICS_SECTION_LABELS, string]>
    ).map(([id, label]) => ({
      id,
      label,
      count: counts.get(id) ?? 0,
      percent:
        liveSessions.length > 0
          ? Math.round(((counts.get(id) ?? 0) / liveSessions.length) * 100)
          : 0,
    }));
  }, [liveSessions]);

  return (
    <div data-testid="admin-analytics-dashboard" className="space-y-6">
      {analytics.error && (
        <div className="rounded-2xl border border-amber-400/35 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
          {analytics.error}
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <div
          data-testid="analytics-kpi-live"
          className="rounded-2xl border border-white/[0.1] bg-[#080b10] p-4"
        >
          <div className="flex items-center justify-between text-xs font-medium text-[#9ea4b0]">
            <span>Gerade live</span>
            <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
              {liveSessions.length > 0 && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#7BE0B8] opacity-75" />
              )}
              <span
                className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                  liveSessions.length > 0 ? 'bg-[#7BE0B8]' : 'bg-[#62666d]'
                }`}
              />
            </span>
          </div>
          <div
            data-testid="analytics-live-count"
            className={`mt-2 tabular-nums text-3xl font-semibold leading-none ${
              liveSessions.length > 0 ? 'text-[#7BE0B8]' : 'text-[#f7f8f8]'
            }`}
          >
            {liveSessions.length}
          </div>
          <div className="mt-1.5 text-xs text-[#9ea4b0] truncate">
            {liveDeviceSummary}
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.1] bg-[#080b10] p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#9ea4b0]">
            <span>Aufrufe heute</span>
            <Activity className="h-4 w-4 text-[#7BE0B8]" aria-hidden="true" />
          </div>
          <div className="mt-2 tabular-nums text-3xl font-semibold leading-none text-[#f7f8f8]">
            {todayRecord?.views ?? 0}
          </div>
          <div className="mt-1.5 tabular-nums text-xs text-[#9ea4b0]">
            {todayRecord?.uniqueSessions ?? 0} eindeutige Besuche heute
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.1] bg-[#080b10] p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#9ea4b0]">
            <span>Aufrufe (30 Tage)</span>
            <TrendingUp className="h-4 w-4 text-[#93C0FC]" aria-hidden="true" />
          </div>
          <div className="mt-2 tabular-nums text-3xl font-semibold leading-none text-[#f7f8f8]">
            {total30d.views}
          </div>
          <div className="mt-1.5 tabular-nums text-xs text-[#9ea4b0]">
            {total30d.sessions} eindeutige Besuche
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.1] bg-[#080b10] p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#9ea4b0]">
            <span>Top-Gerät (30 Tage)</span>
            <Monitor className="h-4 w-4 text-[#C4B0FC]" aria-hidden="true" />
          </div>
          <div className="mt-2 truncate text-xl font-semibold leading-tight text-[#f7f8f8]">
            {topDevice30d && topDevice30d.count > 0
              ? topDevice30d.label
              : 'Noch keine Daten'}
          </div>
          <div className="mt-1.5 tabular-nums text-xs text-[#9ea4b0]">
            {topDevice30d && topDevice30d.count > 0
              ? `${topDevice30d.percent} % aller Aufrufe`
              : 'Wartet auf ersten Besuch'}
          </div>
        </div>
      </div>

      {/* Live Status & Active Visitors Panel */}
      <section
        aria-labelledby="analytics-live-heading"
        data-testid="analytics-live-panel"
        className="rounded-2xl border border-white/[0.1] bg-[#080b10] p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl border"
              style={{
                borderColor:
                  liveSessions.length > 0
                    ? hexToRgba('#7BE0B8', 0.4)
                    : 'rgba(255,255,255,0.1)',
                backgroundColor:
                  liveSessions.length > 0
                    ? hexToRgba('#7BE0B8', 0.12)
                    : 'rgba(255,255,255,0.03)',
              }}
            >
              <Radio
                className={`h-4.5 w-4.5 ${
                  liveSessions.length > 0 ? 'text-[#7BE0B8]' : 'text-[#8a8f98]'
                }`}
                aria-hidden="true"
              />
            </div>
            <div>
              <h3
                id="analytics-live-heading"
                className="font-display text-base sm:text-lg font-semibold text-[#f7f8f8]"
              >
                {liveSessions.length > 0
                  ? `${liveSessions.length === 1 ? '1 Person gerade' : `${liveSessions.length} Personen gerade`} live auf der Seite`
                  : 'Gerade niemand live auf der öffentlichen Website'}
              </h3>
              <p className="text-xs text-[#9ea4b0]">
                Echtzeit-Herzschlag ohne Speicherung personenbezogener Daten · Admin-Ansicht zählt nicht mit
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 text-xs text-[#8a8f98] tabular-nums">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              Live-Abgleich ·{' '}
              {new Intl.DateTimeFormat('de-DE', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              }).format(nowDate)}
            </span>
          </span>
        </div>

        {liveSessions.length > 0 ? (
          <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Active Sessions List */}
            <div className="lg:col-span-7 space-y-2.5">
              <div className="text-xs font-medium text-[#9ea4b0]">
                Aktive Sitzungen im Detail
              </div>
              <div className="divide-y divide-white/[0.06] rounded-xl border border-white/[0.07] bg-[#06080d]">
                {liveSessions.map((sess, idx) => (
                  <div
                    key={sess.sessionId}
                    data-testid={`live-session-row-${idx}`}
                    className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs sm:text-sm"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full bg-[#7BE0B8]"
                        aria-hidden="true"
                      />
                      <DeviceIcon
                        type={sess.deviceType}
                        className="h-4 w-4 shrink-0 text-[#cbd5e1]"
                      />
                      <div className="min-w-0">
                        <span className="font-medium text-[#f7f8f8]">
                          {DEVICE_TYPE_LABELS[sess.deviceType]}
                        </span>
                        <span className="ml-1.5 text-xs text-[#9ea4b0]">
                          · {sess.os} · {sess.browser}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 tabular-nums text-xs">
                      <span className="font-medium text-[#7BE0B8]">
                        {ANALYTICS_SECTION_LABELS[sess.currentSection]}
                      </span>
                      <span className="text-[#8a8f98]">
                        seit {formatDuration(sess.startedAtMs, nowMs)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Live Section Distribution Chart */}
            <div className="lg:col-span-5 space-y-2.5">
              <div className="text-xs font-medium text-[#9ea4b0]">
                Wo schauen Live-Besucher gerade?
              </div>
              <div className="space-y-2.5 rounded-xl border border-white/[0.07] bg-[#06080d] p-3.5">
                {liveSectionBars.map((bar) => (
                  <div key={bar.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#cbd5e1]">{bar.label}</span>
                      <span className="tabular-nums text-[#f7f8f8] font-medium">
                        {bar.count}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-full bg-[#7BE0B8] transition-all duration-300"
                        style={{ width: `${bar.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            <div className="rounded-xl border border-dashed border-white/[0.1] bg-[#06080d] px-4 py-5 text-center text-xs sm:text-sm text-[#9ea4b0]">
              Sobald jemand die Website öffnet (z. B. über den Link oder QR-Code), erscheint hier sofort der grüne Live-Status inklusive Gerät und aktuellem Bereich.
            </div>

            {recentSessions.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-medium text-[#8a8f98]">
                  Kürzlich beendet (letzte 15 Minuten)
                </div>
                <div className="divide-y divide-white/[0.05] rounded-xl border border-white/[0.07] bg-[#06080d]">
                  {recentSessions.slice(0, 5).map((sess) => (
                    <div
                      key={sess.sessionId}
                      className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 text-xs text-[#9ea4b0]"
                    >
                      <span className="flex items-center gap-2">
                        <DeviceIcon
                          type={sess.deviceType}
                          className="h-3.5 w-3.5 text-[#62666d]"
                        />
                        <span>
                          {DEVICE_TYPE_LABELS[sess.deviceType]} · {sess.os} · {sess.browser}
                        </span>
                      </span>
                      <span className="tabular-nums">
                        {ANALYTICS_SECTION_LABELS[sess.currentSection]} ·{' '}
                        {formatRelativeSeconds(sess.lastSeenAtMs, nowMs)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Time-Series Chart: Views over time */}
      <section
        aria-labelledby="analytics-timeline-heading"
        data-testid="analytics-timeline-panel"
        className="rounded-2xl border border-white/[0.1] bg-[#080b10] p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.08] pb-4">
          <div>
            <h3
              id="analytics-timeline-heading"
              className="font-display text-base sm:text-lg font-semibold text-[#f7f8f8]"
            >
              Seitenaufrufe über die Zeit
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-4 text-xs text-[#9ea4b0]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-4 rounded-full bg-[#7BE0B8]" />
                <span>Seitenaufrufe ({seriesTotals.views})</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 border-t-2 border-dashed border-[#93C0FC]" />
                <span>Eindeutige Besuche ({seriesTotals.sessions})</span>
              </span>
              <span className="tabular-nums text-[#cbd5e1]">
                Spitze: {seriesTotals.peak}
              </span>
            </div>
          </div>

          <div
            role="group"
            aria-label="Zeitraum wählen"
            className="inline-flex items-center rounded-xl border border-white/[0.1] bg-[#06080d] p-1"
          >
            {(
              [
                ['24h', '24 Std.'],
                ['7d', '7 Tage'],
                ['30d', '30 Tage'],
              ] as Array<[TimeRange, string]>
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                data-testid={`analytics-range-${val}`}
                onClick={() => setTimeRange(val)}
                className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-medium cursor-pointer transition-colors ${
                  timeRange === val
                    ? 'bg-white/[0.14] text-white font-semibold'
                    : 'text-[#9ea4b0] hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4">
          <TrafficAreaChart series={activeSeries} range={timeRange} />
        </div>
      </section>

      {/* Devices, OS & Browser Breakdown */}
      <section
        aria-labelledby="analytics-devices-heading"
        data-testid="analytics-devices-panel"
        className="rounded-2xl border border-white/[0.1] bg-[#080b10] p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
          <div>
            <h3
              id="analytics-devices-heading"
              className="font-display text-base sm:text-lg font-semibold text-[#f7f8f8]"
            >
              Geräte, Betriebssysteme &amp; Browser
            </h3>
            <p className="mt-0.5 text-xs text-[#9ea4b0]">
              Aufschlüsselung der genutzten Endgeräte ({breakdown.total} erfasste{' '}
              {deviceScope === 'live' ? 'Live-Sitzungen' : 'Aufrufe'})
            </p>
          </div>

          <div
            role="group"
            aria-label="Auswertungszeitraum für Geräte"
            className="inline-flex items-center rounded-xl border border-white/[0.1] bg-[#06080d] p-1"
          >
            {(
              [
                ['30d', '30 Tage'],
                ['today', 'Heute'],
                ['live', 'Jetzt live'],
              ] as Array<[DeviceScope, string]>
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                data-testid={`analytics-device-scope-${val}`}
                onClick={() => setDeviceScope(val)}
                className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-medium cursor-pointer transition-colors ${
                  deviceScope === val
                    ? 'bg-white/[0.14] text-white font-semibold'
                    : 'text-[#9ea4b0] hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Device Type Donut */}
          <div className="rounded-xl border border-white/[0.07] bg-[#06080d] p-4">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#9ea4b0]">
              <Users className="h-3.5 w-3.5 text-[#7BE0B8]" aria-hidden="true" />
              <span>Gerätetyp</span>
            </div>
            <DeviceDonutChart devices={breakdown.devices} total={breakdown.total} />
          </div>

          {/* Operating Systems */}
          <div className="rounded-xl border border-white/[0.07] bg-[#06080d] p-4">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#9ea4b0]">
              <Monitor className="h-3.5 w-3.5 text-[#93C0FC]" aria-hidden="true" />
              <span>Betriebssystem</span>
            </div>
            <HorizontalBreakdownList
              items={breakdown.operatingSystems}
              emptyLabel="Noch keine OS-Daten in diesem Zeitraum"
            />
          </div>

          {/* Browsers */}
          <div className="rounded-xl border border-white/[0.07] bg-[#06080d] p-4">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#9ea4b0]">
              <Globe className="h-3.5 w-3.5 text-[#C4B0FC]" aria-hidden="true" />
              <span>Browser</span>
            </div>
            <HorizontalBreakdownList
              items={breakdown.browsers}
              emptyLabel="Noch keine Browser-Daten in diesem Zeitraum"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
