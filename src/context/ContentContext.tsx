import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  CONTENT_SECTION_IDS,
  createDefaultSiteContent,
  type ContentSectionId,
  type SiteContentState,
} from '../data/siteContentDefaults';
import type {
  ClassicMilieu2026Spec,
  MilieuId,
  MilieuSpec,
} from '../data/milieus';
import {
  type GlobalTransformResult,
  repairCorruptedSiteContent,
  updateMilieu2026Globally,
  updateMilieu2035Globally,
  upgradeLegacySiteContentDefaults,
} from '../utils/siteGlobalSync';
import { auth } from '../firebase';
import {
  checkUserIsAdmin,
  resetSiteContentSection,
  saveSiteContentSection,
  sendAdminVerificationEmail,
  signInAdminWithEmailPassword,
  signInAdminWithGoogle,
  signOutAdmin,
  subscribeToSiteContent,
} from '../services/siteContent';

export interface AdminSaveStatus {
  type: 'success' | 'error';
  text: string;
}

const EMPTY_DIRTY_MAP: Record<ContentSectionId, boolean> = {
  meta: false,
  milieus_2035: false,
  milieus_2026: false,
  axes_rifts: false,
  transformation: false,
  distribution: false,
  self_test: false,
};

interface ContentContextValue {
  content: SiteContentState;
  publishedContent: SiteContentState;
  draft: SiteContentState;
  dirtyMap: Record<ContentSectionId, boolean>;
  dirtyCount: number;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  adminCheckLoading: boolean;
  rulesMissingWarning: boolean;
  adminModeActive: boolean;
  setAdminModeActive: (active: boolean) => void;
  isAdminEditMode: boolean;
  adminTestInteraction: boolean;
  setAdminTestInteraction: (testing: boolean) => void;
  canInlineEdit: boolean;
  saveBusy: boolean;
  saveStatus: AdminSaveStatus | null;
  clearSaveStatus: () => void;
  updateSectionDraft: <K extends ContentSectionId>(
    sectionId: K,
    updater: (prev: SiteContentState[K]) => SiteContentState[K],
  ) => void;
  applyGlobalDraftTransform: (
    updater: (prev: SiteContentState) => GlobalTransformResult,
  ) => void;
  updateMilieu2035Field: (
    milieuId: MilieuId,
    patch: Partial<MilieuSpec>,
  ) => void;
  updateMilieu2026Field: (
    classicId: string,
    patch: Partial<ClassicMilieu2026Spec>,
  ) => void;
  saveAllDirtySections: () => Promise<void>;
  discardDraftChanges: () => void;
  signInWithGoogle: () => Promise<User>;
  signInWithEmailPassword: (email: string, password: string) => Promise<User>;
  sendVerificationEmail: () => Promise<void>;
  refreshAdminStatus: () => Promise<boolean>;
  signOut: () => Promise<void>;
  saveSection: <K extends ContentSectionId>(
    sectionId: K,
    data: SiteContentState[K],
  ) => Promise<void>;
  resetSection: (sectionId: ContentSectionId) => Promise<void>;
  resetAllSections: () => Promise<void>;
  refreshRulesStatus: () => void;
}

const ContentContext = createContext<ContentContextValue | null>(null);

export function ContentProvider({ children }: { children: ReactNode }) {
  const [rawPublishedContent, setRawPublishedContent] =
    useState<SiteContentState>(() => createDefaultSiteContent());
  const [draft, setDraft] = useState<SiteContentState>(() =>
    createDefaultSiteContent(),
  );
  const [manualDirtyMap, setManualDirtyMap] =
    useState<Record<ContentSectionId, boolean>>(EMPTY_DIRTY_MAP);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminCheckLoading, setAdminCheckLoading] = useState(false);
  const [rulesMissingWarning, setRulesMissingWarning] = useState(false);
  const [subVersion, setSubVersion] = useState(0);
  const [, setAuthRefreshTick] = useState(0);

  const [adminModeActive, setAdminModeActive] = useState(false);
  const [adminTestInteraction, setAdminTestInteraction] = useState(false);
  const [saveBusy, setSaveBusy] = useState(false);
  const [saveStatus, setSaveStatus] = useState<AdminSaveStatus | null>(null);
  const repairNoticeShownRef = useRef(false);

  const repairResult = useMemo(
    () =>
      repairCorruptedSiteContent(
        upgradeLegacySiteContentDefaults(rawPublishedContent),
      ),
    [rawPublishedContent],
  );
  const publishedContent = repairResult.nextState;

  const dirtyMap = useMemo(() => {
    if (repairResult.repairedSections.length === 0) return manualDirtyMap;
    const next = { ...manualDirtyMap };
    for (const secId of repairResult.repairedSections) {
      next[secId] = true;
    }
    return next;
  }, [manualDirtyMap, repairResult.repairedSections]);

  // 1. Track Firebase Auth state and verify admin authorization
  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      if (!active) return;
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        setIsAdmin(false);
        setAdminCheckLoading(false);
        return;
      }

      setAdminCheckLoading(true);
      checkUserIsAdmin(nextUser)
        .then((allowed) => {
          if (active) setIsAdmin(allowed);
        })
        .catch(() => {
          if (active) setIsAdmin(false);
        })
        .finally(() => {
          if (active) setAdminCheckLoading(false);
        });
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // 2. Subscribe to real-time Firestore CMS content sections
  useEffect(() => {
    const unsubscribe = subscribeToSiteContent(
      (sectionId, data) => {
        setRawPublishedContent((prev) => ({
          ...prev,
          [sectionId]: data,
        }));
      },
      (missing) => {
        setRulesMissingWarning(missing);
      },
    );
    return () => unsubscribe();
  }, [subVersion]);

  // Keep clean sections in draft synced whenever healed publishedContent updates
  useEffect(() => {
    setDraft((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const id of CONTENT_SECTION_IDS) {
        if (!manualDirtyMap[id]) {
          (next as unknown as Record<ContentSectionId, unknown>)[id] =
            structuredClone(publishedContent[id]);
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [publishedContent, manualDirtyMap]);

  // Prompt admin once if corrupted DB texts were auto-repaired so they can save clean text back
  useEffect(() => {
    if (
      isAdmin &&
      repairResult.repairedCount > 0 &&
      !repairNoticeShownRef.current
    ) {
      repairNoticeShownRef.current = true;
      setSaveStatus((prev) =>
        prev ?? {
          type: 'success',
          text: 'Texte & Milieu-Namen wurden automatisch bereinigt und abgeglichen – bitte „Speichern“ klicken, um dies dauerhaft zu sichern.',
        },
      );
    }
  }, [isAdmin, repairResult.repairedCount]);

  const refreshRulesStatus = useCallback(() => {
    setSubVersion((v) => v + 1);
  }, []);

  const sendVerificationEmail = useCallback(async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error('Nicht angemeldet.');
    }
    await sendAdminVerificationEmail(currentUser);
  }, []);

  const refreshAdminStatus = useCallback(async (): Promise<boolean> => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      setUser(null);
      setIsAdmin(false);
      return false;
    }
    setAdminCheckLoading(true);
    try {
      await currentUser.reload();
      await currentUser.getIdToken(true);
      const updatedUser = auth.currentUser;
      setUser(updatedUser);
      setAuthRefreshTick((t) => t + 1);
      if (updatedUser) {
        const allowed = await checkUserIsAdmin(updatedUser);
        setIsAdmin(allowed);
        return allowed;
      }
      setIsAdmin(false);
      return false;
    } finally {
      setAdminCheckLoading(false);
    }
  }, []);

  const clearSaveStatus = useCallback(() => {
    setSaveStatus(null);
  }, []);

  const updateSectionDraft = useCallback(
    <K extends ContentSectionId>(
      sectionId: K,
      updater: (prev: SiteContentState[K]) => SiteContentState[K],
    ) => {
      setDraft((prev) => ({
        ...prev,
        [sectionId]: updater(prev[sectionId]),
      }));
      setManualDirtyMap((prev) => ({ ...prev, [sectionId]: true }));
      setSaveStatus(null);
    },
    [],
  );

  const applyGlobalDraftTransform = useCallback(
    (updater: (prev: SiteContentState) => GlobalTransformResult) => {
      let modifiedSections: ContentSectionId[] = [];
      setDraft((prev) => {
        const res = updater(prev);
        modifiedSections = res.changedSections;
        return res.nextState;
      });
      setManualDirtyMap((prev) => {
        if (modifiedSections.length === 0) return prev;
        const next = { ...prev };
        for (const id of modifiedSections) {
          next[id] = true;
        }
        return next;
      });
      setSaveStatus(null);
    },
    [],
  );

  const updateMilieu2035Field = useCallback(
    (milieuId: MilieuId, patch: Partial<MilieuSpec>) => {
      applyGlobalDraftTransform((prev) =>
        updateMilieu2035Globally(prev, milieuId, patch),
      );
    },
    [applyGlobalDraftTransform],
  );

  const updateMilieu2026Field = useCallback(
    (classicId: string, patch: Partial<ClassicMilieu2026Spec>) => {
      applyGlobalDraftTransform((prev) =>
        updateMilieu2026Globally(prev, classicId, patch),
      );
    },
    [applyGlobalDraftTransform],
  );

  const saveSection = useCallback(
    async <K extends ContentSectionId>(
      sectionId: K,
      data: SiteContentState[K],
    ) => {
      const saved = await saveSiteContentSection(sectionId, data);
      setRawPublishedContent((prev) => ({
        ...prev,
        [sectionId]: saved,
      }));
      setDraft((prev) => ({
        ...prev,
        [sectionId]: structuredClone(saved),
      }));
      setManualDirtyMap((prev) => ({ ...prev, [sectionId]: false }));
      setRulesMissingWarning(false);
    },
    [],
  );

  const saveAllDirtySections = useCallback(async () => {
    const dirtyIds = CONTENT_SECTION_IDS.filter((id) => dirtyMap[id]);
    if (dirtyIds.length === 0) return;

    setSaveBusy(true);
    setSaveStatus(null);
    try {
      for (const id of dirtyIds) {
        await saveSection(id, draft[id]);
      }
      setSaveStatus({
        type: 'success',
        text: `${dirtyIds.length} geänderte Sektion(en) gespeichert.`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setSaveStatus({
        type: 'error',
        text: msg.toLowerCase().includes('permission')
          ? 'Speichern blockiert: Firestore-Regeln für /siteContent prüfen.'
          : `Fehler beim Speichern: ${msg}`,
      });
    } finally {
      setSaveBusy(false);
    }
  }, [dirtyMap, draft, saveSection]);

  const discardDraftChanges = useCallback(() => {
    setDraft(structuredClone(publishedContent));
    setManualDirtyMap({ ...EMPTY_DIRTY_MAP });
    setSaveStatus({
      type: 'success',
      text: 'Ungespeicherte Änderungen verworfen.',
    });
  }, [publishedContent]);

  const resetSection = useCallback(async (sectionId: ContentSectionId) => {
    await resetSiteContentSection(sectionId);
    const defaults = createDefaultSiteContent();
    setRawPublishedContent((prev) => ({
      ...prev,
      [sectionId]: defaults[sectionId],
    }));
    setDraft((prev) => ({
      ...prev,
      [sectionId]: structuredClone(defaults[sectionId]),
    }));
    setManualDirtyMap((prev) => ({ ...prev, [sectionId]: false }));
  }, []);

  const resetAllSections = useCallback(async () => {
    for (const sectionId of CONTENT_SECTION_IDS) {
      await resetSiteContentSection(sectionId);
    }
    const defaults = createDefaultSiteContent();
    setRawPublishedContent(defaults);
    setDraft(structuredClone(defaults));
    setManualDirtyMap({ ...EMPTY_DIRTY_MAP });
    setSaveStatus({
      type: 'success',
      text: 'Alle Website-Inhalte wurden auf den Standard zurückgesetzt.',
    });
  }, []);

  const dirtyCount = useMemo(
    () => CONTENT_SECTION_IDS.filter((id) => dirtyMap[id]).length,
    [dirtyMap],
  );

  const isAdminEditMode = adminModeActive && isAdmin;
  const canInlineEdit = isAdminEditMode && !adminTestInteraction;

  return (
    <ContentContext.Provider
      value={{
        content: isAdminEditMode ? draft : publishedContent,
        publishedContent,
        draft,
        dirtyMap,
        dirtyCount,
        user,
        authReady,
        isAdmin,
        adminCheckLoading,
        rulesMissingWarning,
        adminModeActive,
        setAdminModeActive,
        isAdminEditMode,
        adminTestInteraction,
        setAdminTestInteraction,
        canInlineEdit,
        saveBusy,
        saveStatus,
        clearSaveStatus,
        updateSectionDraft,
        applyGlobalDraftTransform,
        updateMilieu2035Field,
        updateMilieu2026Field,
        saveAllDirtySections,
        discardDraftChanges,
        signInWithGoogle: signInAdminWithGoogle,
        signInWithEmailPassword: signInAdminWithEmailPassword,
        sendVerificationEmail,
        refreshAdminStatus,
        signOut: signOutAdmin,
        saveSection,
        resetSection,
        resetAllSections,
        refreshRulesStatus,
      }}
    >
      {children}
    </ContentContext.Provider>
  );
}

export function useSiteContent(): ContentContextValue {
  const ctx = useContext(ContentContext);
  if (!ctx) {
    throw new Error('useSiteContent must be used inside ContentProvider');
  }
  return ctx;
}
