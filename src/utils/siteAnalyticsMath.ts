export type DeviceType = 'desktop' | 'mobile' | 'tablet';
export type OsType = 'Windows' | 'macOS' | 'iOS' | 'Android' | 'Linux' | 'Sonstige';
export type BrowserType = 'Chrome' | 'Safari' | 'Firefox' | 'Edge' | 'Sonstige';
export type AnalyticsSectionId =
  | 'einstieg'
  | 'aufspaltung'
  | 'modell-3d'
  | 'transformation'
  | 'selbsttest';

export interface DeviceProfile {
  deviceType: DeviceType;
  os: OsType;
  browser: BrowserType;
}

export interface PresenceSessionRecord {
  sessionId: string;
  active: boolean;
  deviceType: DeviceType;
  os: OsType;
  browser: BrowserType;
  currentSection: AnalyticsSectionId;
  startedAtMs: number;
  lastSeenAtMs: number;
}

export interface DailyAnalyticsRecord {
  dayKey: string;
  views: number;
  uniqueSessions: number;
  desktop: number;
  mobile: number;
  tablet: number;
  osWindows: number;
  osMac: number;
  osIos: number;
  osAndroid: number;
  osLinux: number;
  osOther: number;
  browserChrome: number;
  browserSafari: number;
  browserFirefox: number;
  browserEdge: number;
  browserOther: number;
}

export interface HourlyAnalyticsRecord {
  hourKey: string;
  views: number;
  uniqueSessions: number;
  desktop: number;
  mobile: number;
  tablet: number;
}

export interface TimeSeriesPoint {
  key: string;
  label: string;
  fullLabel: string;
  views: number;
  uniqueSessions: number;
  desktop: number;
  mobile: number;
  tablet: number;
}

export interface BreakdownItem {
  key: string;
  label: string;
  count: number;
  percent: number;
  color: string;
}

export const ANALYTICS_LIVE_TTL_MS = 110_000;
export const ANALYTICS_RECENT_TTL_MS = 15 * 60_000;

export const ANALYTICS_SECTION_LABELS: Record<AnalyticsSectionId, string> = {
  einstieg: 'Einstieg & Überblick',
  aufspaltung: 'Aufspaltung & Prozente',
  'modell-3d': '3D-Modell',
  transformation: 'Von 2D zu 3D',
  selbsttest: 'Milieu-Selbsttest',
};

export const DEVICE_TYPE_LABELS: Record<DeviceType, string> = {
  desktop: 'Desktop / Laptop',
  mobile: 'Smartphone',
  tablet: 'Tablet',
};

export function normalizeAnalyticsSection(rawHrefOrId: string): AnalyticsSectionId {
  const cleaned = rawHrefOrId.replace(/^#/, '').trim();
  if (
    cleaned === 'einstieg' ||
    cleaned === 'aufspaltung' ||
    cleaned === 'modell-3d' ||
    cleaned === 'transformation' ||
    cleaned === 'selbsttest'
  ) {
    return cleaned;
  }
  return 'einstieg';
}

export function detectDeviceProfile(
  userAgent: string,
  maxTouchPoints = 0,
  viewportWidth?: number,
): DeviceProfile {
  const ua = userAgent || '';

  const isIPadUa = /\biPad\b/i.test(ua);
  const isIPadOsMac = /\bMacintosh\b/i.test(ua) && maxTouchPoints > 1;
  const isIPhoneOrPod = /\b(iPhone|iPod)\b/i.test(ua);
  const isAndroid = /\bAndroid\b/i.test(ua);
  const isAndroidMobile = isAndroid && /\bMobile\b/i.test(ua);
  const isAndroidTablet = isAndroid && !/\bMobile\b/i.test(ua);
  const isOtherTablet = /\b(Tablet|PlayBook|Silk)\b/i.test(ua);
  const isOtherMobile =
    /\b(Mobile|Windows Phone|webOS|BlackBerry|Opera Mini|IEMobile)\b/i.test(ua);

  let deviceType: DeviceType = 'desktop';
  if (isIPadUa || isIPadOsMac || isAndroidTablet || isOtherTablet) {
    deviceType = 'tablet';
  } else if (isIPhoneOrPod || isAndroidMobile || isOtherMobile) {
    deviceType = 'mobile';
  } else if (
    typeof viewportWidth === 'number' &&
    viewportWidth > 0 &&
    viewportWidth < 640 &&
    maxTouchPoints > 0
  ) {
    deviceType = 'mobile';
  }

  let os: OsType = 'Sonstige';
  if (isIPhoneOrPod || isIPadUa || isIPadOsMac) {
    os = 'iOS';
  } else if (isAndroid) {
    os = 'Android';
  } else if (/\bWindows\b/i.test(ua)) {
    os = 'Windows';
  } else if (/\b(Mac OS X|Macintosh)\b/i.test(ua)) {
    os = 'macOS';
  } else if (/\b(Linux|CrOS|X11)\b/i.test(ua)) {
    os = 'Linux';
  }

  let browser: BrowserType = 'Sonstige';
  if (/\b(Edg|EdgA|EdgiOS)\//i.test(ua)) {
    browser = 'Edge';
  } else if (/\b(Firefox|FxiOS)\//i.test(ua)) {
    browser = 'Firefox';
  } else if (/\b(Chrome|CriOS)\//i.test(ua) && !/\bOPR\//i.test(ua)) {
    browser = 'Chrome';
  } else if (/\bSafari\//i.test(ua) && !/\b(Chrome|CriOS|OPR|Edg)\//i.test(ua)) {
    browser = 'Safari';
  }

  return { deviceType, os, browser };
}

export function formatBerlinDayKey(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Berlin',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const year = parts.find((p) => p.type === 'year')?.value ?? '1970';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${year}-${month}-${day}`;
}

export function formatUtcHourKey(date: Date = new Date()): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  const h = String(date.getUTCHours()).padStart(2, '0');
  return `${y}-${m}-${d}-${h}`;
}

export function parseUtcHourKeyToDate(hourKey: string): Date {
  const [y, m, d, h] = hourKey.split('-').map(Number);
  return new Date(Date.UTC(y || 1970, (m || 1) - 1, d || 1, h || 0, 0, 0, 0));
}

export function buildContinuousHourlySeries(
  records: HourlyAnalyticsRecord[],
  now: Date = new Date(),
  hoursCount = 24,
): TimeSeriesPoint[] {
  const byKey = new Map<string, HourlyAnalyticsRecord>();
  for (const r of records) {
    byKey.set(r.hourKey, r);
  }

  const endHourUtc = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
    now.getUTCHours(),
    0,
    0,
    0,
  );

  const shortHourFmt = new Intl.DateTimeFormat('de-DE', {
    timeZone: 'Europe/Berlin',
    hour: '2-digit',
    minute: '2-digit',
  });
  const fullHourFmt = new Intl.DateTimeFormat('de-DE', {
    timeZone: 'Europe/Berlin',
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

  const out: TimeSeriesPoint[] = [];
  for (let i = hoursCount - 1; i >= 0; i--) {
    const slotDate = new Date(endHourUtc - i * 3_600_000);
    const key = formatUtcHourKey(slotDate);
    const rec = byKey.get(key);
    out.push({
      key,
      label: shortHourFmt.format(slotDate),
      fullLabel: `${fullHourFmt.format(slotDate)} Uhr`,
      views: rec?.views ?? 0,
      uniqueSessions: rec?.uniqueSessions ?? 0,
      desktop: rec?.desktop ?? 0,
      mobile: rec?.mobile ?? 0,
      tablet: rec?.tablet ?? 0,
    });
  }
  return out;
}

export function buildContinuousDailySeries(
  records: DailyAnalyticsRecord[],
  now: Date = new Date(),
  daysCount = 30,
): TimeSeriesPoint[] {
  const byKey = new Map<string, DailyAnalyticsRecord>();
  for (const r of records) {
    byKey.set(r.dayKey, r);
  }

  const todayKey = formatBerlinDayKey(now);
  const [ty, tm, td] = todayKey.split('-').map(Number);
  const anchorNoonUtc = Date.UTC(ty, tm - 1, td, 12, 0, 0, 0);

  const shortDayFmt = new Intl.DateTimeFormat('de-DE', {
    timeZone: 'Europe/Berlin',
    day: '2-digit',
    month: '2-digit',
  });
  const fullDayFmt = new Intl.DateTimeFormat('de-DE', {
    timeZone: 'Europe/Berlin',
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  const out: TimeSeriesPoint[] = [];
  for (let i = daysCount - 1; i >= 0; i--) {
    const slotDate = new Date(anchorNoonUtc - i * 86_400_000);
    const key = formatBerlinDayKey(slotDate);
    const rec = byKey.get(key);
    out.push({
      key,
      label: shortDayFmt.format(slotDate),
      fullLabel: fullDayFmt.format(slotDate),
      views: rec?.views ?? 0,
      uniqueSessions: rec?.uniqueSessions ?? 0,
      desktop: rec?.desktop ?? 0,
      mobile: rec?.mobile ?? 0,
      tablet: rec?.tablet ?? 0,
    });
  }
  return out;
}

export function partitionPresenceSessions(
  sessions: PresenceSessionRecord[],
  nowMs: number = Date.now(),
): {
  liveSessions: PresenceSessionRecord[];
  recentSessions: PresenceSessionRecord[];
} {
  const sorted = [...sessions].sort((a, b) => b.lastSeenAtMs - a.lastSeenAtMs);
  const liveSessions: PresenceSessionRecord[] = [];
  const recentSessions: PresenceSessionRecord[] = [];

  for (const s of sorted) {
    const ageMs = Math.max(0, nowMs - s.lastSeenAtMs);
    if (s.active && ageMs <= ANALYTICS_LIVE_TTL_MS) {
      liveSessions.push(s);
    } else if (ageMs <= ANALYTICS_RECENT_TTL_MS) {
      recentSessions.push(s);
    }
  }

  return { liveSessions, recentSessions };
}

function toBreakdownList(
  entries: Array<{ key: string; label: string; count: number; color: string }>,
  keepZeroOrder = false,
): BreakdownItem[] {
  const total = entries.reduce((sum, e) => sum + e.count, 0);
  const filtered = keepZeroOrder
    ? entries
    : entries.filter((e) => e.count > 0);
  const sorted = keepZeroOrder
    ? filtered
    : [...filtered].sort((a, b) => b.count - a.count);

  return sorted.map((e) => ({
    ...e,
    percent: total > 0 ? Math.round((e.count / total) * 100) : 0,
  }));
}

export function aggregateDeviceBreakdowns(
  dailyRecords: DailyAnalyticsRecord[],
  liveSessions: PresenceSessionRecord[],
  scope: '30d' | 'today' | 'live',
  now: Date = new Date(),
): {
  total: number;
  devices: BreakdownItem[];
  operatingSystems: BreakdownItem[];
  browsers: BreakdownItem[];
} {
  if (scope === 'live') {
    const devCounts = { desktop: 0, mobile: 0, tablet: 0 };
    const osCounts: Record<OsType, number> = {
      Windows: 0,
      macOS: 0,
      iOS: 0,
      Android: 0,
      Linux: 0,
      Sonstige: 0,
    };
    const browserCounts: Record<BrowserType, number> = {
      Chrome: 0,
      Safari: 0,
      Firefox: 0,
      Edge: 0,
      Sonstige: 0,
    };

    for (const s of liveSessions) {
      devCounts[s.deviceType]++;
      osCounts[s.os]++;
      browserCounts[s.browser]++;
    }

    return {
      total: liveSessions.length,
      devices: toBreakdownList(
        [
          { key: 'desktop', label: 'Desktop / Laptop', count: devCounts.desktop, color: '#7BE0B8' },
          { key: 'mobile', label: 'Smartphone', count: devCounts.mobile, color: '#93C0FC' },
          { key: 'tablet', label: 'Tablet', count: devCounts.tablet, color: '#C4B0FC' },
        ],
        true,
      ),
      operatingSystems: toBreakdownList([
        { key: 'Windows', label: 'Windows', count: osCounts.Windows, color: '#93C0FC' },
        { key: 'macOS', label: 'macOS', count: osCounts.macOS, color: '#e2e8f0' },
        { key: 'iOS', label: 'iOS / iPadOS', count: osCounts.iOS, color: '#C4B0FC' },
        { key: 'Android', label: 'Android', count: osCounts.Android, color: '#7BE0B8' },
        { key: 'Linux', label: 'Linux', count: osCounts.Linux, color: '#F8D07A' },
        { key: 'Sonstige', label: 'Sonstige', count: osCounts.Sonstige, color: '#9ea4b0' },
      ]),
      browsers: toBreakdownList([
        { key: 'Chrome', label: 'Chrome', count: browserCounts.Chrome, color: '#7BE0B8' },
        { key: 'Safari', label: 'Safari', count: browserCounts.Safari, color: '#93C0FC' },
        { key: 'Firefox', label: 'Firefox', count: browserCounts.Firefox, color: '#F8D07A' },
        { key: 'Edge', label: 'Edge', count: browserCounts.Edge, color: '#C4B0FC' },
        { key: 'Sonstige', label: 'Sonstige', count: browserCounts.Sonstige, color: '#9ea4b0' },
      ]),
    };
  }

  const todayKey = formatBerlinDayKey(now);
  const rows =
    scope === 'today'
      ? dailyRecords.filter((r) => r.dayKey === todayKey)
      : dailyRecords;

  const sums = rows.reduce(
    (acc, r) => ({
      views: acc.views + r.views,
      desktop: acc.desktop + r.desktop,
      mobile: acc.mobile + r.mobile,
      tablet: acc.tablet + r.tablet,
      osWindows: acc.osWindows + r.osWindows,
      osMac: acc.osMac + r.osMac,
      osIos: acc.osIos + r.osIos,
      osAndroid: acc.osAndroid + r.osAndroid,
      osLinux: acc.osLinux + r.osLinux,
      osOther: acc.osOther + r.osOther,
      browserChrome: acc.browserChrome + r.browserChrome,
      browserSafari: acc.browserSafari + r.browserSafari,
      browserFirefox: acc.browserFirefox + r.browserFirefox,
      browserEdge: acc.browserEdge + r.browserEdge,
      browserOther: acc.browserOther + r.browserOther,
    }),
    {
      views: 0,
      desktop: 0,
      mobile: 0,
      tablet: 0,
      osWindows: 0,
      osMac: 0,
      osIos: 0,
      osAndroid: 0,
      osLinux: 0,
      osOther: 0,
      browserChrome: 0,
      browserSafari: 0,
      browserFirefox: 0,
      browserEdge: 0,
      browserOther: 0,
    },
  );

  return {
    total: sums.views,
    devices: toBreakdownList(
      [
        { key: 'desktop', label: 'Desktop / Laptop', count: sums.desktop, color: '#7BE0B8' },
        { key: 'mobile', label: 'Smartphone', count: sums.mobile, color: '#93C0FC' },
        { key: 'tablet', label: 'Tablet', count: sums.tablet, color: '#C4B0FC' },
      ],
      true,
    ),
    operatingSystems: toBreakdownList([
      { key: 'Windows', label: 'Windows', count: sums.osWindows, color: '#93C0FC' },
      { key: 'macOS', label: 'macOS', count: sums.osMac, color: '#e2e8f0' },
      { key: 'iOS', label: 'iOS / iPadOS', count: sums.osIos, color: '#C4B0FC' },
      { key: 'Android', label: 'Android', count: sums.osAndroid, color: '#7BE0B8' },
      { key: 'Linux', label: 'Linux', count: sums.osLinux, color: '#F8D07A' },
      { key: 'Sonstige', label: 'Sonstige', count: sums.osOther, color: '#9ea4b0' },
    ]),
    browsers: toBreakdownList([
      { key: 'Chrome', label: 'Chrome', count: sums.browserChrome, color: '#7BE0B8' },
      { key: 'Safari', label: 'Safari', count: sums.browserSafari, color: '#93C0FC' },
      { key: 'Firefox', label: 'Firefox', count: sums.browserFirefox, color: '#F8D07A' },
      { key: 'Edge', label: 'Edge', count: sums.browserEdge, color: '#C4B0FC' },
      { key: 'Sonstige', label: 'Sonstige', count: sums.browserOther, color: '#9ea4b0' },
    ]),
  };
}
