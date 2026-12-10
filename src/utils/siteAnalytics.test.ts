import assert from 'node:assert/strict';
import test from 'node:test';
import {
  aggregateDeviceBreakdowns,
  buildContinuousDailySeries,
  buildContinuousHourlySeries,
  detectDeviceProfile,
  formatBerlinDayKey,
  formatUtcHourKey,
  partitionPresenceSessions,
  type DailyAnalyticsRecord,
  type HourlyAnalyticsRecord,
  type PresenceSessionRecord,
} from './siteAnalyticsMath.ts';

test('detectDeviceProfile accurately classifies desktop, mobile, and tablet user agents', () => {
  const iphone = detectDeviceProfile(
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
    5,
    390,
  );
  assert.deepEqual(iphone, { deviceType: 'mobile', os: 'iOS', browser: 'Safari' });

  const ipadTouchMac = detectDeviceProfile(
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15',
    5,
    1024,
  );
  assert.deepEqual(ipadTouchMac, { deviceType: 'tablet', os: 'iOS', browser: 'Safari' });

  const windowsEdge = detectDeviceProfile(
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0',
    0,
    1440,
  );
  assert.deepEqual(windowsEdge, { deviceType: 'desktop', os: 'Windows', browser: 'Edge' });

  const androidChrome = detectDeviceProfile(
    'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36',
    5,
    412,
  );
  assert.deepEqual(androidChrome, { deviceType: 'mobile', os: 'Android', browser: 'Chrome' });

  const linuxFirefox = detectDeviceProfile(
    'Mozilla/5.0 (X11; Linux x86_64; rv:132.0) Gecko/20100101 Firefox/132.0',
    0,
    1280,
  );
  assert.deepEqual(linuxFirefox, { deviceType: 'desktop', os: 'Linux', browser: 'Firefox' });
});

test('buildContinuousHourlySeries and buildContinuousDailySeries fill empty intervals cleanly', () => {
  const now = new Date('2026-12-10T10:30:00.000Z');
  const todayKey = formatBerlinDayKey(now);
  const currentHourKey = formatUtcHourKey(now);

  const hourlyRecords: HourlyAnalyticsRecord[] = [
    {
      hourKey: currentHourKey,
      views: 12,
      uniqueSessions: 7,
      desktop: 5,
      mobile: 6,
      tablet: 1,
    },
  ];
  const hourlySeries = buildContinuousHourlySeries(hourlyRecords, now, 24);
  assert.equal(hourlySeries.length, 24);
  assert.equal(hourlySeries[23].key, currentHourKey);
  assert.equal(hourlySeries[23].views, 12);
  assert.equal(hourlySeries[0].views, 0);

  const dailyRecords: DailyAnalyticsRecord[] = [
    {
      dayKey: todayKey,
      views: 40,
      uniqueSessions: 25,
      desktop: 15,
      mobile: 22,
      tablet: 3,
      osWindows: 10,
      osMac: 5,
      osIos: 14,
      osAndroid: 11,
      osLinux: 0,
      osOther: 0,
      browserChrome: 20,
      browserSafari: 14,
      browserFirefox: 4,
      browserEdge: 2,
      browserOther: 0,
    },
  ];
  const dailySeries = buildContinuousDailySeries(dailyRecords, now, 30);
  assert.equal(dailySeries.length, 30);
  assert.equal(dailySeries[29].key, todayKey);
  assert.equal(dailySeries[29].views, 40);
  assert.equal(dailySeries[15].views, 0);
});

test('partitionPresenceSessions separates live vs recently left vs expired sessions', () => {
  const nowMs = 1_765_360_000_000;
  const sessions: PresenceSessionRecord[] = [
    {
      sessionId: 'sess_live_1',
      active: true,
      deviceType: 'mobile',
      os: 'iOS',
      browser: 'Safari',
      currentSection: 'selbsttest',
      startedAtMs: nowMs - 60_000,
      lastSeenAtMs: nowMs - 20_000,
    },
    {
      sessionId: 'sess_closed_1',
      active: false,
      deviceType: 'desktop',
      os: 'Windows',
      browser: 'Chrome',
      currentSection: 'modell-3d',
      startedAtMs: nowMs - 300_000,
      lastSeenAtMs: nowMs - 180_000,
    },
    {
      sessionId: 'sess_expired_1',
      active: true,
      deviceType: 'tablet',
      os: 'iOS',
      browser: 'Safari',
      currentSection: 'einstieg',
      startedAtMs: nowMs - 3_600_000,
      lastSeenAtMs: nowMs - 2_000_000,
    },
  ];

  const { liveSessions, recentSessions } = partitionPresenceSessions(sessions, nowMs);
  assert.equal(liveSessions.length, 1);
  assert.equal(liveSessions[0].sessionId, 'sess_live_1');
  assert.equal(recentSessions.length, 1);
  assert.equal(recentSessions[0].sessionId, 'sess_closed_1');
});

test('aggregateDeviceBreakdowns computes exact shares for 30d, today, and live scopes', () => {
  const now = new Date('2026-12-10T10:30:00.000Z');
  const todayKey = formatBerlinDayKey(now);
  const dailyRecords: DailyAnalyticsRecord[] = [
    {
      dayKey: todayKey,
      views: 20,
      uniqueSessions: 12,
      desktop: 8,
      mobile: 10,
      tablet: 2,
      osWindows: 6,
      osMac: 2,
      osIos: 7,
      osAndroid: 5,
      osLinux: 0,
      osOther: 0,
      browserChrome: 11,
      browserSafari: 7,
      browserFirefox: 1,
      browserEdge: 1,
      browserOther: 0,
    },
    {
      dayKey: '2026-12-09',
      views: 30,
      uniqueSessions: 20,
      desktop: 20,
      mobile: 10,
      tablet: 0,
      osWindows: 14,
      osMac: 6,
      osIos: 5,
      osAndroid: 5,
      osLinux: 0,
      osOther: 0,
      browserChrome: 18,
      browserSafari: 5,
      browserFirefox: 4,
      browserEdge: 3,
      browserOther: 0,
    },
  ];
  const liveSessions: PresenceSessionRecord[] = [
    {
      sessionId: 'sess_123456',
      active: true,
      deviceType: 'desktop',
      os: 'macOS',
      browser: 'Chrome',
      currentSection: 'modell-3d',
      startedAtMs: now.getTime() - 10_000,
      lastSeenAtMs: now.getTime() - 5_000,
    },
  ];

  const all30 = aggregateDeviceBreakdowns(dailyRecords, liveSessions, '30d', now);
  assert.equal(all30.total, 50);
  assert.equal(all30.devices[0].count, 28); // desktop
  assert.equal(all30.devices[0].percent, 56);

  const todayOnly = aggregateDeviceBreakdowns(dailyRecords, liveSessions, 'today', now);
  assert.equal(todayOnly.total, 20);
  assert.equal(todayOnly.devices[1].count, 10); // mobile

  const liveOnly = aggregateDeviceBreakdowns(dailyRecords, liveSessions, 'live', now);
  assert.equal(liveOnly.total, 1);
  assert.equal(liveOnly.operatingSystems[0].key, 'macOS');
});
