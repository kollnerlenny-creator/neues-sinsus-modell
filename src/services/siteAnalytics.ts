import {
  collection,
  doc,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '../firebase';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrors';
import {
  ANALYTICS_RECENT_TTL_MS,
  detectDeviceProfile,
  formatBerlinDayKey,
  formatUtcHourKey,
  normalizeAnalyticsSection,
  type AnalyticsSectionId,
  type BrowserType,
  type DailyAnalyticsRecord,
  type DeviceProfile,
  type DeviceType,
  type HourlyAnalyticsRecord,
  type OsType,
  type PresenceSessionRecord,
} from '../utils/siteAnalyticsMath';

const SESSION_ID_KEY = 'sinus_2035_analytics_session_id';
const PRESENCE_CREATED_PREFIX = 'sinus_2035_presence_created_';
const DAY_COUNTED_PREFIX = 'sinus_2035_analytics_day_';
const HOUR_COUNTED_PREFIX = 'sinus_2035_analytics_hour_';

function isValidSessionId(id: string | null): id is string {
  return (
    typeof id === 'string' &&
    id.length >= 8 &&
    id.length <= 64 &&
    /^[a-zA-Z0-9_-]+$/.test(id)
  );
}

export function getOrCreateAnalyticsSessionId(): string {
  if (typeof window !== 'undefined') {
    try {
      const existing = window.sessionStorage.getItem(SESSION_ID_KEY);
      if (isValidSessionId(existing)) return existing;
    } catch {
      // sessionStorage unavailable (private mode edge case)
    }
  }

  let raw = 'vis_';
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    raw += crypto.randomUUID().replace(/-/g, '').slice(0, 24);
  } else {
    raw += `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
  }
  const safeId = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);

  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.setItem(SESSION_ID_KEY, safeId);
    } catch {
      // Ignore storage failures
    }
  }
  return safeId;
}

function getBrowserDeviceProfile(): DeviceProfile {
  if (typeof navigator === 'undefined') {
    return { deviceType: 'desktop', os: 'Sonstige', browser: 'Sonstige' };
  }
  return detectDeviceProfile(
    navigator.userAgent || '',
    navigator.maxTouchPoints || 0,
    typeof window !== 'undefined' ? window.innerWidth : undefined,
  );
}

function claimUniqueSessionFlag(key: string): boolean {
  if (typeof window === 'undefined') return true;
  try {
    if (window.sessionStorage.getItem(key) === '1') {
      return false;
    }
    window.sessionStorage.setItem(key, '1');
    return true;
  } catch {
    return true;
  }
}

function isDocNotFoundError(err: unknown): boolean {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code ?? '')
      : '';
  const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
  return code.includes('not-found') || msg.includes('no document to update');
}

export async function recordPageViewAndStartPresence(
  rawSection = 'einstieg',
): Promise<void> {
  const sessionId = getOrCreateAnalyticsSessionId();
  const profile = getBrowserDeviceProfile();
  const currentSection = normalizeAnalyticsSection(rawSection);
  const now = new Date();
  const dayKey = formatBerlinDayKey(now);
  const hourKey = formatUtcHourKey(now);

  const isUniqueDay = claimUniqueSessionFlag(`${DAY_COUNTED_PREFIX}${dayKey}`);
  const isUniqueHour = claimUniqueSessionFlag(`${HOUR_COUNTED_PREFIX}${hourKey}`);

  const presencePath = `siteAnalyticsPresence/${sessionId}`;
  const presenceRef = doc(db, 'siteAnalyticsPresence', sessionId);
  const createdKey = `${PRESENCE_CREATED_PREFIX}${sessionId}`;
  const wasCreated =
    typeof window !== 'undefined' &&
    (() => {
      try {
        return window.sessionStorage.getItem(createdKey) === '1';
      } catch {
        return false;
      }
    })();

  const writePresence = async () => {
    if (wasCreated) {
      try {
        await updateDoc(presenceRef, {
          active: true,
          deviceType: profile.deviceType,
          os: profile.os,
          browser: profile.browser,
          currentSection,
          lastSeenAt: serverTimestamp(),
        });
        return;
      } catch (err) {
        if (!isDocNotFoundError(err)) {
          handleFirestoreError(err, OperationType.UPDATE, presencePath);
        }
      }
    }

    try {
      await setDoc(presenceRef, {
        sessionId,
        active: true,
        deviceType: profile.deviceType,
        os: profile.os,
        browser: profile.browser,
        currentSection,
        startedAt: serverTimestamp(),
        lastSeenAt: serverTimestamp(),
      });
      if (typeof window !== 'undefined') {
        try {
          window.sessionStorage.setItem(createdKey, '1');
        } catch {
          // Ignore storage failures
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, presencePath);
    }
  };

  const writeDaily = async () => {
    const dailyPath = `siteAnalyticsDaily/${dayKey}`;
    try {
      await setDoc(
        doc(db, 'siteAnalyticsDaily', dayKey),
        {
          dayKey,
          views: increment(1),
          uniqueSessions: increment(isUniqueDay ? 1 : 0),
          desktop: increment(profile.deviceType === 'desktop' ? 1 : 0),
          mobile: increment(profile.deviceType === 'mobile' ? 1 : 0),
          tablet: increment(profile.deviceType === 'tablet' ? 1 : 0),
          osWindows: increment(profile.os === 'Windows' ? 1 : 0),
          osMac: increment(profile.os === 'macOS' ? 1 : 0),
          osIos: increment(profile.os === 'iOS' ? 1 : 0),
          osAndroid: increment(profile.os === 'Android' ? 1 : 0),
          osLinux: increment(profile.os === 'Linux' ? 1 : 0),
          osOther: increment(profile.os === 'Sonstige' ? 1 : 0),
          browserChrome: increment(profile.browser === 'Chrome' ? 1 : 0),
          browserSafari: increment(profile.browser === 'Safari' ? 1 : 0),
          browserFirefox: increment(profile.browser === 'Firefox' ? 1 : 0),
          browserEdge: increment(profile.browser === 'Edge' ? 1 : 0),
          browserOther: increment(profile.browser === 'Sonstige' ? 1 : 0),
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, dailyPath);
    }
  };

  const writeHourly = async () => {
    const hourlyPath = `siteAnalyticsHourly/${hourKey}`;
    try {
      await setDoc(
        doc(db, 'siteAnalyticsHourly', hourKey),
        {
          hourKey,
          views: increment(1),
          uniqueSessions: increment(isUniqueHour ? 1 : 0),
          desktop: increment(profile.deviceType === 'desktop' ? 1 : 0),
          mobile: increment(profile.deviceType === 'mobile' ? 1 : 0),
          tablet: increment(profile.deviceType === 'tablet' ? 1 : 0),
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, hourlyPath);
    }
  };

  await Promise.all([writePresence(), writeDaily(), writeHourly()]);
}

export async function updateVisitorPresenceHeartbeat(
  active: boolean,
  rawSection = 'einstieg',
): Promise<void> {
  const sessionId = getOrCreateAnalyticsSessionId();
  const profile = getBrowserDeviceProfile();
  const currentSection = normalizeAnalyticsSection(rawSection);
  const presencePath = `siteAnalyticsPresence/${sessionId}`;
  const presenceRef = doc(db, 'siteAnalyticsPresence', sessionId);

  try {
    await updateDoc(presenceRef, {
      active,
      deviceType: profile.deviceType,
      os: profile.os,
      browser: profile.browser,
      currentSection,
      lastSeenAt: serverTimestamp(),
    });
  } catch (err) {
    if (active && isDocNotFoundError(err)) {
      try {
        await setDoc(presenceRef, {
          sessionId,
          active: true,
          deviceType: profile.deviceType,
          os: profile.os,
          browser: profile.browser,
          currentSection,
          startedAt: serverTimestamp(),
          lastSeenAt: serverTimestamp(),
        });
        return;
      } catch (createErr) {
        handleFirestoreError(createErr, OperationType.CREATE, presencePath);
      }
    }
    if (!isDocNotFoundError(err)) {
      handleFirestoreError(err, OperationType.UPDATE, presencePath);
    }
  }
}

export interface AdminAnalyticsSnapshot {
  presenceSessions: PresenceSessionRecord[];
  dailyRecords: DailyAnalyticsRecord[];
  hourlyRecords: HourlyAnalyticsRecord[];
  loaded: boolean;
  error: string | null;
}

function toMs(val: unknown): number {
  if (val && typeof (val as { toMillis?: () => number }).toMillis === 'function') {
    return (val as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

export function subscribeToAdminAnalytics(
  onUpdate: (data: AdminAnalyticsSnapshot) => void,
): () => void {
  let presenceSessions: PresenceSessionRecord[] = [];
  let dailyRecords: DailyAnalyticsRecord[] = [];
  let hourlyRecords: HourlyAnalyticsRecord[] = [];
  let presenceReady = false;
  let dailyReady = false;
  let hourlyReady = false;
  let errorMsg: string | null = null;

  const emit = () => {
    onUpdate({
      presenceSessions,
      dailyRecords,
      hourlyRecords,
      loaded: presenceReady && dailyReady && hourlyReady,
      error: errorMsg,
    });
  };

  const recentCutoff = Timestamp.fromMillis(Date.now() - ANALYTICS_RECENT_TTL_MS);
  const presenceQ = query(
    collection(db, 'siteAnalyticsPresence'),
    where('lastSeenAt', '>=', recentCutoff),
    orderBy('lastSeenAt', 'desc'),
    limit(80),
  );

  const startDay = formatBerlinDayKey(new Date(Date.now() - 32 * 86_400_000));
  const dailyQ = query(
    collection(db, 'siteAnalyticsDaily'),
    where('dayKey', '>=', startDay),
    orderBy('dayKey', 'asc'),
    limit(35),
  );

  const startHour = formatUtcHourKey(new Date(Date.now() - 26 * 3_600_000));
  const hourlyQ = query(
    collection(db, 'siteAnalyticsHourly'),
    where('hourKey', '>=', startHour),
    orderBy('hourKey', 'asc'),
    limit(30),
  );

  const unsubPresence = onSnapshot(
    presenceQ,
    (snap) => {
      const next: PresenceSessionRecord[] = [];
      snap.forEach((d) => {
        const raw = d.data();
        next.push({
          sessionId: String(raw.sessionId || d.id),
          active: Boolean(raw.active),
          deviceType: (raw.deviceType as DeviceType) || 'desktop',
          os: (raw.os as OsType) || 'Sonstige',
          browser: (raw.browser as BrowserType) || 'Sonstige',
          currentSection: normalizeAnalyticsSection(String(raw.currentSection || 'einstieg')),
          startedAtMs: toMs(raw.startedAt),
          lastSeenAtMs: toMs(raw.lastSeenAt),
        });
      });
      presenceSessions = next;
      presenceReady = true;
      errorMsg = null;
      emit();
    },
    (err) => {
      errorMsg = 'Live-Präsenz konnte nicht geladen werden.';
      presenceReady = true;
      emit();
      handleFirestoreError(err, OperationType.LIST, 'siteAnalyticsPresence');
    },
  );

  const unsubDaily = onSnapshot(
    dailyQ,
    (snap) => {
      const next: DailyAnalyticsRecord[] = [];
      snap.forEach((d) => {
        const raw = d.data();
        next.push({
          dayKey: String(raw.dayKey || d.id),
          views: Number(raw.views ?? 0),
          uniqueSessions: Number(raw.uniqueSessions ?? 0),
          desktop: Number(raw.desktop ?? 0),
          mobile: Number(raw.mobile ?? 0),
          tablet: Number(raw.tablet ?? 0),
          osWindows: Number(raw.osWindows ?? 0),
          osMac: Number(raw.osMac ?? 0),
          osIos: Number(raw.osIos ?? 0),
          osAndroid: Number(raw.osAndroid ?? 0),
          osLinux: Number(raw.osLinux ?? 0),
          osOther: Number(raw.osOther ?? 0),
          browserChrome: Number(raw.browserChrome ?? 0),
          browserSafari: Number(raw.browserSafari ?? 0),
          browserFirefox: Number(raw.browserFirefox ?? 0),
          browserEdge: Number(raw.browserEdge ?? 0),
          browserOther: Number(raw.browserOther ?? 0),
        });
      });
      dailyRecords = next;
      dailyReady = true;
      emit();
    },
    (err) => {
      errorMsg = 'Tagesstatistik konnte nicht geladen werden.';
      dailyReady = true;
      emit();
      handleFirestoreError(err, OperationType.LIST, 'siteAnalyticsDaily');
    },
  );

  const unsubHourly = onSnapshot(
    hourlyQ,
    (snap) => {
      const next: HourlyAnalyticsRecord[] = [];
      snap.forEach((d) => {
        const raw = d.data();
        next.push({
          hourKey: String(raw.hourKey || d.id),
          views: Number(raw.views ?? 0),
          uniqueSessions: Number(raw.uniqueSessions ?? 0),
          desktop: Number(raw.desktop ?? 0),
          mobile: Number(raw.mobile ?? 0),
          tablet: Number(raw.tablet ?? 0),
        });
      });
      hourlyRecords = next;
      hourlyReady = true;
      emit();
    },
    (err) => {
      errorMsg = 'Stundenstatistik konnte nicht geladen werden.';
      hourlyReady = true;
      emit();
      handleFirestoreError(err, OperationType.LIST, 'siteAnalyticsHourly');
    },
  );

  return () => {
    unsubPresence();
    unsubDaily();
    unsubHourly();
  };
}
