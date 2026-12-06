import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  Download,
  GitBranch,
  Layers,
  Maximize2,
  Minimize2,
  RotateCcw,
  Share2,
  ShieldCheck,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { type RefObject, useCallback, useEffect, useRef, useState } from 'react';
import { useSiteContent } from '../context/ContentContext';
import type {
  ClassicMilieu2026Spec,
  MilieuSpec,
  ModelMode,
} from '../data/milieus';
import type { SelectionPayload } from '../three/SinusSceneManager';
import { getMilieuIcon } from '../utils/milieuIcons';
import { PASTEL_MINT, hexToRgba, toPastelHex } from '../utils/pastelColor';
import { EditableNumber, EditableText } from './EditableText';

interface Hero3DStageProps {
  mode: ModelMode;
  onChangeMode: (mode: ModelMode) => void;
  timelineProgress: number;
  onTransitionProgressChange: (progress: number) => void;
  canvasMountRef: RefObject<HTMLDivElement | null>;
  userMarkerLabelRef: RefObject<HTMLDivElement | null>;
  selection: SelectionPayload | null;
  onStep2035: (dir: -1 | 1) => void;
  onResetOverview: () => void;
  onStageResize: () => void;
  onOpenShare: () => void;
  onExportPng?: () => void;
  onFocusInFlow?: (target: { side: '2026' | '2035'; id: string }) => void;
  crowdCount?: number;
  contextLost: boolean;
  userResultCoords: { uX: number; uY: number; uZ: number } | null;
  onSelectMilieu: (sel: SelectionPayload) => void;
  onZoomStep: (dir: 'in' | 'out') => void;
  onFullscreenChange: (fullscreen: boolean) => void;
}

function useIsMobileViewport(): boolean {
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(max-width: 639px)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(max-width: 639px)');
    const onChange = () => setIsMobile(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isMobile;
}

export function Hero3DStage({
  mode,
  onChangeMode,
  timelineProgress,
  onTransitionProgressChange,
  canvasMountRef,
  userMarkerLabelRef,
  selection,
  onStep2035,
  onResetOverview,
  onStageResize,
  onOpenShare,
  onExportPng,
  onFocusInFlow,
  crowdCount = 0,
  contextLost,
  userResultCoords,
  onSelectMilieu,
  onZoomStep,
  onFullscreenChange,
}: Hero3DStageProps) {
  const stageBoxRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mobileDetailsOpen, setMobileDetailsOpen] = useState(false);
  const isMobile = useIsMobileViewport();
  const {
    content,
    updateSectionDraft,
    updateMilieu2035Field,
    updateMilieu2026Field,
    canInlineEdit,
  } = useSiteContent();
  const { meta } = content;
  const milieus2035 = content.milieus_2035.milieus;
  const milieus2026 = content.milieus_2026.classicMilieus;

  const updateMilieu2035 = (id: MilieuSpec['id'], patch: Partial<MilieuSpec>) => {
    updateMilieu2035Field(id, patch);
  };

  const updateMilieu2035ChainStep = (
    id: MilieuSpec['id'],
    stepIdx: number,
    nextStep: string,
  ) => {
    updateSectionDraft('milieus_2035', (p) => ({
      ...p,
      milieus: p.milieus.map((m) =>
        m.id === id
          ? {
              ...m,
              causalChain: m.causalChain.map((s, idx) =>
                idx === stepIdx ? nextStep : s,
              ),
            }
          : m,
      ),
    }));
  };

  const updateMilieu2026 = (
    id: string,
    patch: Partial<ClassicMilieu2026Spec>,
  ) => {
    updateMilieu2026Field(id, patch);
  };

  const selected2035: MilieuSpec | null =
    selection?.kind === '2035'
      ? (milieus2035.find((m) => m.id === selection.id) ?? null)
      : null;

  const selected2026: ClassicMilieu2026Spec | null =
    selection?.kind === '2026'
      ? (milieus2026.find((m) => m.id === selection.id) ?? null)
      : null;

  const SelectedIcon = selected2035 ? getMilieuIcon(selected2035.id) : Layers;

  const activeIndex = selected2035
    ? milieus2035.findIndex((m) => m.id === selected2035.id)
    : selected2026
      ? milieus2026.findIndex((m) => m.id === selected2026.id)
      : -1;
  const activeTotal = mode === '2026' ? milieus2026.length : milieus2035.length;
  const positionLabel =
    activeIndex >= 0 ? `${activeIndex + 1} / ${activeTotal}` : `0 / ${activeTotal}`;

  useEffect(() => {
    if (!selection) {
      setMobileDetailsOpen(false);
    }
  }, [selection]);

  // Keep WebGL viewport matched cleanly when mobile split panel opens/closes
  const hasSelection = Boolean(selected2035 || selected2026);
  useEffect(() => {
    const t = window.setTimeout(() => onStageResize(), 45);
    return () => window.clearTimeout(t);
  }, [isMobile, hasSelection, mobileDetailsOpen, onStageResize]);

  const handleMobileStep = useCallback(
    (dir: -1 | 1) => {
      onStep2035(dir);
      if (typeof window !== 'undefined' && !isFullscreen && stageBoxRef.current) {
        const rect = stageBoxRef.current.getBoundingClientRect();
        if (rect.top < 72 || rect.bottom > window.innerHeight) {
          const targetY = window.scrollY + rect.top - 76;
          window.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' });
        }
      }
    },
    [onStep2035, isFullscreen],
  );

  const toggleFullscreen = useCallback(async () => {
    const el = stageBoxRef.current;
    if (!isFullscreen) {
      setIsFullscreen(true);
      if (el && typeof el.requestFullscreen === 'function') {
        try {
          await el.requestFullscreen();
        } catch {
          // Graceful fallback: fixed-inset fullscreen mode remains active even inside sandboxed iframes
        }
      }
    } else {
      setIsFullscreen(false);
      if (
        document.fullscreenElement &&
        typeof document.exitFullscreen === 'function'
      ) {
        try {
          await document.exitFullscreen();
        } catch {
          // Ignore exit error
        }
      }
    }
    window.requestAnimationFrame(() => onStageResize());
  }, [isFullscreen, onStageResize]);

  useEffect(() => {
    const handleFsChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
        window.requestAnimationFrame(() => onStageResize());
      } else {
        window.requestAnimationFrame(() => onStageResize());
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
        window.requestAnimationFrame(() => onStageResize());
        return;
      }

      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        const target = e.target as HTMLElement | null;
        if (
          target &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.tagName === 'SELECT' ||
            target.isContentEditable)
        ) {
          return;
        }
        const stageFocused =
          isFullscreen ||
          Boolean(selection) ||
          (stageBoxRef.current !== null &&
            document.activeElement !== null &&
            stageBoxRef.current.contains(document.activeElement));
        if (stageFocused) {
          e.preventDefault();
          onStep2035(e.key === 'ArrowLeft' ? -1 : 1);
        }
      }
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', handleFsChange);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFullscreen, onStageResize, onStep2035, selection]);

  useEffect(() => {
    onFullscreenChange(isFullscreen);
    const t = window.setTimeout(() => onStageResize(), 60);
    return () => window.clearTimeout(t);
  }, [isFullscreen, onFullscreenChange, onStageResize]);

  const activeHex = selected2035
    ? toPastelHex(selected2035.colorHex)
    : selected2026
      ? toPastelHex(selected2026.colorHex)
      : PASTEL_MINT;

  const renderDesktopOverlay = () => {
    if (!selected2035 && !selected2026) return null;

    return (
      <motion.aside
        key={`desktop-${selected2035 ? selected2035.id : selected2026?.id}`}
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 24 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        aria-label="Milieu-Steckbrief"
        data-testid="milieu-steckbrief"
        style={{
          borderColor: hexToRgba(activeHex, 0.28),
          background: `linear-gradient(180deg, ${hexToRgba(activeHex, 0.14)} 0%, rgba(12, 14, 20, 0) 30%), rgba(12, 14, 20, 0.97)`,
        }}
        className={`backdrop-blur-md absolute inset-auto top-3 right-3 bottom-3 z-20 flex flex-col overflow-hidden rounded-3xl border shadow-[0_24px_64px_rgba(0,0,0,0.85)] ${
          isFullscreen
            ? 'w-[480px] md:w-[550px] lg:w-[640px] xl:w-[720px] 2xl:w-[780px] max-w-[54%]'
            : 'w-[440px] md:w-[500px] lg:w-[580px] xl:w-[650px] 2xl:w-[720px] max-w-[52%]'
        }`}
      >
        <div
          className="h-1 w-full shrink-0"
          style={{ backgroundColor: activeHex }}
        />

        {selected2035 && (
          <>
            <div className="flex items-start justify-between gap-3 border-b border-white/[0.09] px-5 py-3.5 xl:px-6 xl:py-4">
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
                  style={{
                    borderColor: hexToRgba(activeHex, 0.35),
                    backgroundColor: hexToRgba(activeHex, 0.12),
                  }}
                >
                  <SelectedIcon
                    className="h-5 w-5"
                    style={{ color: activeHex }}
                    aria-hidden="true"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#9ea4b0]">
                    <span style={{ color: activeHex }}>
                      <EditableText
                        value={selected2035.badge2035}
                        onCommit={(val) =>
                          updateMilieu2035(selected2035.id, { badge2035: val })
                        }
                      />
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{positionLabel}</span>
                  </div>
                  <h3 className="mt-0.5 font-display text-[19px] xl:text-[21px] font-semibold leading-snug text-white">
                    <EditableText
                      value={selected2035.name}
                      onCommit={(val) =>
                        updateMilieu2035(selected2035.id, { name: val })
                      }
                    />
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={onResetOverview}
                aria-label="Steckbrief schließen"
                data-testid="close-steckbrief-btn"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.04] text-[#9ea4b0] hover:bg-white/[0.1] hover:text-white cursor-pointer shrink-0 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="sidebar-scroll flex-1 overflow-y-auto px-5 py-3.5 xl:px-6 xl:py-4 space-y-3 xl:space-y-3.5">
              {/* Key Metrics */}
              <div
                className="grid grid-cols-2 gap-4 rounded-2xl border px-4 py-2.5 xl:py-3"
                style={{
                  borderColor: hexToRgba(activeHex, 0.2),
                  backgroundColor: hexToRgba(activeHex, 0.06),
                }}
              >
                <div>
                  <div className="text-xs font-medium text-[#cbd5e1]">
                    Bevölkerungsanteil
                  </div>
                  <div
                    className="mt-0.5 tabular-nums text-[24px] xl:text-[28px] font-semibold leading-none"
                    style={{ color: activeHex }}
                  >
                    <EditableNumber
                      value={selected2035.share2035}
                      min={0}
                      max={100}
                      step={0.5}
                      suffix=" %"
                      onCommit={(val) =>
                        updateMilieu2035(selected2035.id, { share2035: val })
                      }
                    />
                  </div>
                </div>
                <div>
                  <div className="text-xs font-medium text-[#cbd5e1]">
                    Krisenresilienz (Z-Achse)
                  </div>
                  <div className="mt-0.5 tabular-nums text-[24px] xl:text-[28px] font-semibold leading-none text-white">
                    <EditableNumber
                      value={selected2035.resilienceScore}
                      min={0}
                      max={100}
                      step={1}
                      onCommit={(val) =>
                        updateMilieu2035(selected2035.id, {
                          resilienceScore: val,
                        })
                      }
                    />
                    <span className="text-xs font-normal text-[#9ea4b0]">
                      {' '}
                      / 100
                    </span>
                  </div>
                  <div
                    className="mt-2 h-2.5 w-full overflow-hidden rounded-full"
                    style={{ backgroundColor: hexToRgba(activeHex, 0.14) }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${selected2035.resilienceScore}%`,
                        backgroundColor: activeHex,
                      }}
                    />
                  </div>
                  <div className="mt-1.5 text-[11px] text-[#9ea4b0]">
                    KI-Job · Geldpolster · Energie &amp; Anpassung
                  </div>
                </div>
              </div>

              <div>
                <div
                  className="text-xs font-semibold uppercase tracking-wide"
                  style={{ color: activeHex }}
                >
                  Auf einen Blick
                </div>
                <p className="mt-1 text-[14px] xl:text-[15px] leading-snug text-[#f1f5f9]">
                  <EditableText
                    value={selected2035.causalChainSummary}
                    multiline
                    onCommit={(val) =>
                      updateMilieu2035(selected2035.id, {
                        causalChainSummary: val,
                      })
                    }
                  />
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 border-t border-white/[0.08] pt-3 lg:grid-cols-2">
                <div>
                  <div className="flex items-center gap-1.5 text-[13px] font-semibold text-white">
                    <Layers
                      className="h-3.5 w-3.5 text-[#9ea4b0]"
                      aria-hidden="true"
                    />
                    <span>Wer gehört dazu?</span>
                  </div>
                  <p className="mt-1 text-[13.5px] xl:text-[14px] leading-relaxed text-[#cbd5e1]">
                    <EditableText
                      value={selected2035.detailedProfile}
                      multiline
                      onCommit={(val) =>
                        updateMilieu2035(selected2035.id, {
                          detailedProfile: val,
                        })
                      }
                    />
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-1.5 text-[13px] font-semibold text-white">
                    <ShieldCheck
                      className="h-3.5 w-3.5 shrink-0"
                      style={{ color: activeHex }}
                      aria-hidden="true"
                    />
                    <span>
                      Krisenresilienz ·{' '}
                      <EditableText
                        value={selected2035.resilienceRatingLabel}
                        onCommit={(val) =>
                          updateMilieu2035(selected2035.id, {
                            resilienceRatingLabel: val,
                          })
                        }
                      />
                    </span>
                  </div>
                  <p className="mt-1 text-[13.5px] xl:text-[14px] leading-relaxed text-[#cbd5e1]">
                    <EditableText
                      value={selected2035.resilienceMechanism}
                      multiline
                      onCommit={(val) =>
                        updateMilieu2035(selected2035.id, {
                          resilienceMechanism: val,
                        })
                      }
                    />
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 border-t border-white/[0.08] pt-3 lg:grid-cols-2">
                <div>
                  <div className="flex items-center gap-1.5 text-[13px] font-semibold text-white">
                    <Compass
                      className="h-3.5 w-3.5 text-[#9ea4b0]"
                      aria-hidden="true"
                    />
                    <span>Lage &amp; Werte</span>
                  </div>
                  <p className="mt-1 text-[13.5px] xl:text-[14px] leading-snug text-[#cbd5e1]">
                    <EditableText
                      value={selected2035.socialLayerLabel}
                      multiline
                      onCommit={(val) =>
                        updateMilieu2035(selected2035.id, {
                          socialLayerLabel: val,
                        })
                      }
                    />
                  </p>
                  <p className="mt-0.5 text-xs leading-snug text-[#9ea4b0]">
                    <EditableText
                      value={selected2035.valueOrientationLabel}
                      multiline
                      onCommit={(val) =>
                        updateMilieu2035(selected2035.id, {
                          valueOrientationLabel: val,
                        })
                      }
                    />
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-1.5 text-[13px] font-semibold text-white">
                    <GitBranch
                      className="h-3.5 w-3.5 text-[#9ea4b0]"
                      aria-hidden="true"
                    />
                    <span>Woher kommt die Gruppe?</span>
                  </div>
                  <p className="mt-1 text-[13.5px] xl:text-[14px] leading-relaxed text-[#cbd5e1]">
                    <EditableText
                      value={selected2035.originFrom2026}
                      multiline
                      onCommit={(val) =>
                        updateMilieu2035(selected2035.id, {
                          originFrom2026: val,
                        })
                      }
                    />
                  </p>
                </div>
              </div>

              <div className="border-t border-white/[0.08] pt-3">
                <div className="text-[13px] font-semibold text-white">
                  Warum läuft es 2035 so?
                </div>
                <ol className="mt-1.5 space-y-1.5 text-[13.5px] xl:text-[14px] leading-snug text-[#cbd5e1]">
                  {selected2035.causalChain.map((step, i) => (
                    <li key={i} className="flex gap-2.5">
                      <span
                        className="tabular-nums font-semibold shrink-0"
                        style={{ color: activeHex }}
                      >
                        0{i + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <EditableText
                          value={step}
                          multiline
                          onCommit={(val) =>
                            updateMilieu2035ChainStep(
                              selected2035.id,
                              i,
                              val,
                            )
                          }
                        />
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </>
        )}

        {selected2026 && (
          <>
            <div className="flex items-start justify-between gap-3 border-b border-white/[0.09] px-6 py-5">
              <div className="flex items-start gap-3.5 min-w-0">
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border"
                  style={{
                    borderColor: hexToRgba(activeHex, 0.35),
                    backgroundColor: hexToRgba(activeHex, 0.12),
                  }}
                >
                  <Layers
                    className="h-5 w-5"
                    style={{ color: activeHex }}
                    aria-hidden="true"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-[#9ea4b0]">
                    <span style={{ color: activeHex }}>SINUS 2026 (2D)</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{positionLabel}</span>
                  </div>
                  <h3 className="mt-1 font-display text-[22px] font-semibold leading-snug text-white">
                    <EditableText
                      value={selected2026.name}
                      onCommit={(val) =>
                        updateMilieu2026(selected2026.id, { name: val })
                      }
                    />
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={onResetOverview}
                aria-label="Steckbrief schließen"
                data-testid="close-steckbrief-btn"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.04] text-[#9ea4b0] hover:bg-white/[0.1] hover:text-white cursor-pointer shrink-0 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="sidebar-scroll flex-1 overflow-y-auto px-6 py-5 space-y-5">
              <div
                className="rounded-2xl border p-4"
                style={{
                  borderColor: hexToRgba(activeHex, 0.2),
                  backgroundColor: hexToRgba(activeHex, 0.06),
                }}
              >
                <div className="text-sm font-medium text-[#cbd5e1]">
                  Bevölkerungsanteil 2026
                </div>
                <div
                  className="mt-1 tabular-nums text-[26px] font-semibold leading-none"
                  style={{ color: activeHex }}
                >
                  <EditableNumber
                    value={selected2026.share2026}
                    min={0}
                    max={100}
                    step={0.5}
                    suffix=" %"
                    onCommit={(val) =>
                      updateMilieu2026(selected2026.id, { share2026: val })
                    }
                  />
                </div>
              </div>

              <div>
                <div className="text-sm font-semibold text-white">
                  Wo liegt die Gruppe 2026?
                </div>
                <p className="mt-1.5 text-[15px] leading-relaxed text-[#cbd5e1]">
                  <EditableText
                    value={selected2026.socialLayer}
                    onCommit={(val) =>
                      updateMilieu2026(selected2026.id, { socialLayer: val })
                    }
                  />{' '}
                  ·{' '}
                  <EditableText
                    value={selected2026.valueOrientation}
                    onCommit={(val) =>
                      updateMilieu2026(selected2026.id, {
                        valueOrientation: val,
                      })
                    }
                  />
                </p>
              </div>

              <div>
                <div className="text-sm font-semibold text-white">
                  Wer gehört 2026 dazu?
                </div>
                <p className="mt-1.5 text-[15px] leading-relaxed text-[#cbd5e1]">
                  <EditableText
                    value={selected2026.description}
                    multiline
                    onCommit={(val) =>
                      updateMilieu2026(selected2026.id, { description: val })
                    }
                  />
                </p>
              </div>

              <div className="border-t border-white/[0.08] pt-4">
                <div className="text-sm font-semibold text-white">
                  Entwicklung bis 2035
                </div>
                <p className="mt-1.5 text-[15px] leading-relaxed text-[#f1f5f9]">
                  <EditableText
                    value={selected2026.evolvesInto}
                    multiline
                    onCommit={(val) =>
                      updateMilieu2026(selected2026.id, { evolvesInto: val })
                    }
                  />
                </p>
              </div>
            </div>
          </>
        )}

        {onFocusInFlow && (selected2035 || selected2026) && (
          <div className="border-t border-white/[0.08] bg-[#0b0d12] px-5 py-2">
            <button
              type="button"
              onClick={() =>
                onFocusInFlow(
                  selected2035
                    ? { side: '2035', id: selected2035.id }
                    : { side: '2026', id: selected2026!.id },
                )
              }
              data-testid="focus-in-flow-btn"
              className="inline-flex min-h-[34px] w-full items-center justify-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.04] px-4 py-1 text-[13px] font-medium text-[#e2e8f0] hover:border-white/[0.26] hover:bg-white/[0.09] hover:text-white cursor-pointer transition-colors"
            >
              <GitBranch className="h-3.5 w-3.5" style={{ color: activeHex }} aria-hidden="true" />
              <span>
                {selected2035
                  ? 'Herkunft im Diagramm ansehen'
                  : 'Aufspaltung im Diagramm ansehen'}
              </span>
            </button>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 border-t border-white/[0.08] bg-[#0b0d12] px-5 py-2.5">
          <button
            type="button"
            onClick={() => onStep2035(-1)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.04] px-3.5 py-1.5 text-[13px] font-medium text-[#e2e8f0] hover:bg-white/[0.09] hover:text-white cursor-pointer transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Vorheriges</span>
          </button>
          <span className="text-[13px] font-medium tabular-nums text-[#8a8f98]">
            {positionLabel}
          </span>
          <button
            type="button"
            onClick={() => onStep2035(1)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.04] px-3.5 py-1.5 text-[13px] font-medium text-[#e2e8f0] hover:bg-white/[0.09] hover:text-white cursor-pointer transition-colors"
          >
            <span>Nächstes</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </motion.aside>
    );
  };

  const renderMobileBottomPane = () => {
    if (!isMobile) return null;

    // Overview state: prominent arrow tour bar embedded right inside the 3D window
    if (!selected2035 && !selected2026) {
      return (
        <div className="shrink-0 border-t border-white/[0.09] bg-[#0c0e14]/95 px-3 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => handleMobileStep(-1)}
              data-testid="mobile-tour-prev-btn"
              aria-label="Vorheriges Milieu anzeigen"
              className="inline-flex min-h-[44px] min-w-[48px] items-center justify-center rounded-2xl border border-white/[0.14] bg-white/[0.05] text-[#f7f8f8] active:scale-[0.97] hover:bg-white/[0.1] cursor-pointer transition-all"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => handleMobileStep(1)}
              className="flex flex-1 flex-col items-center justify-center rounded-2xl px-2 py-1 text-center cursor-pointer"
            >
              <span className="text-sm font-semibold text-[#f7f8f8]">
                {mode === '2035'
                  ? '6 Milieus mit Pfeilen entdecken'
                  : '10 Milieus (2026) entdecken'}
              </span>
              <span className="text-xs text-[#9ea4b0]">
                Insel tippen oder ← / → drücken
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleMobileStep(1)}
              data-testid="mobile-tour-next-btn"
              aria-label="Nächstes Milieu anzeigen"
              style={{ backgroundColor: PASTEL_MINT }}
              className="inline-flex min-h-[44px] min-w-[48px] items-center justify-center rounded-2xl font-semibold text-[#040406] active:scale-[0.97] cursor-pointer transition-all shadow-sm"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      );
    }

    // Selected state: Simultaneous split view (3D canvas on top, description + arrows below — zero page scroll!)
    return (
      <motion.aside
        key={`mobile-split-${selected2035 ? selected2035.id : selected2026?.id}`}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 12 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        aria-label="Milieu-Steckbrief"
        data-testid="milieu-steckbrief"
        style={{
          borderColor: hexToRgba(activeHex, 0.28),
          background: `linear-gradient(180deg, ${hexToRgba(activeHex, 0.09)} 0%, rgba(12, 14, 20, 0.98) 38%, rgba(9, 10, 14, 0.99) 100%)`,
        }}
        className={`shrink-0 flex flex-col overflow-hidden border-t ${
          mobileDetailsOpen ? 'h-[57%] min-h-[260px]' : 'h-[47%] min-h-[225px]'
        }`}
      >
        <div
          className="h-1 w-full shrink-0"
          style={{ backgroundColor: activeHex }}
        />

        {/* Compact Top Arrow Navigation + Title Bar */}
        <div className="flex items-center gap-2 border-b border-white/[0.08] px-3 py-2">
          <button
            type="button"
            onClick={() => handleMobileStep(-1)}
            data-testid="mobile-tour-prev-btn"
            aria-label="Vorheriges Milieu"
            style={{
              borderColor: hexToRgba(activeHex, 0.32),
              backgroundColor: hexToRgba(activeHex, 0.08),
            }}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border text-[#f7f8f8] active:scale-[0.96] cursor-pointer transition-transform"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="min-w-0 flex-1 text-center px-1">
            <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-[#9ea4b0]">
              <span className="tabular-nums font-semibold" style={{ color: activeHex }}>
                {positionLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span className="truncate">
                {selected2035 ? selected2035.badge2035 : 'SINUS 2026'}
              </span>
            </div>
            <h3 className="mt-0.5 font-display text-base font-semibold leading-tight break-words text-white">
              {selected2035 ? (
                <EditableText
                  value={selected2035.shortName}
                  onCommit={(val) =>
                    updateMilieu2035(selected2035.id, { shortName: val })
                  }
                />
              ) : selected2026 ? (
                <EditableText
                  value={selected2026.shortName}
                  onCommit={(val) =>
                    updateMilieu2026(selected2026.id, { shortName: val })
                  }
                />
              ) : null}
            </h3>
          </div>

          <button
            type="button"
            onClick={() => handleMobileStep(1)}
            data-testid="mobile-tour-next-btn"
            aria-label="Nächstes Milieu"
            style={{
              borderColor: hexToRgba(activeHex, 0.32),
              backgroundColor: hexToRgba(activeHex, 0.08),
            }}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border text-[#f7f8f8] active:scale-[0.96] cursor-pointer transition-transform"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onResetOverview}
            aria-label="Steckbrief schließen"
            data-testid="close-steckbrief-btn"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/[0.12] bg-white/[0.04] text-[#9ea4b0] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Description & Metrics Inside Split Pane */}
        <div className="sidebar-scroll flex-1 overflow-y-auto px-3.5 py-2.5 space-y-2.5">
          {selected2035 ? (
            <>
              {/* Compact Pastel Metric Strip */}
              <div
                className="flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5"
                style={{
                  borderColor: hexToRgba(activeHex, 0.22),
                  backgroundColor: hexToRgba(activeHex, 0.07),
                }}
              >
                <div>
                  <span className="text-xs font-medium text-[#cbd5e1]">
                    Anteil 2035
                  </span>
                  <div
                    className="tabular-nums text-lg font-semibold leading-tight"
                    style={{ color: activeHex }}
                  >
                    <EditableNumber
                      value={selected2035.share2035}
                      min={0}
                      max={100}
                      step={0.5}
                      suffix=" %"
                      onCommit={(val) =>
                        updateMilieu2035(selected2035.id, { share2035: val })
                      }
                    />
                  </div>
                </div>

                <div className="flex-1 max-w-[165px]">
                  <div className="flex items-center justify-between text-xs font-medium text-[#cbd5e1]">
                    <span>Krisenresilienz</span>
                    <span className="tabular-nums font-semibold text-white">
                      {selected2035.resilienceScore}/100
                    </span>
                  </div>
                  <div
                    className="mt-1.5 h-3 w-full overflow-hidden rounded-full"
                    style={{ backgroundColor: hexToRgba(activeHex, 0.16) }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${selected2035.resilienceScore}%`,
                        backgroundColor: activeHex,
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Immediately visible summary */}
              <p className="text-sm leading-relaxed text-[#f1f5f9]">
                <EditableText
                  value={selected2035.causalChainSummary}
                  multiline
                  onCommit={(val) =>
                    updateMilieu2035(selected2035.id, {
                      causalChainSummary: val,
                    })
                  }
                />
              </p>

              <button
                type="button"
                onClick={() => setMobileDetailsOpen((prev) => !prev)}
                data-testid="toggle-mobile-details-btn"
                className="flex min-h-[40px] w-full items-center justify-center gap-2 rounded-2xl border border-white/[0.12] bg-white/[0.04] px-3 py-2 text-[13px] font-medium text-[#e2e8f0] hover:bg-white/[0.08] cursor-pointer transition-colors"
              >
                <span>
                  {mobileDetailsOpen
                    ? 'Weniger Details'
                    : 'Wer & Woher'}
                </span>
                {mobileDetailsOpen ? (
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                )}
              </button>

              {mobileDetailsOpen && (
                <div className="space-y-3 border-t border-white/[0.08] pt-3 pb-2 text-sm leading-relaxed text-[#cbd5e1]">
                  <div>
                    <div className="font-semibold text-white">
                      Wer gehört dazu?
                    </div>
                    <p className="mt-0.5">
                      <EditableText
                        value={selected2035.detailedProfile}
                        multiline
                        onCommit={(val) =>
                          updateMilieu2035(selected2035.id, {
                            detailedProfile: val,
                          })
                        }
                      />
                    </p>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 font-semibold text-white">
                      <ShieldCheck
                        className="h-3.5 w-3.5 shrink-0"
                        style={{ color: activeHex }}
                        aria-hidden="true"
                      />
                      <span>
                        Schutz vor Krisen (
                        <EditableText
                          value={selected2035.resilienceRatingLabel}
                          onCommit={(val) =>
                            updateMilieu2035(selected2035.id, {
                              resilienceRatingLabel: val,
                            })
                          }
                        />
                        )
                      </span>
                    </div>
                    <p className="mt-0.5">
                      <EditableText
                        value={selected2035.resilienceMechanism}
                        multiline
                        onCommit={(val) =>
                          updateMilieu2035(selected2035.id, {
                            resilienceMechanism: val,
                          })
                        }
                      />
                    </p>
                  </div>
                  <div>
                    <div className="font-semibold text-white">
                      Lage &amp; Werte
                    </div>
                    <p className="mt-0.5">
                      <EditableText
                        value={selected2035.socialLayerLabel}
                        multiline
                        onCommit={(val) =>
                          updateMilieu2035(selected2035.id, {
                            socialLayerLabel: val,
                          })
                        }
                      />
                    </p>
                  </div>
                  <div>
                    <div className="font-semibold text-white">
                      Woher kommt die Gruppe?
                    </div>
                    <p className="mt-0.5">
                      <EditableText
                        value={selected2035.originFrom2026}
                        multiline
                        onCommit={(val) =>
                          updateMilieu2035(selected2035.id, {
                            originFrom2026: val,
                          })
                        }
                      />
                    </p>
                  </div>
                  <div>
                    <div className="font-semibold text-white">
                      Warum läuft es 2035 so?
                    </div>
                    <ol className="mt-1 space-y-1.5">
                      {selected2035.causalChain.map((step, i) => (
                        <li key={i} className="flex gap-2">
                          <span
                            className="tabular-nums font-semibold shrink-0"
                            style={{ color: activeHex }}
                          >
                            0{i + 1}
                          </span>
                          <span className="min-w-0 flex-1">
                            <EditableText
                              value={step}
                              multiline
                              onCommit={(val) =>
                                updateMilieu2035ChainStep(
                                  selected2035.id,
                                  i,
                                  val,
                                )
                              }
                            />
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                  {onFocusInFlow && (
                    <button
                      type="button"
                      onClick={() =>
                        onFocusInFlow({ side: '2035', id: selected2035.id })
                      }
                      data-testid="mobile-focus-in-flow-btn"
                      className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-2xl border border-white/[0.14] bg-white/[0.05] px-3 py-2 text-xs font-semibold text-[#f7f8f8] hover:bg-white/[0.1] cursor-pointer"
                    >
                      <GitBranch className="h-3.5 w-3.5" style={{ color: activeHex }} aria-hidden="true" />
                      <span>Herkunft im Diagramm ansehen</span>
                    </button>
                  )}
                </div>
              )}
            </>
          ) : (
            selected2026 && (
              <>
                <div
                  className="flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2"
                  style={{
                    borderColor: hexToRgba(activeHex, 0.22),
                    backgroundColor: hexToRgba(activeHex, 0.07),
                  }}
                >
                  <span className="text-xs font-medium text-[#cbd5e1]">
                    Bevölkerungsanteil 2026
                  </span>
                  <span
                    className="tabular-nums text-lg font-semibold"
                    style={{ color: activeHex }}
                  >
                    <EditableNumber
                      value={selected2026.share2026}
                      min={0}
                      max={100}
                      step={0.5}
                      suffix=" %"
                      onCommit={(val) =>
                        updateMilieu2026(selected2026.id, { share2026: val })
                      }
                    />
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-[#f1f5f9]">
                  <EditableText
                    value={selected2026.description}
                    multiline
                    onCommit={(val) =>
                      updateMilieu2026(selected2026.id, { description: val })
                    }
                  />
                </p>

                <button
                  type="button"
                  onClick={() => setMobileDetailsOpen((prev) => !prev)}
                  data-testid="toggle-mobile-details-btn"
                  className="flex min-h-[40px] w-full items-center justify-center gap-2 rounded-2xl border border-white/[0.12] bg-white/[0.04] px-3 py-2 text-[13px] font-medium text-[#e2e8f0] hover:bg-white/[0.08] cursor-pointer transition-colors"
                >
                  <span>
                    {mobileDetailsOpen
                      ? 'Weniger Details'
                      : 'Wo liegt sie & wie geht es weiter?'}
                  </span>
                  {mobileDetailsOpen ? (
                    <ChevronUp className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>

                {mobileDetailsOpen && (
                  <div className="space-y-2.5 border-t border-white/[0.08] pt-3 pb-2 text-sm leading-relaxed text-[#cbd5e1]">
                    <div>
                      <div className="font-semibold text-white">
                        Wo liegt die Gruppe 2026?
                      </div>
                      <p className="mt-0.5">
                        <EditableText
                          value={selected2026.socialLayer}
                          onCommit={(val) =>
                            updateMilieu2026(selected2026.id, {
                              socialLayer: val,
                            })
                          }
                        />{' '}
                        ·{' '}
                        <EditableText
                          value={selected2026.valueOrientation}
                          onCommit={(val) =>
                            updateMilieu2026(selected2026.id, {
                              valueOrientation: val,
                            })
                          }
                        />
                      </p>
                    </div>
                    <div>
                      <div className="font-semibold text-white">
                        Entwicklung bis 2035
                      </div>
                      <p className="mt-0.5 text-[#f1f5f9]">
                        <EditableText
                          value={selected2026.evolvesInto}
                          multiline
                          onCommit={(val) =>
                            updateMilieu2026(selected2026.id, {
                              evolvesInto: val,
                            })
                          }
                        />
                      </p>
                    </div>
                    {onFocusInFlow && (
                      <button
                        type="button"
                        onClick={() =>
                          onFocusInFlow({ side: '2026', id: selected2026.id })
                        }
                        data-testid="mobile-focus-in-flow-btn"
                        className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-2xl border border-white/[0.14] bg-white/[0.05] px-3 py-2 text-xs font-semibold text-[#f7f8f8] hover:bg-white/[0.1] cursor-pointer"
                      >
                      <GitBranch className="h-3.5 w-3.5" style={{ color: activeHex }} aria-hidden="true" />
                      <span>Aufspaltung im Diagramm ansehen</span>
                    </button>
                    )}
                  </div>
                )}
              </>
            )
          )}
        </div>
      </motion.aside>
    );
  };

  return (
    <section
      id="modell-3d"
      className="section-anchor relative border-t border-white/[0.07] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-[1440px] 2xl:max-w-[1640px] px-3.5 sm:px-6 lg:px-8">
        {/* Editorial Header */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end"
        >
          <div className="lg:col-span-7">
            <p className="text-sm font-medium tracking-wide text-[#9ea4b0]">
              <EditableText
                value={meta.stageEyebrow}
                onCommit={(val) =>
                  updateSectionDraft('meta', (p) => ({
                    ...p,
                    stageEyebrow: val,
                  }))
                }
              />
            </p>
            <h2 className="mt-1 font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[#f7f8f8] leading-[1.08] text-balance">
              <EditableText
                value={meta.stageHeadline}
                multiline
                onCommit={(val) =>
                  updateSectionDraft('meta', (p) => ({
                    ...p,
                    stageHeadline: val,
                  }))
                }
              />
            </h2>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-3.5 lg:items-end">
            <p className="hidden sm:block text-base sm:text-[17px] leading-relaxed text-[#b4bac4] lg:text-right max-w-lg text-balance">
              <EditableText
                value={meta.stageDescription}
                multiline
                onCommit={(val) =>
                  updateSectionDraft('meta', (p) => ({
                    ...p,
                    stageDescription: val,
                  }))
                }
              />
            </p>

            {/* Animated Segmented Mode Toggle */}
            <div
              role="group"
              aria-label="Modelljahr umschalten"
              className="grid grid-cols-2 w-full sm:w-auto sm:inline-flex items-center gap-1 rounded-full border border-white/[0.1] bg-[#0b0d11] p-1 shadow-[0_1px_0_0_rgba(255,255,255,0.06)_inset]"
            >
              <button
                type="button"
                onClick={() => onChangeMode('2026')}
                data-testid="toggle-mode-2026"
                aria-pressed={mode === '2026'}
                className={`relative min-h-[42px] rounded-full px-3.5 sm:px-4 py-2 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap text-center ${
                  mode === '2026'
                    ? 'text-[#040406] font-semibold'
                    : 'text-[#9ea4b0] hover:text-[#f7f8f8]'
                }`}
              >
                {mode === '2026' && (
                  <motion.span
                    layoutId="hero-mode-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-[#f7f8f8] shadow-sm"
                  />
                )}
                <span className="relative z-10 sm:hidden">2026 · 2D (10)</span>
                <span className="relative z-10 hidden sm:inline">
                  <EditableText
                    value={meta.stageMode2026Label}
                    onCommit={(val) =>
                      updateSectionDraft('meta', (p) => ({
                        ...p,
                        stageMode2026Label: val,
                      }))
                    }
                  />
                </span>
              </button>
              <button
                type="button"
                onClick={() => onChangeMode('2035')}
                data-testid="toggle-mode-2035"
                aria-pressed={mode === '2035'}
                className={`relative min-h-[42px] rounded-full px-3.5 sm:px-4 py-2 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap text-center ${
                  mode === '2035'
                    ? 'text-[#040406] font-semibold'
                    : 'text-[#9ea4b0] hover:text-[#f7f8f8]'
                }`}
              >
                {mode === '2035' && (
                  <motion.span
                    layoutId="hero-mode-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-[#f7f8f8] shadow-sm"
                  />
                )}
                <span className="relative z-10 sm:hidden">2035 · 3D (6)</span>
                <span className="relative z-10 hidden sm:inline">
                  <EditableText
                    value={meta.stageMode2035Label}
                    onCommit={(val) =>
                      updateSectionDraft('meta', (p) => ({
                        ...p,
                        stageMode2035Label: val,
                      }))
                    }
                  />
                </span>
              </button>
            </div>
          </div>
        </motion.div>

        {/* Architectural 3D Stage Window (on mobile, contains BOTH canvas AND arrow-driven description simultaneously) */}
        <div
          ref={stageBoxRef}
          data-testid="three-stage-box"
          data-fullscreen={isFullscreen ? 'true' : 'false'}
          data-mode={mode}
          data-selected={selection ? `${selection.kind}:${selection.id}` : 'none'}
          className={
            isFullscreen
              ? 'fixed inset-0 z-50 flex h-[100dvh] w-screen flex-col overflow-hidden bg-[#040406]'
              : 'linear-fade-window relative mt-4 sm:mt-6 flex h-[calc(100dvh-6.25rem)] min-h-[500px] max-h-[710px] sm:h-[78vh] sm:min-h-[620px] lg:h-[82vh] sm:max-h-[920px] w-full flex-col overflow-hidden rounded-3xl scroll-mt-20'
          }
        >
          {/* Window Top Chrome */}
          <div className="shrink-0 border-b border-white/[0.08] bg-[#0b0d11]/95">
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-5 sm:py-3">
              <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto sidebar-scroll">
                <button
                  type="button"
                  onClick={onResetOverview}
                  data-testid="reset-camera-btn"
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.04] px-3 sm:px-3.5 py-1.5 text-[13px] font-medium text-[#e2e8f0] hover:bg-white/[0.1] hover:text-white cursor-pointer transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Übersicht</span>
                </button>

                <div
                  role="group"
                  aria-label="3D-Ansicht zoomen"
                  className="inline-flex shrink-0 items-center rounded-full border border-white/[0.12] bg-white/[0.04] p-0.5"
                >
                  <button
                    type="button"
                    onClick={() => onZoomStep('out')}
                    data-testid="zoom-out-btn"
                    aria-label="Herauszoomen"
                    title="Herauszoomen"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#e2e8f0] hover:bg-white/[0.1] hover:text-white cursor-pointer transition-colors"
                  >
                    <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onZoomStep('in')}
                    data-testid="zoom-in-btn"
                    aria-label="Heranzoomen"
                    title="Heranzoomen"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#e2e8f0] hover:bg-white/[0.1] hover:text-white cursor-pointer transition-colors"
                  >
                    <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={toggleFullscreen}
                  data-testid="fullscreen-toggle-btn"
                  aria-label={
                    isFullscreen ? 'Vollbild verlassen' : 'Im Vollbild vergrößern'
                  }
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.04] px-3 sm:px-3.5 py-1.5 text-[13px] font-medium text-[#e2e8f0] hover:bg-white/[0.1] hover:text-white cursor-pointer transition-colors"
                >
                  {isFullscreen ? (
                    <>
                      <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Verkleinern</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Vollbild</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onOpenShare}
                  data-testid="open-share-btn"
                  aria-label="Vorschau-Link teilen"
                  title="Teilen"
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.04] px-3 sm:px-3.5 py-1.5 text-[13px] font-medium text-[#e2e8f0] hover:bg-white/[0.1] hover:text-white cursor-pointer transition-colors"
                >
                  <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Teilen</span>
                </button>

                {onExportPng && (
                  <button
                    type="button"
                    onClick={onExportPng}
                    data-testid="export-3d-png-btn"
                    aria-label="3D-Ansicht als PNG herunterladen"
                    title="PNG-Screenshot herunterladen"
                    className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.04] px-3 sm:px-3.5 py-1.5 text-[13px] font-medium text-[#e2e8f0] hover:bg-white/[0.1] hover:text-white cursor-pointer transition-colors"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">PNG</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2.5">
                {crowdCount > 0 && timelineProgress >= 0.45 && (
                  <span
                    data-testid="crowd-points-indicator"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#cbd5e1] tabular-nums"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: PASTEL_MINT }}
                      aria-hidden="true"
                    />
                    {crowdCount} Live-Punkte aktiv
                  </span>
                )}
                <span className="hidden lg:inline-block text-[13px] text-[#8a8f98]">
                  Ziehen zum Drehen · +/− zum Zoomen · Insel wählen
                </span>

                {isFullscreen && (
                  <div className="inline-flex items-center gap-1 rounded-full border border-white/[0.12] bg-[#14161b] p-1">
                    <button
                      type="button"
                      onClick={() => onChangeMode('2026')}
                      className={`rounded-full px-3 py-1 text-[13px] font-medium cursor-pointer transition-colors ${
                        mode === '2026'
                          ? 'bg-[#f7f8f8] text-[#08090a] font-semibold'
                          : 'text-[#9ea4b0] hover:text-white'
                      }`}
                    >
                      2026 (2D)
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeMode('2035')}
                      className={`rounded-full px-3 py-1 text-[13px] font-medium cursor-pointer transition-colors ${
                        mode === '2035'
                          ? 'bg-[#f7f8f8] text-[#08090a] font-semibold'
                          : 'text-[#9ea4b0] hover:text-white'
                      }`}
                    >
                      2035 (3D)
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Continuous Year / Morph Scrubber Bar (2026 <-> 2035) */}
            <div className="flex items-center gap-2.5 sm:gap-3 border-t border-white/[0.06] bg-[#080a0e]/90 px-3 py-1.5 sm:px-5 sm:py-2">
              <button
                type="button"
                onClick={() => onChangeMode('2026')}
                className={`text-xs font-semibold tabular-nums whitespace-nowrap cursor-pointer transition-colors ${
                  timelineProgress < 0.45
                    ? 'text-[#f7f8f8]'
                    : 'text-[#8a8f98] hover:text-[#cbd5e1]'
                }`}
              >
                2026 (2D)
              </button>

              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={timelineProgress}
                onChange={(e) => onTransitionProgressChange(parseFloat(e.target.value))}
                data-testid="timeline-scrubber"
                aria-label="Zeitstrahl zwischen 2026 und 2035 stufenlos steuern"
                className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-white/[0.12] accent-[#7BE0B8]"
              />

              <button
                type="button"
                onClick={() => onChangeMode('2035')}
                className={`text-xs font-semibold tabular-nums whitespace-nowrap cursor-pointer transition-colors ${
                  timelineProgress >= 0.45
                    ? 'text-[#f7f8f8]'
                    : 'text-[#8a8f98] hover:text-[#cbd5e1]'
                }`}
              >
                2035 (3D)
              </button>

              <span
                data-testid="timeline-year-readout"
                className="hidden sm:inline-flex items-center gap-1.5 border-l border-white/[0.1] pl-3 text-xs font-semibold tabular-nums whitespace-nowrap"
                style={{ color: PASTEL_MINT }}
              >
                <span>Jahr {Math.round(2026 + timelineProgress * 9)}</span>
                <span className="text-[#8a8f98] font-normal">
                  ·{' '}
                  {timelineProgress < 0.25
                    ? '2D-Basis'
                    : timelineProgress > 0.75
                      ? '3D-Krisenschutz'
                      : 'Übergang'}
                </span>
              </span>
            </div>
          </div>

          {/* Interactive 3D Viewport Canvas Area */}
          <div className="relative flex-1 min-h-[190px] w-full overflow-hidden bg-[#040406]">
            {/* Isolated WebGL Canvas Mount */}
            <div
              ref={canvasMountRef}
              data-testid="three-canvas-host"
              className="absolute inset-0 h-full w-full z-0"
            />

            {/* Soft bottom dissolve */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#040406]/85 to-transparent z-[1]"
            />

            {/* WebGL Context Lost Fallback */}
            {contextLost && (
              <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#0b0c0e]/95 p-6 text-center">
                <div className="linear-surface max-w-md rounded-2xl p-6">
                  <h2 className="font-display text-lg font-semibold text-[#f7f8f8]">
                    3D-Grafikkontext unterbrochen
                  </h2>
                  <p className="mt-2 text-sm text-[#9ea4b0]">
                    Die WebGL-Szene wird automatisch neu initialisiert.
                  </p>
                </div>
              </div>
            )}

            {/* User Self-Test 3D Marker Badge */}
            <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
              <div
                ref={userMarkerLabelRef}
                data-testid="user-marker-label"
                style={{ opacity: 0, borderColor: hexToRgba(PASTEL_MINT, 0.55) }}
                className="absolute top-0 left-0 rounded-xl border bg-[#f7f8f8] px-3 py-1.5 text-[#08090a] shadow-lg"
              >
                <div className="text-xs font-semibold whitespace-nowrap">
                  Dein Standort 2035
                </div>
                {userResultCoords && (
                  <div className="tabular-nums text-xs text-[#475569] whitespace-nowrap">
                    X {Math.round(userResultCoords.uX)} · Y{' '}
                    {Math.round(userResultCoords.uY)} · Z{' '}
                    {Math.round(userResultCoords.uZ)}
                  </div>
                )}
              </div>
            </div>

            {/* Compact Axis Reference Key (Tablet/Desktop) */}
            <div
              aria-label="Achsenorientierung"
              className={`${
                canInlineEdit ? 'pointer-events-auto' : 'pointer-events-none'
              } absolute bottom-3.5 left-3.5 z-10 hidden sm:flex flex-col gap-1.5 rounded-2xl border border-white/[0.1] bg-[#0c0e12]/90 px-4 py-3 shadow-lg`}
            >
              <div className="flex items-center gap-2 text-[13px] text-[#cbd5e1]">
                <span className="tabular-nums font-semibold text-white">X</span>
                <span>
                  <EditableText
                    value={meta.stageAxisKeyX}
                    onCommit={(val) =>
                      updateSectionDraft('meta', (p) => ({
                        ...p,
                        stageAxisKeyX: val,
                      }))
                    }
                  />
                </span>
              </div>
              <div className="flex items-center gap-2 text-[13px] text-[#cbd5e1]">
                <span className="tabular-nums font-semibold text-white">Y</span>
                <span>
                  <EditableText
                    value={meta.stageAxisKeyY}
                    onCommit={(val) =>
                      updateSectionDraft('meta', (p) => ({
                        ...p,
                        stageAxisKeyY: val,
                      }))
                    }
                  />
                </span>
              </div>
              {mode === '2035' && (
                <div
                  className="flex items-center gap-2 text-[13px] font-medium"
                  style={{ color: PASTEL_MINT }}
                >
                  <span className="tabular-nums font-semibold">Z</span>
                  <span>
                    <EditableText
                      value={meta.stageAxisKeyZ}
                      onCommit={(val) =>
                        updateSectionDraft('meta', (p) => ({
                          ...p,
                          stageAxisKeyZ: val,
                        }))
                      }
                    />
                  </span>
                </div>
              )}
            </div>

            {/* Desktop/Tablet Right-Side Steckbrief Drawer */}
            <AnimatePresence>
              {!isMobile && renderDesktopOverlay()}
            </AnimatePresence>
          </div>

          {/* Desktop Quick-Select Strip for Direct Milieu Selection */}
          <div
            data-testid="stage-quick-select"
            aria-label="Schnellauswahl der Milieus"
            className="hidden sm:flex items-center gap-1.5 overflow-x-auto border-t border-white/[0.08] bg-[#0b0d11]/95 px-4 py-2 sidebar-scroll"
          >
            {mode === '2035'
              ? milieus2035.map((m) => {
                  const active = selection?.kind === '2035' && selection.id === m.id;
                  const pastel = toPastelHex(m.colorHex);
                  return (
                    <button
                      key={`qs-35-${m.id}`}
                      type="button"
                      onClick={() =>
                        active
                          ? onResetOverview()
                          : onSelectMilieu({ kind: '2035', id: m.id })
                      }
                      style={
                        active
                          ? {
                              borderColor: hexToRgba(pastel, 0.72),
                              backgroundColor: hexToRgba(pastel, 0.16),
                              color: '#ffffff',
                            }
                          : undefined
                      }
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-medium whitespace-nowrap cursor-pointer transition-colors ${
                        active
                          ? ''
                          : 'border-white/[0.1] bg-white/[0.03] text-[#cbd5e1] hover:border-white/[0.24] hover:bg-white/[0.08] hover:text-white'
                      }`}
                    >
                      <span
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: pastel }}
                        aria-hidden="true"
                      />
                      <span>{m.shortName}</span>
                      <span className="tabular-nums text-[#9ea4b0]">
                        {m.share2035} %
                      </span>
                    </button>
                  );
                })
              : milieus2026.map((c) => {
                  const active = selection?.kind === '2026' && selection.id === c.id;
                  const pastel = toPastelHex(c.colorHex);
                  return (
                    <button
                      key={`qs-26-${c.id}`}
                      type="button"
                      onClick={() =>
                        active
                          ? onResetOverview()
                          : onSelectMilieu({ kind: '2026', id: c.id })
                      }
                      style={
                        active
                          ? {
                              borderColor: hexToRgba(pastel, 0.72),
                              backgroundColor: hexToRgba(pastel, 0.16),
                              color: '#ffffff',
                            }
                          : undefined
                      }
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-medium whitespace-nowrap cursor-pointer transition-colors ${
                        active
                          ? ''
                          : 'border-white/[0.1] bg-white/[0.03] text-[#cbd5e1] hover:border-white/[0.24] hover:bg-white/[0.08] hover:text-white'
                      }`}
                    >
                      <span
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: pastel }}
                        aria-hidden="true"
                      />
                      <span>{c.shortName}</span>
                      <span className="tabular-nums text-[#9ea4b0]">
                        {c.share2026} %
                      </span>
                    </button>
                  );
                })}
          </div>

          {/* Mobile Simultaneous Split Description & Arrow Tour Embedded Directly Inside the Window */}
          <AnimatePresence mode="wait">
            {renderMobileBottomPane()}
          </AnimatePresence>
        </div>

        {/* Subtle Mobile Touch Cue Underneath */}
        <div className="mt-2.5 flex items-center justify-between gap-2 px-1 text-xs text-[#8a8f98] sm:hidden">
          <span>Wischen = Drehen · 2 Finger = Zoom</span>
          <span className="tabular-nums text-[#9ea4b0]">
            X Werte · Y Geld{mode === '2035' ? ' · Z Schutz' : ''}
          </span>
        </div>
      </div>
    </section>
  );
}
