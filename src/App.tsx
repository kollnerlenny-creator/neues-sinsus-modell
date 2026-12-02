import {
  BarChart3,
  Box,
  Compass,
  GitBranch,
  LayoutGrid,
} from 'lucide-react';
import { MotionConfig } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AdminAuthGate, AdminOverlayBar } from './components/AdminOverlayBar';
import { AdminSettingsModal } from './components/AdminSettingsModal';
import { DistributionSection } from './components/DistributionSection';
import { EditableText } from './components/EditableText';
import { Hero3DStage } from './components/Hero3DStage';
import { HeroHookSection } from './components/HeroHookSection';
import { IntroTimelineSplash } from './components/IntroTimelineSplash';
import { MilieuFlowDiagram, type FlowPinRequest } from './components/MilieuFlowDiagram';
import { MilieusGridSection } from './components/MilieusGridSection';
import { Navbar } from './components/Navbar';
import { SelfTestSection } from './components/SelfTestSection';
import { SharePreviewModal } from './components/SharePreviewModal';
import { TransformationSection } from './components/TransformationSection';
import { useSiteContent } from './context/ContentContext';
import type { MilieuId, ModelMode } from './data/milieus';
import {
  SinusSceneManager,
  type ProjectedLabelPosition,
  type SelectionPayload,
  type SurveyCrowdPoint,
} from './three/SinusSceneManager';
import type { WorkspaceView } from './types/workspace';

const WORKSPACE_TABS: Array<{
  id: WorkspaceView;
  label: string;
  Icon: typeof Box;
}> = [
  { id: '3d', label: '3D-Modell', Icon: Box },
  { id: 'flow', label: 'Aufspaltung (10 → 6)', Icon: GitBranch },
  { id: 'milieus', label: 'Die 6 Milieus', Icon: LayoutGrid },
  { id: 'analysis', label: 'Erklärung & Zahlen', Icon: BarChart3 },
  { id: 'selftest', label: 'Selbsttest & Umfrage', Icon: Compass },
];

function getInitialSurveyCode(): string | null {
  if (typeof window === 'undefined') return null;
  const raw = new URLSearchParams(window.location.search).get('umfrage');
  if (!raw) return null;
  const cleaned = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
  return cleaned.length === 6 ? cleaned : null;
}

function getInitialWorkspaceView(): WorkspaceView {
  if (typeof window === 'undefined') return '3d';
  const params = new URLSearchParams(window.location.search);
  if (params.has('umfrage')) return 'selftest';
  return '3d';
}

function isAdminPath(
  pathname: string = typeof window !== 'undefined' ? window.location.pathname : '/',
): boolean {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  return normalized === '/admin';
}

function shouldSkipIntroOnLoad(): boolean {
  if (typeof window === 'undefined') return true;
  const params = new URLSearchParams(window.location.search);
  return (
    isAdminPath(window.location.pathname) ||
    params.get('autostart') === '1' ||
    params.has('milieu') ||
    params.has('mode') ||
    params.has('umfrage')
  );
}

export default function App() {
  const { content, isAdmin, setAdminModeActive, updateSectionDraft } =
    useSiteContent();
  const latestContentRef = useRef(content);
  latestContentRef.current = content;
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<SinusSceneManager | null>(null);
  const userMarkerLabelRef = useRef<HTMLDivElement | null>(null);
  const workspaceTopRef = useRef<HTMLDivElement | null>(null);

  const [initialSurveyCode] = useState<string | null>(() => getInitialSurveyCode());
  const [activeView, setActiveView] = useState<WorkspaceView>(() =>
    getInitialWorkspaceView(),
  );
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => isAdminPath());
  const [dataDrawerOpen, setDataDrawerOpen] = useState(false);
  const [showIntro, setShowIntro] = useState<boolean>(() => !shouldSkipIntroOnLoad());
  const [mode, setMode] = useState<ModelMode>('2035');
  const [timelineProgress, setTimelineProgress] = useState<number>(1);
  const [selection, setSelection] = useState<SelectionPayload | null>(null);
  const [flowPinRequest, setFlowPinRequest] = useState<FlowPinRequest | null>(null);
  const [surveyCrowdPoints, setSurveyCrowdPoints] = useState<SurveyCrowdPoint[]>([]);
  const surveyCrowdPointsRef = useRef<SurveyCrowdPoint[]>(surveyCrowdPoints);
  surveyCrowdPointsRef.current = surveyCrowdPoints;
  const [contextLost, setContextLost] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [userResultCoords, setUserResultCoords] = useState<{
    uX: number;
    uY: number;
    uZ: number;
  } | null>(null);

  const smoothedUserRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const selectWorkspaceView = useCallback((nextView: WorkspaceView) => {
    setActiveView(nextView);
    if (typeof window !== 'undefined' && workspaceTopRef.current) {
      const rect = workspaceTopRef.current.getBoundingClientRect();
      if (rect.top < 72 || rect.top > window.innerHeight * 0.72) {
        const targetY = Math.max(0, window.scrollY + rect.top - 78);
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    }
  }, []);

  const handleLabelsFrame = useCallback(
    (
      _axisPositions: Record<string, ProjectedLabelPosition>,
      userMarkerPosition: ProjectedLabelPosition,
    ) => {
      const uEl = userMarkerLabelRef.current;
      if (uEl) {
        if (!userMarkerPosition.visible) {
          uEl.style.opacity = '0';
        } else {
          uEl.style.opacity = '1';
          const prevU = smoothedUserRef.current;
          const sx = prevU.x + (userMarkerPosition.x - prevU.x) * 0.35;
          const sy = prevU.y + (userMarkerPosition.y - prevU.y) * 0.35;
          smoothedUserRef.current = { x: sx, y: sy };
          uEl.style.transform = `translate3d(${Math.round(sx)}px, ${Math.round(sy)}px, 0) translate(-50%, -50%)`;
        }
      }
    },
    [],
  );

  // Sync dynamic canonical & OpenGraph URL tags
  useEffect(() => {
    const baseUrl = `${window.location.origin}${window.location.pathname}`;
    const absoluteImg = `${window.location.origin}/og-preview.jpg`;

    const upsertMeta = (attr: 'property' | 'name', key: string, content: string) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    upsertMeta('property', 'og:url', window.location.href);
    upsertMeta('property', 'og:image', absoluteImg);
    upsertMeta('name', 'twitter:image', absoluteImg);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', baseUrl);
  }, []);

  // Keep browser document.title synced with editable global brand name
  useEffect(() => {
    const brand = content.meta.navBrand.trim();
    if (brand) {
      document.title = `${brand} – Sozialstruktur Deutschland 2035`;
    }
  }, [content.meta.navBrand]);

  // Sync browser back/forward navigation with /admin route
  useEffect(() => {
    const handlePopState = () => {
      setIsAdminRoute(isAdminPath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Sync active admin route state with ContentContext (serves live draft when authorized)
  useEffect(() => {
    setAdminModeActive(isAdminRoute);
    if (!isAdminRoute) {
      setDataDrawerOpen(false);
    }
  }, [isAdminRoute, setAdminModeActive]);

  const handleExitAdmin = useCallback(() => {
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    setDataDrawerOpen(false);
    setIsAdminRoute(false);
  }, []);

  // Mount Three.js scene once intro finishes (prevents WebGL startup from stalling the intro sweep)
  useEffect(() => {
    if (showIntro) return;
    if (isAdminRoute && !isAdmin) return;
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    const initContent = latestContentRef.current;
    const manager = new SinusSceneManager(
      mountEl,
      {
        onSelect: (sel) => setSelection(sel),
        onHover: () => {},
        onLabelsFrame: handleLabelsFrame,
        onContextLost: (lost) => setContextLost(lost),
      },
      {
        milieus: initContent.milieus_2035.milieus,
        classicMilieus: initContent.milieus_2026.classicMilieus,
        axisLabels: initContent.axes_rifts.axisLabels,
        riftLines: initContent.axes_rifts.riftLines,
      },
    );
    sceneRef.current = manager;

    // Support shared deep-link query parameters (?mode=2026&kind=2035&milieu=avantgarde)
    const params = new URLSearchParams(window.location.search);
    const paramMode = params.get('mode');
    const paramKind = params.get('kind');
    const paramMilieu = params.get('milieu');

    if (paramMode === '2026') {
      setMode('2026');
      setTimelineProgress(0);
      manager.setMode('2026');
    }

    if (surveyCrowdPointsRef.current.length > 0) {
      manager.setSurveyCrowdMarkers(surveyCrowdPointsRef.current);
    }

    if (paramMilieu) {
      setActiveView('3d');
      if (
        (paramKind === '2026' || paramMode === '2026') &&
        initContent.milieus_2026.classicMilieus.some((c) => c.id === paramMilieu)
      ) {
        const sel: SelectionPayload = { kind: '2026', id: paramMilieu };
        setMode('2026');
        setTimelineProgress(0);
        manager.setMode('2026');
        setSelection(sel);
        manager.applySelection(sel, true);
      } else if (initContent.milieus_2035.milieus.some((m) => m.id === paramMilieu)) {
        const sel: SelectionPayload = {
          kind: '2035',
          id: paramMilieu as MilieuId,
        };
        setMode('2035');
        setTimelineProgress(1);
        manager.setMode('2035');
        setSelection(sel);
        manager.applySelection(sel, true);
      }
    } else if (paramMode === '2026') {
      setActiveView('3d');
    } else if (params.has('umfrage')) {
      setActiveView('selftest');
    }

    return () => {
      manager.dispose();
      sceneRef.current = null;
    };
  }, [handleLabelsFrame, isAdminRoute, isAdmin, showIntro]);

  // Trigger WebGL resize whenever returning to the 3D view from another workspace tab
  useEffect(() => {
    if (activeView !== '3d') return;
    const raf = window.requestAnimationFrame(() => {
      sceneRef.current?.handleResize();
    });
    const t = window.setTimeout(() => {
      sceneRef.current?.handleResize();
    }, 60);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(t);
    };
  }, [activeView]);

  // Live-sync Firestore CMS / inline draft edits into the mounted Three.js scene
  useEffect(() => {
    sceneRef.current?.updateSceneData({
      milieus: content.milieus_2035.milieus,
      classicMilieus: content.milieus_2026.classicMilieus,
      axisLabels: content.axes_rifts.axisLabels,
      riftLines: content.axes_rifts.riftLines,
    });
  }, [content.milieus_2035, content.milieus_2026, content.axes_rifts]);

  // Live-sync live survey crowd markers into Three.js
  useEffect(() => {
    sceneRef.current?.setSurveyCrowdMarkers(surveyCrowdPoints);
  }, [surveyCrowdPoints]);

  const handleChangeMode = useCallback((nextMode: ModelMode) => {
    setMode(nextMode);
    setTimelineProgress(nextMode === '2035' ? 1 : 0);
    setSelection(null);
    sceneRef.current?.setMode(nextMode);
  }, []);

  const handleTransitionProgressChange = useCallback((nextProgress: number) => {
    const clamped = Math.max(0, Math.min(1, nextProgress));
    setTimelineProgress(clamped);
    const derivedMode: ModelMode = clamped >= 0.45 ? '2035' : '2026';
    setMode(derivedMode);
    setSelection((prev) => (prev && prev.kind !== derivedMode ? null : prev));
    sceneRef.current?.setTransitionProgress(clamped);
  }, []);

  const handleResetOverview = useCallback(() => {
    setSelection(null);
    sceneRef.current?.applySelection(null, false);
    if (mode === '2026') {
      setTimelineProgress(0);
      sceneRef.current?.setMode('2026');
    } else {
      setTimelineProgress(1);
      sceneRef.current?.resetCamera();
    }
  }, [mode]);

  const handleStageResize = useCallback(() => {
    sceneRef.current?.handleResize();
  }, []);

  const handleZoomStep = useCallback((dir: 'in' | 'out') => {
    sceneRef.current?.zoomByStep(dir);
  }, []);

  const handleFullscreenChange = useCallback((fullscreen: boolean) => {
    sceneRef.current?.setFullscreenZoom(fullscreen);
  }, []);

  const handleStep2035 = useCallback(
    (dir: -1 | 1) => {
      if (mode === '2026') {
        const list2026 = content.milieus_2026.classicMilieus;
        if (list2026.length === 0) return;
        const idx =
          selection?.kind === '2026'
            ? list2026.findIndex((m) => m.id === selection.id)
            : -1;
        const nextIdx =
          idx === -1
            ? dir === 1
              ? 0
              : list2026.length - 1
            : (idx + dir + list2026.length) % list2026.length;
        const nextSel: SelectionPayload = {
          kind: '2026',
          id: list2026[nextIdx].id,
        };
        setSelection(nextSel);
        sceneRef.current?.applySelection(nextSel, true);
        return;
      }

      const list = content.milieus_2035.milieus;
      if (list.length === 0) return;
      const idx =
        selection?.kind === '2035'
          ? list.findIndex((m) => m.id === selection.id)
          : -1;
      const nextIdx =
        idx === -1
          ? dir === 1
            ? 0
            : list.length - 1
          : (idx + dir + list.length) % list.length;
      const nextSel: SelectionPayload = {
        kind: '2035',
        id: list[nextIdx].id,
      };
      setSelection(nextSel);
      sceneRef.current?.applySelection(nextSel, true);
    },
    [mode, selection, content.milieus_2035.milieus, content.milieus_2026.classicMilieus],
  );

  const handleFocusMilieuFromGrid = useCallback(
    (id: MilieuId) => {
      selectWorkspaceView('3d');
      setMode('2035');
      setTimelineProgress(1);
      sceneRef.current?.setMode('2035');
      const nextSel: SelectionPayload = { kind: '2035', id };
      setSelection(nextSel);
      window.requestAnimationFrame(() => {
        sceneRef.current?.handleResize();
        sceneRef.current?.applySelection(nextSel, true);
      });
    },
    [selectWorkspaceView],
  );

  const handleFocusMilieuIn3D = useCallback(
    (target: { side: '2026' | '2035'; id: string }) => {
      selectWorkspaceView('3d');
      const nextMode: ModelMode = target.side;
      setMode(nextMode);
      setTimelineProgress(nextMode === '2035' ? 1 : 0);
      sceneRef.current?.setMode(nextMode);
      const nextSel: SelectionPayload = { kind: target.side, id: target.id };
      setSelection(nextSel);
      window.requestAnimationFrame(() => {
        sceneRef.current?.handleResize();
        sceneRef.current?.applySelection(nextSel, true);
      });
    },
    [selectWorkspaceView],
  );

  const handleFocusMilieuInFlow = useCallback(
    (target: { side: '2026' | '2035'; id: string }) => {
      setFlowPinRequest({ side: target.side, id: target.id, nonce: Date.now() });
      selectWorkspaceView('flow');
    },
    [selectWorkspaceView],
  );

  const handleExport3DPng = useCallback(() => {
    const dataUrl = sceneRef.current?.captureScreenshotDataUrl();
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `sinus-3d-modell-${Math.round(2026 + timelineProgress * 9)}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }, [timelineProgress]);

  const handleViewSelfTestResultIn3D = useCallback(
    (milieuId: MilieuId, coords: { uX: number; uY: number; uZ: number }) => {
      setUserResultCoords(coords);
      selectWorkspaceView('3d');
      setMode('2035');
      setTimelineProgress(1);
      sceneRef.current?.setMode('2035');
      sceneRef.current?.setUserSelfTestMarker(coords);
      const nextSel: SelectionPayload = { kind: '2035', id: milieuId };
      setSelection(nextSel);
      window.requestAnimationFrame(() => {
        sceneRef.current?.handleResize();
        sceneRef.current?.applySelection(nextSel, true);
      });
    },
    [selectWorkspaceView],
  );

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
  }, []);

  if (isAdminRoute && !isAdmin) {
    return (
      <MotionConfig reducedMotion="user">
        <AdminAuthGate onExitAdmin={handleExitAdmin} />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#040406] text-[#f7f8f8]">
        {isAdminRoute && isAdmin && (
          <AdminOverlayBar
            onOpenDataDrawer={() => setDataDrawerOpen(true)}
            onExitAdmin={handleExitAdmin}
          />
        )}

        {showIntro && !isAdminRoute && (
          <IntroTimelineSplash onComplete={handleIntroComplete} />
        )}

        {/* Subtle Linear-style ambient light points fading into black */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[960px] z-0"
          style={{
            backgroundImage: [
              'radial-gradient(900px circle at 50% 0%, rgba(255, 255, 255, 0.065), transparent 64%)',
              'radial-gradient(640px circle at 50% 62%, rgba(123, 224, 184, 0.035), transparent 72%)',
            ].join(', '),
          }}
        />

        <div className="relative z-10 flex min-h-screen flex-col">
          <Navbar
            activeView={activeView}
            onSelectView={selectWorkspaceView}
            onOpenShare={() => setShareOpen(true)}
          />

          <main className="flex-1">
            <HeroHookSection onSelectView={selectWorkspaceView} />

            {/* Top Interactive View Switcher Bar — click directly instead of scrolling */}
            <div
              ref={workspaceTopRef}
              className="mx-auto max-w-[1360px] px-3.5 pt-4 pb-6 sm:px-6 sm:pt-6 sm:pb-8 lg:px-8"
            >
              <nav
                aria-label="Bereichsauswahl"
                data-testid="workspace-tabs"
                className="flex flex-wrap items-center justify-center gap-2"
              >
                {WORKSPACE_TABS.map(({ id, label, Icon }) => {
                  const active = activeView === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => selectWorkspaceView(id)}
                      aria-current={active ? 'page' : undefined}
                      data-testid={`workspace-tab-${id}`}
                      className={`inline-flex min-h-[42px] items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
                        active
                          ? 'border-[#f7f8f8] bg-[#f7f8f8] text-[#040406] font-semibold shadow-[0_0_24px_rgba(255,255,255,0.14)]'
                          : 'border-white/[0.12] bg-[#0b0d13] text-[#cbd5e1] hover:border-white/[0.26] hover:bg-white/[0.06] hover:text-white'
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          active ? 'text-[#040406]' : 'text-[#7BE0B8]'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Keep 3D WebGL stage mounted so camera, selection, and crowd markers persist across tab switches */}
            <div className={activeView === '3d' ? 'block' : 'hidden'}>
              <Hero3DStage
                mode={mode}
                onChangeMode={handleChangeMode}
                timelineProgress={timelineProgress}
                onTransitionProgressChange={handleTransitionProgressChange}
                canvasMountRef={canvasMountRef}
                userMarkerLabelRef={userMarkerLabelRef}
                selection={selection}
                onStep2035={handleStep2035}
                onResetOverview={handleResetOverview}
                onStageResize={handleStageResize}
                onOpenShare={() => setShareOpen(true)}
                onExportPng={handleExport3DPng}
                onFocusInFlow={handleFocusMilieuInFlow}
                crowdCount={surveyCrowdPoints.length}
                contextLost={contextLost}
                userResultCoords={userResultCoords}
                onSelectMilieu={(sel) => {
                  setSelection(sel);
                  sceneRef.current?.applySelection(sel, true);
                }}
                onZoomStep={handleZoomStep}
                onFullscreenChange={handleFullscreenChange}
              />
            </div>

            {activeView === 'flow' && (
              <MilieuFlowDiagram
                externalPinRequest={flowPinRequest}
                onFocusIn3D={handleFocusMilieuIn3D}
              />
            )}

            {activeView === 'milieus' && (
              <MilieusGridSection
                onFocusIn3D={handleFocusMilieuFromGrid}
                onFocusInFlow={handleFocusMilieuInFlow}
              />
            )}

            {activeView === 'analysis' && (
              <>
                <TransformationSection />
                <DistributionSection />
              </>
            )}

            <div className={activeView === 'selftest' ? 'block' : 'hidden'}>
              <SelfTestSection
                onViewResultIn3D={handleViewSelfTestResultIn3D}
                onSurveyCrowdChange={setSurveyCrowdPoints}
                onFocusOriginInFlow={handleFocusMilieuInFlow}
                initialSurveyCode={initialSurveyCode}
              />
            </div>
          </main>

          <footer className="border-t border-white/[0.06] py-8">
            <div className="mx-auto flex max-w-[1280px] flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 text-sm text-[#8a8f98] text-center sm:text-left">
              <span>
                <EditableText
                  value={content.meta.footerLeft}
                  onCommit={(val) =>
                    updateSectionDraft('meta', (p) => ({
                      ...p,
                      footerLeft: val,
                    }))
                  }
                />
              </span>
              <span>
                <EditableText
                  value={content.meta.footerRight}
                  onCommit={(val) =>
                    updateSectionDraft('meta', (p) => ({
                      ...p,
                      footerRight: val,
                    }))
                  }
                />
              </span>
            </div>
          </footer>
        </div>

        <SharePreviewModal
          open={shareOpen}
          onClose={() => setShareOpen(false)}
          mode={mode}
          selection={selection}
        />

        {isAdminRoute && isAdmin && (
          <AdminSettingsModal
            open={dataDrawerOpen}
            onClose={() => setDataDrawerOpen(false)}
          />
        )}
      </div>
    </MotionConfig>
  );
}
