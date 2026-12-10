import {
  AlertTriangle,
  BarChart3,
  Check,
  Globe,
  Layers,
  RefreshCw,
  Replace,
  RotateCcw,
  Save,
  Settings,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSiteContent } from '../context/ContentContext';
import type { MilieuId } from '../data/milieus';
import type { ContentSectionId } from '../data/siteContentDefaults';
import type { AdminAnalyticsSnapshot } from '../services/siteAnalytics';
import { hexToRgba, toPastelHex } from '../utils/pastelColor';
import { partitionPresenceSessions } from '../utils/siteAnalyticsMath';
import {
  countGlobalTextMatches,
  repairCorruptedSiteContent,
  replaceTextGlobally,
} from '../utils/siteGlobalSync';
import { AdminAnalyticsDashboard } from './AdminAnalyticsDashboard';

export type SettingsTab = 'analytics' | 'milieus' | 'general' | 'replace_reset';

interface AdminSettingsModalProps {
  open: boolean;
  initialTab?: SettingsTab;
  analytics: AdminAnalyticsSnapshot;
  onClose: () => void;
}

type MilieuGroupTab = '2035' | '2026';

const SECTION_LABELS: Record<ContentSectionId, string> = {
  meta: 'Navigation, Hero & Allgemeine Texte',
  milieus_2035: '6 Gruppen (2035)',
  milieus_2026: '10 Bekannte Gruppen (2026)',
  axes_rifts: '3D-Achsen & Gräben',
  transformation: '2D → 3D Erklärung',
  distribution: 'Verteilung, Diagramm & Gründe',
  self_test: 'Milieu-Selbsttest & Fragen',
};

interface CommittedTextInputProps {
  id?: string;
  value: string;
  onCommit: (nextValue: string) => void;
  className?: string;
  'data-testid'?: string;
  'aria-label'?: string;
}

function CommittedTextInput({
  id,
  value,
  onCommit,
  className,
  'data-testid': dataTestId,
  'aria-label': ariaLabel,
}: CommittedTextInputProps) {
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const commitIfChanged = () => {
    const trimmed = localValue.trim();
    if (!trimmed) {
      setLocalValue(value);
      return;
    }
    if (trimmed !== value) {
      onCommit(trimmed);
    } else if (localValue !== value) {
      setLocalValue(value);
    }
  };

  return (
    <input
      id={id}
      type="text"
      value={localValue}
      data-testid={dataTestId}
      aria-label={ariaLabel}
      onChange={(e) => setLocalValue(e.target.value)}
      onBlur={commitIfChanged}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          e.currentTarget.blur();
        } else if (e.key === 'Escape' && localValue !== value) {
          e.stopPropagation();
          setLocalValue(value);
          e.currentTarget.blur();
        }
      }}
      className={className}
    />
  );
}

export function AdminSettingsModal({
  open,
  initialTab = 'milieus',
  analytics,
  onClose,
}: AdminSettingsModalProps) {
  const {
    draft,
    dirtyMap,
    dirtyCount,
    rulesMissingWarning,
    saveBusy,
    saveStatus,
    updateSectionDraft,
    applyGlobalDraftTransform,
    updateMilieu2035Field,
    updateMilieu2026Field,
    saveAllDirtySections,
    discardDraftChanges,
    resetSection,
    resetAllSections,
    refreshRulesStatus,
  } = useSiteContent();

  const [activeTab, setActiveTab] = useState<SettingsTab>(initialTab);
  const [milieuGroup, setMilieuGroup] = useState<MilieuGroupTab>('2035');
  const [tabClockMs, setTabClockMs] = useState<number>(() => Date.now());

  // Global search & replace state
  const [searchTerm, setSearchTerm] = useState('');
  const [replaceTerm, setReplaceTerm] = useState('');
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [replaceFeedback, setReplaceFeedback] = useState<string | null>(null);
  const [repairFeedback, setRepairFeedback] = useState<string | null>(null);

  // Two-step confirmation states (no window.confirm / window.alert)
  const [confirmResetAll, setConfirmResetAll] = useState(false);
  const [confirmResetSection, setConfirmResetSection] =
    useState<ContentSectionId | null>(null);
  const [resetBusy, setResetBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (open && initialTab) {
      setActiveTab(initialTab);
    }
  }, [open, initialTab]);

  useEffect(() => {
    if (!open) return;
    setTabClockMs(Date.now());
    const timerId = window.setInterval(() => setTabClockMs(Date.now()), 15_000);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearInterval(timerId);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const liveVisitorCount = useMemo(
    () =>
      partitionPresenceSessions(analytics.presenceSessions, tabClockMs)
        .liveSessions.length,
    [analytics.presenceSessions, tabClockMs],
  );

  const matchStats = useMemo(
    () => countGlobalTextMatches(draft, searchTerm, caseSensitive),
    [draft, searchTerm, caseSensitive],
  );

  const total2035Share = useMemo(
    () =>
      Math.round(
        draft.milieus_2035.milieus.reduce((s, m) => s + m.share2035, 0) * 10,
      ) / 10,
    [draft.milieus_2035.milieus],
  );

  const total2026Share = useMemo(
    () =>
      Math.round(
        draft.milieus_2026.classicMilieus.reduce((s, m) => s + m.share2026, 0) *
          10,
      ) / 10,
    [draft.milieus_2026.classicMilieus],
  );

  if (!open) return null;

  const handleGlobalReplace = () => {
    if (!searchTerm.trim() || matchStats.totalMatches === 0) return;
    let replaced = 0;
    let sectionCount = 0;
    applyGlobalDraftTransform((prev) => {
      const res = replaceTextGlobally(
        prev,
        searchTerm,
        replaceTerm,
        caseSensitive,
      );
      replaced = res.occurrenceCount;
      sectionCount = res.changedSections.length;
      return {
        nextState: res.nextState,
        changedSections: res.changedSections,
      };
    });
    setReplaceFeedback(
      `${replaced} Treffer in ${sectionCount} Bereich${sectionCount === 1 ? '' : 'en'} ersetzt.`,
    );
  };

  const handleRepairCorruptedWords = () => {
    let fixedCount = 0;
    let sectionCount = 0;
    applyGlobalDraftTransform((prev) => {
      const res = repairCorruptedSiteContent(prev);
      fixedCount = res.repairedCount;
      sectionCount = res.repairedSections.length;
      return {
        nextState: res.nextState,
        changedSections: res.repairedSections,
      };
    });
    setRepairFeedback(
      fixedCount > 0
        ? `${fixedCount} Textstelle${fixedCount === 1 ? '' : 'n'} in ${sectionCount} Bereich${sectionCount === 1 ? '' : 'en'} bereinigt bzw. mit aktuellen Milieu-Namen abgeglichen. Jetzt unten auf „Speichern“ klicken.`
        : 'Alle Texte und Milieu-Namen sind sauber und vollständig synchronisiert.',
    );
  };

  const handleResetSection = async (secId: ContentSectionId) => {
    setResetBusy(true);
    setActionError(null);
    try {
      await resetSection(secId);
      setConfirmResetSection(null);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Zurücksetzen dieses Bereichs fehlgeschlagen.',
      );
    } finally {
      setResetBusy(false);
    }
  };

  const handleResetAll = async () => {
    setResetBusy(true);
    setActionError(null);
    try {
      await resetAllSections();
      setConfirmResetAll(false);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Zurücksetzen aller Inhalte fehlgeschlagen.',
      );
    } finally {
      setResetBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040406]/85 p-3 sm:p-6 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-settings-title"
      data-testid="admin-settings-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-[1120px] flex-col overflow-hidden rounded-3xl border border-white/[0.12] bg-[#0b0e14] shadow-[0_32px_96px_rgba(0,0,0,0.9)]">
        {/* Top Modal Header */}
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] px-5 py-4 sm:px-7">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#7BE0B8]/35 bg-[#7BE0B8]/12 text-[#7BE0B8]">
              {activeTab === 'analytics' ? (
                <BarChart3 className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Settings className="h-5 w-5" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0">
              <h2
                id="admin-settings-title"
                className="font-display text-lg sm:text-xl font-semibold text-[#f7f8f8] truncate"
              >
                {activeTab === 'analytics'
                  ? 'Live-Status & Besucherstatistik'
                  : 'Allgemeine Einstellungen'}
              </h2>
              <p className="text-xs sm:text-sm text-[#9ea4b0] truncate">
                {activeTab === 'analytics'
                  ? 'Echtzeit-Präsenz, Seitenaufrufe über die Zeit sowie genutzte Geräte & Browser'
                  : 'Globale Änderungen wirken sofort auf die gesamte Website'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Einstellungen schließen"
            data-testid="close-admin-settings-btn"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.04] text-[#9ea4b0] hover:bg-white/[0.1] hover:text-white cursor-pointer transition-colors"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="border-b border-white/[0.08] bg-[#090c11] px-5 py-3 sm:px-7">
          <div
            role="tablist"
            aria-label="Einstellungsbereiche"
            className="flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'analytics'}
              data-testid="settings-tab-analytics"
              onClick={() => setActiveTab('analytics')}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium whitespace-nowrap cursor-pointer transition-colors ${
                activeTab === 'analytics'
                  ? 'bg-[#f7f8f8] text-[#08090a] font-semibold'
                  : 'text-[#cbd5e1] hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
              <span>Live &amp; Statistik</span>
              <span className="inline-flex items-center gap-1.5 pl-0.5 tabular-nums text-xs">
                <span
                  className={`h-2 w-2 rounded-full ${
                    liveVisitorCount > 0 ? 'bg-[#7BE0B8]' : 'bg-[#62666d]'
                  }`}
                  aria-hidden="true"
                />
                <span
                  className={
                    activeTab === 'analytics'
                      ? 'text-[#08090a] font-semibold'
                      : liveVisitorCount > 0
                        ? 'text-[#7BE0B8] font-semibold'
                        : 'text-[#8a8f98]'
                  }
                >
                  {liveVisitorCount}
                </span>
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'milieus'}
              data-testid="settings-tab-milieus"
              onClick={() => setActiveTab('milieus')}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium whitespace-nowrap cursor-pointer transition-colors ${
                activeTab === 'milieus'
                  ? 'bg-[#f7f8f8] text-[#08090a] font-semibold'
                  : 'text-[#cbd5e1] hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              <Layers className="h-4 w-4" aria-hidden="true" />
              <span>Milieus global</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'general'}
              data-testid="settings-tab-general"
              onClick={() => setActiveTab('general')}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium whitespace-nowrap cursor-pointer transition-colors ${
                activeTab === 'general'
                  ? 'bg-[#f7f8f8] text-[#08090a] font-semibold'
                  : 'text-[#cbd5e1] hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              <Globe className="h-4 w-4" aria-hidden="true" />
              <span>Website &amp; Navigation</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'replace_reset'}
              data-testid="settings-tab-replace"
              onClick={() => setActiveTab('replace_reset')}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium whitespace-nowrap cursor-pointer transition-colors ${
                activeTab === 'replace_reset'
                  ? 'bg-[#f7f8f8] text-[#08090a] font-semibold'
                  : 'text-[#cbd5e1] hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              <Replace className="h-4 w-4" aria-hidden="true" />
              <span>Überall ersetzen &amp; Reset</span>
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="sidebar-scroll flex-1 overflow-y-auto px-5 py-6 sm:px-7">
          {rulesMissingWarning && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F8D07A]/35 bg-[#F8D07A]/10 px-4 py-3 text-sm text-[#fde68a]">
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                <span>
                  Firestore-Leseberechtigung für <span className="font-semibold">/siteContent</span> eingeschränkt – Änderungen lokal bis zur Regel-Freigabe.
                </span>
              </div>
              <button
                type="button"
                onClick={refreshRulesStatus}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#F8D07A]/40 bg-[#F8D07A]/15 px-3 py-1.5 text-xs font-semibold text-[#fef3c7] hover:bg-[#F8D07A]/25 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Erneut prüfen</span>
              </button>
            </div>
          )}

          {actionError && (
            <div className="mb-6 rounded-2xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              {actionError}
            </div>
          )}

          {/* TAB 0: LIVE & STATISTIK */}
          {activeTab === 'analytics' && (
            <AdminAnalyticsDashboard analytics={analytics} />
          )}

          {/* TAB 1: GLOBAL MILIEUS */}
          {activeTab === 'milieus' && (
            <div className="space-y-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="max-w-2xl">
                  <h3 className="font-display text-lg font-semibold text-[#f7f8f8]">
                    Milieu-Namen, Kurznamen, Farben &amp; Anteile überall anpassen
                  </h3>
                  <p className="mt-1 text-sm text-[#9ea4b0]">
                    Wenn du hier einen Namen oder eine Farbe änderst, wird das nach Eingabe (Enter oder Feld verlassen) automatisch im 3D-Modell, im Aufspaltungsdiagramm, in allen Karten, Balken und Texten synchronisiert.
                  </p>
                </div>

                <div
                  role="group"
                  aria-label="Milieu-Gruppe wählen"
                  className="inline-flex shrink-0 items-center rounded-xl border border-white/[0.1] bg-[#070a0f] p-1"
                >
                  <button
                    type="button"
                    onClick={() => setMilieuGroup('2035')}
                    data-testid="settings-milieus-2035-btn"
                    className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-sm font-medium whitespace-nowrap cursor-pointer transition-colors ${
                      milieuGroup === '2035'
                        ? 'bg-white/[0.14] text-white font-semibold'
                        : 'text-[#9ea4b0] hover:text-white'
                    }`}
                  >
                    2035 · 6 Blöcke
                  </button>
                  <button
                    type="button"
                    onClick={() => setMilieuGroup('2026')}
                    data-testid="settings-milieus-2026-btn"
                    className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-sm font-medium whitespace-nowrap cursor-pointer transition-colors ${
                      milieuGroup === '2026'
                        ? 'bg-white/[0.14] text-white font-semibold'
                        : 'text-[#9ea4b0] hover:text-white'
                    }`}
                  >
                    2026 · 10 Milieus
                  </button>
                </div>
              </div>

              {milieuGroup === '2035' ? (
                <div>
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-3 text-sm">
                    <span className="font-medium text-[#cbd5e1]">
                      Sechs Gruppen 2035
                    </span>
                    <span
                      className={`tabular-nums font-semibold ${
                        Math.abs(total2035Share - 100) < 0.05
                          ? 'text-[#7BE0B8]'
                          : 'text-[#F8D07A]'
                      }`}
                    >
                      Gesamtsumme: {total2035Share} %
                    </span>
                  </div>

                  <div className="divide-y divide-white/[0.07]">
                    {draft.milieus_2035.milieus.map((m) => {
                      const pastel = toPastelHex(m.colorHex);
                      return (
                        <div
                          key={m.id}
                          data-testid={`global-milieu-row-${m.id}`}
                          className="grid grid-cols-1 gap-4 py-5 lg:grid-cols-12 lg:items-center"
                        >
                          {/* Color Picker + Name */}
                          <div className="lg:col-span-5 flex items-center gap-3.5">
                            <label
                              className="relative flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border transition-transform hover:scale-105"
                              style={{
                                borderColor: hexToRgba(pastel, 0.5),
                                backgroundColor: pastel,
                              }}
                              title={`Farbe für ${m.shortName} ändern`}
                            >
                              <input
                                type="color"
                                value={m.colorHex}
                                aria-label={`Farbe für ${m.name}`}
                                onChange={(e) =>
                                  updateMilieu2035Field(m.id as MilieuId, {
                                    colorHex: e.target.value,
                                  })
                                }
                                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                              />
                            </label>
                            <div className="min-w-0 flex-1">
                              <label
                                htmlFor={`m35-name-${m.id}`}
                                className="block text-xs font-medium text-[#9ea4b0]"
                              >
                                Vollständiger Name ({m.badge2035})
                              </label>
                              <CommittedTextInput
                                id={`m35-name-${m.id}`}
                                value={m.name}
                                data-testid={`global-name-input-${m.id}`}
                                onCommit={(nextName) =>
                                  updateMilieu2035Field(m.id as MilieuId, {
                                    name: nextName,
                                  })
                                }
                                className="mt-1 w-full rounded-xl border border-white/[0.12] bg-[#06080c] px-3.5 py-2 text-sm font-medium text-[#f7f8f8] focus:border-[#7BE0B8] focus:outline-none"
                              />
                            </div>
                          </div>

                          {/* Short Name */}
                          <div className="lg:col-span-3">
                            <label
                              htmlFor={`m35-short-${m.id}`}
                              className="block text-xs font-medium text-[#9ea4b0]"
                            >
                              Kurzname (3D-Modell &amp; Diagramm)
                            </label>
                            <CommittedTextInput
                              id={`m35-short-${m.id}`}
                              value={m.shortName}
                              data-testid={`global-shortname-input-${m.id}`}
                              onCommit={(nextShort) =>
                                updateMilieu2035Field(m.id as MilieuId, {
                                  shortName: nextShort,
                                })
                              }
                              className="mt-1 w-full rounded-xl border border-white/[0.12] bg-[#06080c] px-3.5 py-2 text-sm text-[#f7f8f8] focus:border-[#7BE0B8] focus:outline-none"
                            />
                          </div>

                          {/* Numeric Metrics */}
                          <div className="lg:col-span-4 grid grid-cols-3 gap-2.5">
                            <div>
                              <label
                                htmlFor={`m35-s26-${m.id}`}
                                className="block text-xs font-medium text-[#9ea4b0]"
                              >
                                2026 (%)
                              </label>
                              <input
                                id={`m35-s26-${m.id}`}
                                type="number"
                                min={0}
                                max={100}
                                step={0.5}
                                value={m.share2026}
                                onChange={(e) =>
                                  updateMilieu2035Field(m.id as MilieuId, {
                                    share2026: Number(e.target.value) || 0,
                                  })
                                }
                                className="mt-1 w-full rounded-xl border border-white/[0.12] bg-[#06080c] px-2.5 py-2 tabular-nums text-sm text-[#f7f8f8] focus:border-[#7BE0B8] focus:outline-none"
                              />
                            </div>
                            <div>
                              <label
                                htmlFor={`m35-s35-${m.id}`}
                                className="block text-xs font-medium text-[#9ea4b0]"
                              >
                                2035 (%)
                              </label>
                              <input
                                id={`m35-s35-${m.id}`}
                                type="number"
                                min={0}
                                max={100}
                                step={0.5}
                                value={m.share2035}
                                onChange={(e) =>
                                  updateMilieu2035Field(m.id as MilieuId, {
                                    share2035: Number(e.target.value) || 0,
                                  })
                                }
                                className="mt-1 w-full rounded-xl border border-white/[0.12] bg-[#06080c] px-2.5 py-2 tabular-nums text-sm font-semibold text-[#f7f8f8] focus:border-[#7BE0B8] focus:outline-none"
                              />
                            </div>
                            <div>
                              <label
                                htmlFor={`m35-z-${m.id}`}
                                className="block text-xs font-medium text-[#9ea4b0]"
                              >
                                Krisenschutz Z
                              </label>
                              <input
                                id={`m35-z-${m.id}`}
                                type="number"
                                min={0}
                                max={100}
                                step={1}
                                value={m.resilienceScore}
                                onChange={(e) =>
                                  updateMilieu2035Field(m.id as MilieuId, {
                                    resilienceScore: Math.max(
                                      0,
                                      Math.min(100, Number(e.target.value) || 0),
                                    ),
                                  })
                                }
                                className="mt-1 w-full rounded-xl border border-white/[0.12] bg-[#06080c] px-2.5 py-2 tabular-nums text-sm text-[#f7f8f8] focus:border-[#7BE0B8] focus:outline-none"
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-3 text-sm">
                    <span className="font-medium text-[#cbd5e1]">
                      Zehn klassische SINUS-Milieus 2026
                    </span>
                    <span
                      className={`tabular-nums font-semibold ${
                        Math.abs(total2026Share - 100) < 0.05
                          ? 'text-[#7BE0B8]'
                          : 'text-[#F8D07A]'
                      }`}
                    >
                      Gesamtsumme: {total2026Share} %
                    </span>
                  </div>

                  <div className="divide-y divide-white/[0.07]">
                    {draft.milieus_2026.classicMilieus.map((m) => {
                      const pastel = toPastelHex(m.colorHex);
                      return (
                        <div
                          key={m.id}
                          className="grid grid-cols-1 gap-4 py-4 lg:grid-cols-12 lg:items-center"
                        >
                          <div className="lg:col-span-6 flex items-center gap-3.5">
                            <label
                              className="relative flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border transition-transform hover:scale-105"
                              style={{
                                borderColor: hexToRgba(pastel, 0.5),
                                backgroundColor: pastel,
                              }}
                              title={`Farbe für ${m.shortName} ändern`}
                            >
                              <input
                                type="color"
                                value={m.colorHex}
                                aria-label={`Farbe für ${m.name}`}
                                onChange={(e) =>
                                  updateMilieu2026Field(m.id, {
                                    colorHex: e.target.value,
                                  })
                                }
                                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                              />
                            </label>
                            <div className="min-w-0 flex-1">
                              <label
                                htmlFor={`m26-name-${m.id}`}
                                className="block text-xs font-medium text-[#9ea4b0]"
                              >
                                Name (2026) · {m.socialLayer}
                              </label>
                              <CommittedTextInput
                                id={`m26-name-${m.id}`}
                                value={m.name}
                                onCommit={(nextName) =>
                                  updateMilieu2026Field(m.id, {
                                    name: nextName,
                                  })
                                }
                                className="mt-1 w-full rounded-xl border border-white/[0.12] bg-[#06080c] px-3.5 py-2 text-sm font-medium text-[#f7f8f8] focus:border-[#7BE0B8] focus:outline-none"
                              />
                            </div>
                          </div>

                          <div className="lg:col-span-4">
                            <label
                              htmlFor={`m26-short-${m.id}`}
                              className="block text-xs font-medium text-[#9ea4b0]"
                            >
                              Kurzname (Diagramm &amp; 3D)
                            </label>
                            <CommittedTextInput
                              id={`m26-short-${m.id}`}
                              value={m.shortName}
                              onCommit={(nextShort) =>
                                updateMilieu2026Field(m.id, {
                                  shortName: nextShort,
                                })
                              }
                              className="mt-1 w-full rounded-xl border border-white/[0.12] bg-[#06080c] px-3.5 py-2 text-sm text-[#f7f8f8] focus:border-[#7BE0B8] focus:outline-none"
                            />
                          </div>

                          <div className="lg:col-span-2">
                            <label
                              htmlFor={`m26-share-${m.id}`}
                              className="block text-xs font-medium text-[#9ea4b0]"
                            >
                              Anteil 2026 (%)
                            </label>
                            <input
                              id={`m26-share-${m.id}`}
                              type="number"
                              min={0}
                              max={100}
                              step={0.5}
                              value={m.share2026}
                              onChange={(e) =>
                                updateMilieu2026Field(m.id, {
                                  share2026: Number(e.target.value) || 0,
                                })
                              }
                              className="mt-1 w-full rounded-xl border border-white/[0.12] bg-[#06080c] px-3 py-2 tabular-nums text-sm font-semibold text-[#f7f8f8] focus:border-[#7BE0B8] focus:outline-none"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: WEBSITE & NAVIGATION */}
          {activeTab === 'general' && (
            <div className="space-y-8">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#f7f8f8]">
                  Marke, Browser-Titel &amp; globale Rahmen-Texte
                </h3>
                <p className="mt-1 text-sm text-[#9ea4b0]">
                  Alle Überschriften, Milieu-Texte und Fragen auf der Seite selbst bearbeitest du direkt per Klick – hier steuerst du die übergreifenden Website-Einstellungen.
                </p>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="meta-navBrand"
                      className="block text-xs font-medium text-[#9ea4b0]"
                    >
                      Website-Name / Marke (Header &amp; Tab-Titel)
                    </label>
                    <input
                      id="meta-navBrand"
                      type="text"
                      value={draft.meta.navBrand}
                      data-testid="global-brand-input"
                      onChange={(e) =>
                        updateSectionDraft('meta', (p) => ({
                          ...p,
                          navBrand: e.target.value,
                        }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-white/[0.12] bg-[#06080c] px-3.5 py-2.5 text-sm font-medium text-[#f7f8f8] focus:border-[#7BE0B8] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="meta-navCtaLabel"
                      className="block text-xs font-medium text-[#9ea4b0]"
                    >
                      Hauptbutton in der Navigationsleiste
                    </label>
                    <input
                      id="meta-navCtaLabel"
                      type="text"
                      value={draft.meta.navCtaLabel}
                      onChange={(e) =>
                        updateSectionDraft('meta', (p) => ({
                          ...p,
                          navCtaLabel: e.target.value,
                        }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-white/[0.12] bg-[#06080c] px-3.5 py-2.5 text-sm text-[#f7f8f8] focus:border-[#7BE0B8] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="meta-footerLeft"
                      className="block text-xs font-medium text-[#9ea4b0]"
                    >
                      Fußzeile links
                    </label>
                    <input
                      id="meta-footerLeft"
                      type="text"
                      value={draft.meta.footerLeft}
                      onChange={(e) =>
                        updateSectionDraft('meta', (p) => ({
                          ...p,
                          footerLeft: e.target.value,
                        }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-white/[0.12] bg-[#06080c] px-3.5 py-2.5 text-sm text-[#f7f8f8] focus:border-[#7BE0B8] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="meta-footerRight"
                      className="block text-xs font-medium text-[#9ea4b0]"
                    >
                      Fußzeile rechts (z. B. Kurs / Jahrgang)
                    </label>
                    <input
                      id="meta-footerRight"
                      type="text"
                      value={draft.meta.footerRight}
                      onChange={(e) =>
                        updateSectionDraft('meta', (p) => ({
                          ...p,
                          footerRight: e.target.value,
                        }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-white/[0.12] bg-[#06080c] px-3.5 py-2.5 text-sm text-[#f7f8f8] focus:border-[#7BE0B8] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-white/[0.08] pt-6">
                <h3 className="font-display text-lg font-semibold text-[#f7f8f8]">
                  Navigationspunkte
                </h3>
                <div className="mt-4 divide-y divide-white/[0.07]">
                  {draft.meta.navLinks.map((link, idx) => (
                    <div
                      key={`nav-${idx}`}
                      className="grid grid-cols-1 gap-3 py-3 sm:grid-cols-12 sm:items-center"
                    >
                      <span className="sm:col-span-1 tabular-nums text-xs font-semibold text-[#8a8f98]">
                        0{idx + 1}
                      </span>
                      <div className="sm:col-span-6">
                        <input
                          type="text"
                          value={link.label}
                          aria-label={`Navigationslink ${idx + 1} Titel`}
                          onChange={(e) =>
                            updateSectionDraft('meta', (p) => ({
                              ...p,
                              navLinks: p.navLinks.map((l, i) =>
                                i === idx ? { ...l, label: e.target.value } : l,
                              ),
                            }))
                          }
                          className="w-full rounded-xl border border-white/[0.12] bg-[#06080c] px-3.5 py-2 text-sm text-[#f7f8f8] focus:border-[#7BE0B8] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-5">
                        <input
                          type="text"
                          value={link.href}
                          aria-label={`Navigationslink ${idx + 1} Ziel-Anker`}
                          onChange={(e) =>
                            updateSectionDraft('meta', (p) => ({
                              ...p,
                              navLinks: p.navLinks.map((l, i) =>
                                i === idx ? { ...l, href: e.target.value } : l,
                              ),
                            }))
                          }
                          className="w-full rounded-xl border border-white/[0.12] bg-[#06080c] px-3.5 py-2 text-sm text-[#9ea4b0] focus:border-[#7BE0B8] focus:outline-none"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-white/[0.08] pt-6">
                <h3 className="font-display text-lg font-semibold text-[#f7f8f8]">
                  3D-Raum: Modus-Buttons &amp; Achsenbeschriftungen
                </h3>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="meta-mode26"
                      className="block text-xs font-medium text-[#9ea4b0]"
                    >
                      Umschalter 2026
                    </label>
                    <input
                      id="meta-mode26"
                      type="text"
                      value={draft.meta.stageMode2026Label}
                      onChange={(e) =>
                        updateSectionDraft('meta', (p) => ({
                          ...p,
                          stageMode2026Label: e.target.value,
                        }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-white/[0.12] bg-[#06080c] px-3.5 py-2 text-sm text-[#f7f8f8] focus:border-[#7BE0B8] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="meta-mode35"
                      className="block text-xs font-medium text-[#9ea4b0]"
                    >
                      Umschalter 2035
                    </label>
                    <input
                      id="meta-mode35"
                      type="text"
                      value={draft.meta.stageMode2035Label}
                      onChange={(e) =>
                        updateSectionDraft('meta', (p) => ({
                          ...p,
                          stageMode2035Label: e.target.value,
                        }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-white/[0.12] bg-[#06080c] px-3.5 py-2 text-sm text-[#f7f8f8] focus:border-[#7BE0B8] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="meta-axX"
                      className="block text-xs font-medium text-[#9ea4b0]"
                    >
                      X-Achse (Legende)
                    </label>
                    <input
                      id="meta-axX"
                      type="text"
                      value={draft.meta.stageAxisKeyX}
                      onChange={(e) =>
                        updateSectionDraft('meta', (p) => ({
                          ...p,
                          stageAxisKeyX: e.target.value,
                        }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-white/[0.12] bg-[#06080c] px-3.5 py-2 text-sm text-[#f7f8f8] focus:border-[#7BE0B8] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="meta-axY"
                      className="block text-xs font-medium text-[#9ea4b0]"
                    >
                      Y-Achse (Legende)
                    </label>
                    <input
                      id="meta-axY"
                      type="text"
                      value={draft.meta.stageAxisKeyY}
                      onChange={(e) =>
                        updateSectionDraft('meta', (p) => ({
                          ...p,
                          stageAxisKeyY: e.target.value,
                        }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-white/[0.12] bg-[#06080c] px-3.5 py-2 text-sm text-[#f7f8f8] focus:border-[#7BE0B8] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="meta-axZ"
                      className="block text-xs font-medium text-[#9ea4b0]"
                    >
                      Z-Achse (Legende)
                    </label>
                    <input
                      id="meta-axZ"
                      type="text"
                      value={draft.meta.stageAxisKeyZ}
                      onChange={(e) =>
                        updateSectionDraft('meta', (p) => ({
                          ...p,
                          stageAxisKeyZ: e.target.value,
                        }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-white/[0.12] bg-[#06080c] px-3.5 py-2 text-sm text-[#f7f8f8] focus:border-[#7BE0B8] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: GLOBAL FIND & REPLACE + RESET */}
          {activeTab === 'replace_reset' && (
            <div className="space-y-8">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#f7f8f8]">
                  Begriff auf der gesamten Website ersetzen
                </h3>
                <p className="mt-1 text-sm text-[#9ea4b0]">
                  Ändere einen Begriff, eine Jahreszahl oder einen Namen einmalig in allen Überschriften, Fließtexten, Diagramm-Erklärungen und Fragen gleichzeitig.
                </p>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="global-search-input"
                      className="block text-xs font-medium text-[#9ea4b0]"
                    >
                      Suchen nach
                    </label>
                    <input
                      id="global-search-input"
                      type="text"
                      value={searchTerm}
                      data-testid="global-search-input"
                      placeholder="z. B. Babyboomer oder KI-Systeme"
                      onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setReplaceFeedback(null);
                      }}
                      className="mt-1.5 w-full rounded-xl border border-white/[0.12] bg-[#06080c] px-3.5 py-2.5 text-sm text-[#f7f8f8] placeholder:text-[#62666d] focus:border-[#7BE0B8] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="global-replace-input"
                      className="block text-xs font-medium text-[#9ea4b0]"
                    >
                      Ersetzen durch
                    </label>
                    <input
                      id="global-replace-input"
                      type="text"
                      value={replaceTerm}
                      data-testid="global-replace-input"
                      placeholder="Neuer Text…"
                      onChange={(e) => {
                        setReplaceTerm(e.target.value);
                        setReplaceFeedback(null);
                      }}
                      className="mt-1.5 w-full rounded-xl border border-white/[0.12] bg-[#06080c] px-3.5 py-2.5 text-sm text-[#f7f8f8] placeholder:text-[#62666d] focus:border-[#7BE0B8] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    <label className="inline-flex cursor-pointer items-center gap-2 text-[#cbd5e1]">
                      <input
                        type="checkbox"
                        checked={caseSensitive}
                        onChange={(e) => setCaseSensitive(e.target.checked)}
                        className="h-4 w-4 accent-[#7BE0B8]"
                      />
                      <span>Groß-/Kleinschreibung beachten</span>
                    </label>

                    {searchTerm.trim().length > 0 && (
                      <span className="tabular-nums text-sm font-medium text-[#7BE0B8]">
                        {matchStats.totalMatches} Treffer in{' '}
                        {matchStats.sectionCount} Bereich
                        {matchStats.sectionCount === 1 ? '' : 'en'}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleGlobalReplace}
                    disabled={!searchTerm.trim() || matchStats.totalMatches === 0}
                    data-testid="run-global-replace-btn"
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#7BE0B8] px-4.5 py-2 text-sm font-semibold text-[#040406] hover:bg-[#95e8c7] disabled:opacity-45 cursor-pointer transition-colors"
                  >
                    <Replace className="h-4 w-4" aria-hidden="true" />
                    <span>Überall ersetzen</span>
                  </button>
                </div>

                {replaceFeedback && (
                  <div
                    data-testid="global-replace-feedback"
                    className="mt-4 flex items-center gap-2 rounded-xl border border-[#7BE0B8]/35 bg-[#7BE0B8]/10 px-4 py-2.5 text-sm font-medium text-[#7BE0B8]"
                  >
                    <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{replaceFeedback}</span>
                  </div>
                )}
              </div>

              <div className="border-t border-white/[0.08] pt-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#f7f8f8]">
                      Texte &amp; Milieu-Namen abgleichen / bereinigen
                    </h3>
                    <p className="mt-1 text-sm text-[#9ea4b0]">
                      Repariert verdrehte Wortfragmente aus früheren Live-Umbenennungen und gleicht übrige alte oder gebeugte Milieu-Namen in allen Texten automatisch mit deinen aktuellen Namen ab.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleRepairCorruptedWords}
                    data-testid="repair-corrupted-words-btn"
                    className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border border-[#7BE0B8]/40 bg-[#7BE0B8]/12 px-4 py-2 text-sm font-semibold text-[#7BE0B8] hover:bg-[#7BE0B8]/20 cursor-pointer transition-colors"
                  >
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    <span>Texte prüfen &amp; abgleichen</span>
                  </button>
                </div>

                {repairFeedback && (
                  <div
                    data-testid="repair-corrupted-feedback"
                    className="mt-3 flex items-center gap-2 rounded-xl border border-[#7BE0B8]/35 bg-[#7BE0B8]/10 px-4 py-2.5 text-sm font-medium text-[#7BE0B8]"
                  >
                    <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{repairFeedback}</span>
                  </div>
                )}
              </div>

              <div className="border-t border-white/[0.08] pt-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#f7f8f8]">
                      Bereiche auf Standard zurücksetzen
                    </h3>
                    <p className="mt-1 text-sm text-[#9ea4b0]">
                      Stellt die ursprünglichen Redaktionswerte einzelner Sektionen oder der gesamten Seite wieder her.
                    </p>
                  </div>

                  {!confirmResetAll ? (
                    <button
                      type="button"
                      onClick={() => setConfirmResetAll(true)}
                      disabled={resetBusy}
                      className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2 text-sm font-medium text-rose-200 hover:bg-rose-500/20 cursor-pointer transition-colors"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      <span>Komplette Website zurücksetzen</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleResetAll()}
                        disabled={resetBusy}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-rose-500 px-3.5 py-2 text-sm font-semibold text-white hover:bg-rose-400 cursor-pointer"
                      >
                        <span>{resetBusy ? 'Läuft…' : 'Wirklich alles zurücksetzen'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmResetAll(false)}
                        className="inline-flex min-h-[40px] items-center rounded-xl border border-white/[0.14] px-3 py-2 text-sm text-[#cbd5e1] hover:bg-white/[0.06] cursor-pointer"
                      >
                        Abbrechen
                      </button>
                    </div>
                  )}
                </div>

                <div className="mt-4 divide-y divide-white/[0.07]">
                  {(Object.keys(SECTION_LABELS) as ContentSectionId[]).map(
                    (secId) => {
                      const isDirty = dirtyMap[secId];
                      const isConfirming = confirmResetSection === secId;
                      return (
                        <div
                          key={secId}
                          className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                        >
                          <div className="flex items-center gap-2.5 text-sm">
                            <span className="font-medium text-[#f7f8f8]">
                              {SECTION_LABELS[secId]}
                            </span>
                            {isDirty && (
                              <span className="text-xs font-medium text-[#F8D07A]">
                                · geändert
                              </span>
                            )}
                          </div>

                          {!isConfirming ? (
                            <button
                              type="button"
                              onClick={() => setConfirmResetSection(secId)}
                              disabled={resetBusy}
                              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-white/[0.12] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-[#cbd5e1] hover:bg-white/[0.08] cursor-pointer transition-colors"
                            >
                              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Zurücksetzen</span>
                            </button>
                          ) : (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => void handleResetSection(secId)}
                                disabled={resetBusy}
                                className="inline-flex min-h-[36px] items-center rounded-xl bg-rose-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-400 cursor-pointer"
                              >
                                Bestätigen
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmResetSection(null)}
                                className="inline-flex min-h-[36px] items-center rounded-xl border border-white/[0.12] px-2.5 py-1.5 text-xs text-[#cbd5e1] hover:bg-white/[0.06] cursor-pointer"
                              >
                                Abbrechen
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    },
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Sticky Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] bg-[#080a0f] px-5 py-3.5 sm:px-7">
          <div className="text-sm text-[#9ea4b0]">
            {saveStatus ? (
              <span
                className={
                  saveStatus.type === 'success'
                    ? 'font-medium text-[#7BE0B8]'
                    : 'font-medium text-[#F99CA8]'
                }
              >
                {saveStatus.text}
              </span>
            ) : dirtyCount > 0 ? (
              <span className="font-medium text-[#F8D07A] tabular-nums">
                {dirtyCount} Bereich{dirtyCount === 1 ? '' : 'e'} mit ungespeicherten Änderungen
              </span>
            ) : (
              <span>Alle Änderungen sind auf dem aktuellen Stand</span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            {dirtyCount > 0 && (
              <button
                type="button"
                onClick={discardDraftChanges}
                disabled={saveBusy}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/[0.12] bg-white/[0.03] px-3.5 py-2 text-sm font-medium text-[#cbd5e1] hover:bg-white/[0.08] cursor-pointer transition-colors"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Verwerfen</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[40px] items-center rounded-xl border border-white/[0.12] bg-white/[0.04] px-4 py-2 text-sm font-medium text-[#f7f8f8] hover:bg-white/[0.09] cursor-pointer transition-colors"
            >
              Schließen
            </button>

            {dirtyCount > 0 && (
              <button
                type="button"
                onClick={() => void saveAllDirtySections()}
                disabled={saveBusy}
                data-testid="settings-save-btn"
                className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#7BE0B8] px-4.5 py-2 text-sm font-semibold text-[#040406] hover:bg-[#95e8c7] disabled:opacity-55 cursor-pointer transition-colors"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>
                  {saveBusy ? 'Speichere…' : `Speichern (${dirtyCount})`}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
