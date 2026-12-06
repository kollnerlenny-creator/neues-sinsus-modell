import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Download,
  GitBranch,
  KeyRound,
  LogOut,
  Radio,
  RotateCcw,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSiteContent } from '../context/ContentContext';
import type { MilieuId } from '../data/milieus';
import {
  checkAlreadySubmitted,
  createLiveSurvey,
  fetchLiveSurvey,
  normalizeSurveyCode,
  submitLiveSurveyResponse,
  subscribeToSurveyResponses,
  type LiveSurveySession,
  type SurveyResponseDoc,
} from '../services/liveSurvey';
import type { SurveyCrowdPoint } from '../three/SinusSceneManager';
import { computeSankeyLayout } from '../utils/milieuFlows';
import { getMilieuIcon } from '../utils/milieuIcons';
import { PASTEL_MINT, hexToRgba, toPastelHex } from '../utils/pastelColor';
import { calculateSelfTestResult } from '../utils/selfTest';
import { EditableText } from './EditableText';
import { LiveSurveyHostPanel } from './LiveSurveyHostPanel';

interface SelfTestSectionProps {
  onViewResultIn3D: (
    milieuId: MilieuId,
    coords: { uX: number; uY: number; uZ: number },
  ) => void;
  onSurveyCrowdChange?: (points: SurveyCrowdPoint[]) => void;
  onFocusOriginInFlow?: (target: { side: '2026' | '2035'; id: string }) => void;
  initialSurveyCode?: string | null;
}

type SurveyMode = 'solo' | 'host' | 'participant';

export function SelfTestSection({
  onViewResultIn3D,
  onSurveyCrowdChange,
  onFocusOriginInFlow,
  initialSurveyCode,
}: SelfTestSectionProps) {
  const [surveyMode, setSurveyMode] = useState<SurveyMode>('solo');
  const [hostSession, setHostSession] = useState<LiveSurveySession | null>(null);
  const [hostResponses, setHostResponses] = useState<SurveyResponseDoc[]>([]);
  const [hostSyncError, setHostSyncError] = useState<string | null>(null);
  const [isCreatingSurvey, setIsCreatingSurvey] = useState(false);
  const [copiedResult, setCopiedResult] = useState(false);

  const [joinDrawerOpen, setJoinDrawerOpen] = useState(false);
  const [joinCodeInput, setJoinCodeInput] = useState(
    initialSurveyCode ? normalizeSurveyCode(initialSurveyCode) : '',
  );
  const [joinError, setJoinError] = useState<string | null>(null);
  const [isJoining, setIsJoining] = useState(false);
  const [activeRoom, setActiveRoom] = useState<LiveSurveySession | null>(null);

  const [step, setStep] = useState<number>(0); // 0..9 = questions, 10 = result
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitState, setSubmitState] = useState<
    'idle' | 'submitting' | 'submitted' | 'already_submitted' | 'error'
  >('idle');
  const [submitError, setSubmitError] = useState<string | null>(null);

  const advanceTimerRef = useRef<number | null>(null);
  const submittedForRoomRef = useRef<string | null>(null);

  const { content, updateSectionDraft, updateMilieu2035Field, canInlineEdit } =
    useSiteContent();
  const selfTest = content.self_test;
  const milieus = content.milieus_2035.milieus;

  const totalQuestions = selfTest.questions.length;
  const isResultStep = step >= totalQuestions;
  const currentQuestion = !isResultStep ? selfTest.questions[step] : null;
  const currentAnswer = currentQuestion ? answers[currentQuestion.id] : undefined;

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
      }
    };
  }, []);

  const result = useMemo(() => {
    if (!isResultStep) return null;
    return calculateSelfTestResult(answers, {
      questions: selfTest.questions,
      milieus,
      idealCoords: selfTest.idealCoords,
      secondSentences: selfTest.secondSentences,
    });
  }, [
    isResultStep,
    answers,
    selfTest.questions,
    milieus,
    selfTest.idealCoords,
    selfTest.secondSentences,
  ]);

  const originSources = useMemo(() => {
    if (!result) return [];
    const layout = computeSankeyLayout(
      content.milieus_2026.classicMilieus,
      milieus,
      {
        topY: 0,
        bottomY: 100,
        transitionOverrides: content.distribution.flowTransitions,
      },
    );
    const classicMap = new Map(layout.nodes2026.map((n) => [n.id, n]));
    return layout.links
      .filter((l) => l.targetId === result.topMatch.milieu.id)
      .sort((a, b) => b.pctOfTarget - a.pctOfTarget)
      .map((l) => {
        const srcNode = classicMap.get(l.sourceId);
        return {
          sourceId: l.sourceId,
          name: srcNode?.name ?? l.sourceId,
          shortName: srcNode?.shortName ?? l.sourceId,
          colorHex: l.sourceColorHex,
          pctOfTarget: l.pctOfTarget,
          points: l.points,
        };
      });
  }, [
    result,
    content.milieus_2026.classicMilieus,
    milieus,
    content.distribution.flowTransitions,
  ]);

  const progressPercent = isResultStep
    ? 100
    : Math.round(((step + 1) / totalQuestions) * 100);

  // Sync live survey crowd markers to 3D scene while host panel is active
  useEffect(() => {
    if (!onSurveyCrowdChange) return;
    if (surveyMode !== 'host' || hostResponses.length === 0) {
      onSurveyCrowdChange([]);
      return;
    }
    const colorMap = new Map(milieus.map((m) => [m.id, m.colorHex]));
    const crowdPoints: SurveyCrowdPoint[] = hostResponses.map((r) => ({
      id: r.clientId,
      colorHex: colorMap.get(r.milieuId) ?? '#7BE0B8',
      uX: r.uX,
      uY: r.uY,
      uZ: r.uZ,
    }));
    onSurveyCrowdChange(crowdPoints);
  }, [surveyMode, hostResponses, milieus, onSurveyCrowdChange]);

  // Subscribe to real-time Firestore responses while in host mode
  useEffect(() => {
    if (surveyMode !== 'host' || !hostSession) return;
    setHostSyncError(null);
    const unsubscribe = subscribeToSurveyResponses(
      hostSession.code,
      (rows) => setHostResponses(rows),
      (msg) => setHostSyncError(msg),
    );
    return () => unsubscribe();
  }, [surveyMode, hostSession]);

  const joinSurveyByCode = useCallback(async (rawCode: string) => {
    const code = normalizeSurveyCode(rawCode);
    if (code.length !== 6) {
      setJoinError('Bitte einen 6-stelligen Umfrage-Code eingeben.');
      return;
    }

    setIsJoining(true);
    setJoinError(null);
    try {
      const session = await fetchLiveSurvey(code);
      if (!session) {
        setJoinError(
          `Keine aktive Live-Umfrage mit Code „${code}“ gefunden.`,
        );
        return;
      }

      const existingVote = await checkAlreadySubmitted(code);
      setActiveRoom(session);
      setSurveyMode('participant');
      setJoinDrawerOpen(false);
      setAnswers({});
      setSubmitError(null);

      if (existingVote) {
        submittedForRoomRef.current = code;
        setSubmitState('already_submitted');
        setStep(totalQuestions);
      } else {
        submittedForRoomRef.current = null;
        setSubmitState('idle');
        setStep(0);
      }
    } catch {
      setJoinError(
        'Verbindung zu Firebase fehlgeschlagen. Bitte erneut versuchen.',
      );
    } finally {
      setIsJoining(false);
    }
  }, [totalQuestions]);

  // Auto-join if opened via QR link (?umfrage=CODE)
  useEffect(() => {
    if (initialSurveyCode) {
      void joinSurveyByCode(initialSurveyCode);
    }
  }, [initialSurveyCode, joinSurveyByCode]);

  // Auto-submit participant result once question 10 completes
  useEffect(() => {
    if (
      surveyMode !== 'participant' ||
      !activeRoom ||
      !isResultStep ||
      !result ||
      submittedForRoomRef.current === activeRoom.code ||
      submitState === 'submitting' ||
      submitState === 'submitted' ||
      submitState === 'already_submitted'
    ) {
      return;
    }

    submittedForRoomRef.current = activeRoom.code;
    setSubmitState('submitting');
    setSubmitError(null);

    submitLiveSurveyResponse({
      code: activeRoom.code,
      milieuId: result.topMatch.milieu.id,
      uX: result.uXRounded,
      uY: result.uYRounded,
      uZ: result.uZRounded,
    })
      .then(() => {
        setSubmitState('submitted');
      })
      .catch(() => {
        submittedForRoomRef.current = null;
        setSubmitState('error');
        setSubmitError(
          'Antwort konnte nicht gespeichert werden. Bitte erneut absenden.',
        );
      });
  }, [surveyMode, activeRoom, isResultStep, result, submitState]);

  const handleStartLiveSurvey = async () => {
    setIsCreatingSurvey(true);
    setHostSyncError(null);
    setJoinError(null);
    try {
      const session = await createLiveSurvey('Live-Umfrage SINUS 2035');
      setHostResponses([]);
      setHostSession(session);
      setSurveyMode('host');
      setJoinDrawerOpen(false);
    } catch {
      setHostSyncError('Live-Umfrage konnte nicht gestartet werden.');
    } finally {
      setIsCreatingSurvey(false);
    }
  };

  const handleLeaveParticipantMode = () => {
    setSurveyMode('solo');
    setActiveRoom(null);
    setSubmitState('idle');
    setSubmitError(null);
    submittedForRoomRef.current = null;
    setAnswers({});
    setStep(0);
  };

  const handleSelectOption = (questionId: number, value: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
    }
    advanceTimerRef.current = window.setTimeout(() => {
      setStep((prev) => Math.min(totalQuestions, prev + 1));
      advanceTimerRef.current = null;
    }, 180);
  };

  const handlePrev = () => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    setStep((prev) => Math.max(0, prev - 1));
  };

  const handleReset = () => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    setAnswers({});
    setStep(0);
  };

  const handleRetrySubmit = async () => {
    if (!activeRoom || !result) return;
    setSubmitState('submitting');
    setSubmitError(null);
    try {
      await submitLiveSurveyResponse({
        code: activeRoom.code,
        milieuId: result.topMatch.milieu.id,
        uX: result.uXRounded,
        uY: result.uYRounded,
        uZ: result.uZRounded,
      });
      submittedForRoomRef.current = activeRoom.code;
      setSubmitState('submitted');
    } catch {
      setSubmitState('error');
      setSubmitError('Speichern fehlgeschlagen. Bitte Verbindung prüfen.');
    }
  };

  const handleCopyResult = async () => {
    if (!result) return;
    const rootsLine =
      originSources.length > 0
        ? `Typische Herkunft 2026: ${originSources
            .slice(0, 3)
            .map((s) => `${s.shortName} (${s.pctOfTarget} %)`)
            .join(', ')}`
        : '';
    const topThree = result.ranked
      .slice(0, 3)
      .map((r, i) => `${i + 1}. ${r.milieu.name}: ${r.percent} %`)
      .join('\n');
    const summaryText = [
      `SINUS 2035 Selbsttest-Ergebnis`,
      `Haupt-Milieu: ${result.topMatch.milieu.name} (${result.topMatch.percent} % Übereinstimmung)`,
      `Koordinaten: X Werte ${result.uXRounded}/100 · Y Geld/Bildung ${result.uYRounded}/100 · Z Krisenschutz ${result.uZRounded}/100`,
      rootsLine,
      ``,
      `Top-3 Milieu-Nähe:`,
      topThree,
    ]
      .filter((line) => line !== undefined)
      .join('\n');
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopiedResult(true);
      window.setTimeout(() => setCopiedResult(false), 1800);
    } catch {
      // Ignore clipboard errors in restricted contexts
    }
  };

  const handleDownloadResultCard = () => {
    if (!result) return;
    const canvas = document.createElement('canvas');
    const width = 1200;
    const height = 675;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const accent = toPastelHex(result.topMatch.milieu.colorHex);

    // Base dark canvas
    ctx.fillStyle = '#06080d';
    ctx.fillRect(0, 0, width, height);

    const glow = ctx.createRadialGradient(220, 120, 20, 220, 120, 560);
    glow.addColorStop(0, hexToRgba(accent, 0.24));
    glow.addColorStop(1, 'rgba(6, 8, 13, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    // Card frame
    ctx.strokeStyle = hexToRgba(accent, 0.35);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(36, 36, width - 72, height - 72, 28);
    ctx.fillStyle = 'rgba(13, 16, 24, 0.92)';
    ctx.fill();
    ctx.stroke();

    // Header
    ctx.fillStyle = '#9ea4b0';
    ctx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('SINUS 2035 · PERSÖNLICHES MILIEU-PROFIL', 76, 94);

    // Score badge top right
    ctx.fillStyle = accent;
    ctx.font = '700 44px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${result.topMatch.percent} %`, width - 76, 108);
    ctx.textAlign = 'left';

    // Milieu Title
    ctx.fillStyle = '#f7f8f8';
    ctx.font = '700 40px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(result.topMatch.milieu.name, 76, 152);

    // Coordinate Boxes
    const coords = [
      { label: 'X · WERTE & EINSTELLUNG', value: `${result.uXRounded} / 100`, color: '#f7f8f8' },
      { label: 'Y · GELD & BILDUNG', value: `${result.uYRounded} / 100`, color: '#f7f8f8' },
      { label: 'Z · KRISENSCHUTZ 2035', value: `${result.uZRounded} / 100`, color: PASTEL_MINT },
    ];
    const boxW = 330;
    coords.forEach((c, idx) => {
      const bx = 76 + idx * (boxW + 28);
      const by = 192;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx, by, boxW, 92, 16);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#9ea4b0';
      ctx.font = '600 14px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(c.label, bx + 20, by + 32);

      ctx.fillStyle = c.color;
      ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(c.value, bx + 20, by + 68);
    });

    // Top-3 Proximity Bars
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('So nah bist du an den Gruppen 2035', 76, 338);

    result.ranked.slice(0, 3).forEach((entry, idx) => {
      const rowY = 368 + idx * 58;
      const eColor = toPastelHex(entry.milieu.colorHex);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(entry.milieu.name, 76, rowY + 18);

      ctx.fillStyle = eColor;
      ctx.textAlign = 'right';
      ctx.fillText(`${entry.percent} %`, width - 76, rowY + 18);
      ctx.textAlign = 'left';

      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.beginPath();
      ctx.roundRect(76, rowY + 28, width - 152, 14, 7);
      ctx.fill();

      const fillW = Math.max(12, ((width - 152) * entry.percent) / 100);
      ctx.fillStyle = eColor;
      ctx.beginPath();
      ctx.roundRect(76, rowY + 28, fillW, 14, 7);
      ctx.fill();
    });

    // Typical 2026 origins footer
    if (originSources.length > 0) {
      const originsLabel = originSources
        .slice(0, 3)
        .map((s) => `${s.shortName} (${s.pctOfTarget} %)`)
        .join('  ·  ');
      ctx.fillStyle = '#9ea4b0';
      ctx.font = '500 16px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(`Typische Herkunft 2026: ${originsLabel}`, 76, 598);
    }

    ctx.fillStyle = '#64748b';
    ctx.font = '500 15px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('Sozialstruktur Deutschland · SINUS 2026 → 2035', width - 76, 598);

    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `sinus-2035-ergebnis-${result.topMatch.milieu.id}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const TopMatchIcon = result
    ? getMilieuIcon(result.topMatch.milieu.id)
    : Compass;

  return (
    <section
      id="selbsttest"
      className="section-anchor border-t border-white/[0.07] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-[1040px] px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="text-center max-w-2xl mx-auto"
        >
          <p className="text-sm font-medium tracking-wide text-[#9ea4b0]">
            <EditableText
              value={selfTest.eyebrow}
              onCommit={(val) =>
                updateSectionDraft('self_test', (p) => ({
                  ...p,
                  eyebrow: val,
                }))
              }
            />
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[#f7f8f8] text-balance leading-[1.12]">
            <EditableText
              value={selfTest.headline}
              multiline
              onCommit={(val) =>
                updateSectionDraft('self_test', (p) => ({
                  ...p,
                  headline: val,
                }))
              }
            />
          </h2>
          <p className="mt-3.5 text-base sm:text-[17px] leading-relaxed text-[#b4bac4]">
            <EditableText
              value={selfTest.description}
              multiline
              onCommit={(val) =>
                updateSectionDraft('self_test', (p) => ({
                  ...p,
                  description: val,
                }))
              }
            />
          </p>

          {/* Clean Live Survey Action Controls */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleStartLiveSurvey}
              disabled={isCreatingSurvey}
              data-testid="start-live-survey-btn"
              style={
                surveyMode === 'host'
                  ? { backgroundColor: PASTEL_MINT, color: '#040406' }
                  : undefined
              }
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors cursor-pointer shadow-sm ${
                surveyMode === 'host'
                  ? ''
                  : 'bg-[#f7f8f8] text-[#08090a] hover:bg-white'
              } disabled:opacity-60`}
            >
              <Radio className="h-4 w-4" aria-hidden="true" />
              <span>
                {isCreatingSurvey
                  ? 'Live-Umfrage wird erstellt…'
                  : 'Live-Umfrage starten'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setJoinDrawerOpen((prev) => !prev);
                setJoinError(null);
              }}
              data-testid="toggle-join-survey-btn"
              className="inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-[#e2e8f0] hover:border-white/[0.25] hover:bg-white/[0.08] cursor-pointer transition-colors"
            >
              <KeyRound
                className="h-4 w-4"
                style={{ color: PASTEL_MINT }}
                aria-hidden="true"
              />
              <span>Mit Code beitreten</span>
            </button>
          </div>

          {/* Join by 6-Character Room Code Bar */}
          <AnimatePresence>
            {joinDrawerOpen && (
              <motion.form
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                onSubmit={(e) => {
                  e.preventDefault();
                  void joinSurveyByCode(joinCodeInput);
                }}
                className="mx-auto mt-5 max-w-md rounded-2xl border border-white/[0.12] bg-[#0b0d12]/95 p-4 text-left shadow-xl"
              >
                <label
                  htmlFor="live-join-code-input"
                  className="block text-sm font-medium text-[#9ea4b0]"
                >
                  6-stelligen Umfrage-Code eingeben
                </label>
                <div className="mt-2 flex items-center gap-2">
                  <input
                    id="live-join-code-input"
                    type="text"
                    value={joinCodeInput}
                    onChange={(e) =>
                      setJoinCodeInput(normalizeSurveyCode(e.target.value))
                    }
                    placeholder="z. B. K7M9P2"
                    maxLength={6}
                    autoComplete="off"
                    data-testid="join-code-input"
                    className="w-full rounded-xl border border-white/[0.14] bg-[#040406] px-4 py-2.5 tabular-nums text-base font-semibold uppercase tracking-[0.2em] text-[#f7f8f8] placeholder:tracking-normal placeholder:font-normal placeholder:text-[#62666d] focus:border-[#7BE0B8] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={isJoining || joinCodeInput.length < 6}
                    data-testid="join-survey-btn"
                    style={{ backgroundColor: PASTEL_MINT }}
                    className="shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold text-[#040406] hover:brightness-105 disabled:opacity-45 cursor-pointer transition-all"
                  >
                    {isJoining ? 'Prüfe…' : 'Beitreten'}
                  </button>
                </div>
                {joinError && (
                  <p
                    data-testid="join-error-msg"
                    className="mt-2 text-sm font-medium text-rose-300"
                  >
                    {joinError}
                  </p>
                )}
              </motion.form>
            )}
          </AnimatePresence>

          {hostSyncError && surveyMode !== 'host' && (
            <p className="mt-3 text-xs font-medium text-rose-400">
              {hostSyncError}
            </p>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          data-testid="self-test-card"
          className="linear-fade-window mt-10 overflow-hidden rounded-3xl"
        >
          {surveyMode === 'host' && hostSession ? (
            <LiveSurveyHostPanel
              session={hostSession}
              responses={hostResponses}
              syncError={hostSyncError}
              isCreating={isCreatingSurvey}
              onCreateNewSession={handleStartLiveSurvey}
              onExitHostMode={() => setSurveyMode('solo')}
              onProjectAverageIn3D={onViewResultIn3D}
            />
          ) : (
            <>
              {/* Active Live-Survey Participant Banner */}
              {surveyMode === 'participant' && activeRoom && (
                <div
                  data-testid="participant-room-banner"
                  className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-500/20 bg-emerald-500/[0.08] px-6 py-3 sm:px-8"
                >
                  <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-emerald-200">
                    <Radio className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                    <span>
                      Live-Umfrage aktiv · Code{' '}
                      <strong className="font-mono-tabular text-white">
                        {activeRoom.code}
                      </strong>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleLeaveParticipantMode}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.14] bg-white/[0.06] px-3 py-1 text-xs font-medium text-[#e2e8f0] hover:bg-white/[0.12] cursor-pointer transition-colors"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Raum verlassen</span>
                  </button>
                </div>
              )}

              {/* Top Progress Bar */}
              <div className="border-b border-white/[0.08] bg-white/[0.025] px-6 py-4 sm:px-8">
                <div className="flex items-center justify-between text-sm font-medium text-[#9ea4b0]">
                  <span>
                    {isResultStep
                      ? 'Auswertung abgeschlossen'
                      : `Frage ${step + 1} von ${totalQuestions}`}
                  </span>
                  <span className="tabular-nums font-semibold text-[#f7f8f8]">
                    {progressPercent} %
                  </span>
                </div>
                <div className="mt-3 h-3.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${progressPercent}%`,
                      backgroundColor: PASTEL_MINT,
                    }}
                  />
                </div>
                {canInlineEdit && (
                  <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-white/[0.06] pt-3">
                    <span
                      className="mr-1 text-xs font-medium"
                      style={{ color: PASTEL_MINT }}
                    >
                      Direkt zu Frage:
                    </span>
                    {selfTest.questions.map((q, qIdx) => (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setStep(qIdx)}
                        className={`rounded-full px-2.5 py-0.5 tabular-nums text-xs font-semibold transition-colors cursor-pointer ${
                          step === qIdx
                            ? 'bg-[#7BE0B8] text-[#040406]'
                            : 'border border-white/[0.12] bg-white/[0.03] text-[#cbd5e1] hover:bg-white/[0.09]'
                        }`}
                      >
                        {qIdx + 1}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setStep(totalQuestions)}
                      className={`rounded-full px-3 py-0.5 text-xs font-semibold transition-colors cursor-pointer ${
                        isResultStep
                          ? 'bg-[#7BE0B8] text-[#040406]'
                          : 'border border-white/[0.12] bg-white/[0.03] text-[#cbd5e1] hover:bg-white/[0.09]'
                      }`}
                    >
                      Ergebnis
                    </button>
                  </div>
                )}
              </div>

              <AnimatePresence mode="wait">
                {!isResultStep && currentQuestion ? (
                  <motion.div
                    key={`q-${currentQuestion.id}`}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="p-6 sm:p-9"
                  >
                    <p
                      className="text-sm font-semibold"
                      style={{ color: PASTEL_MINT }}
                    >
                      <EditableText
                        value={currentQuestion.dimensionLabel}
                        onCommit={(val) =>
                          updateSectionDraft('self_test', (p) => ({
                            ...p,
                            questions: p.questions.map((q, idx) =>
                              idx === step ? { ...q, dimensionLabel: val } : q,
                            ),
                          }))
                        }
                      />
                    </p>

                    <h3 className="mt-3 font-display text-xl sm:text-[23px] font-semibold leading-snug text-[#f7f8f8]">
                      „
                      <EditableText
                        value={currentQuestion.text}
                        multiline
                        onCommit={(val) =>
                          updateSectionDraft('self_test', (p) => ({
                            ...p,
                            questions: p.questions.map((q, idx) =>
                              idx === step ? { ...q, text: val } : q,
                            ),
                          }))
                        }
                      />
                      “
                    </h3>

                    <div className="mt-7 flex flex-col-reverse gap-2.5 sm:grid sm:grid-cols-5 sm:gap-3">
                      {selfTest.scaleOptions.map((opt) => {
                        const selected = currentAnswer === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            data-testid={`quiz-option-${opt.value}`}
                            onClick={() =>
                              handleSelectOption(currentQuestion.id, opt.value)
                            }
                            className={`flex sm:flex-col items-center sm:items-start justify-between gap-2.5 rounded-2xl border p-4 sm:p-5 text-left transition-all cursor-pointer ${
                              selected
                                ? 'border-white bg-[#f7f8f8] text-[#08090a] shadow-sm'
                                : 'border-white/[0.09] bg-white/[0.025] text-[#e2e8f0] hover:border-white/[0.22] hover:bg-white/[0.06]'
                            }`}
                          >
                            <span
                              className={`font-mono-tabular text-sm font-semibold ${
                                selected ? 'text-[#08090a]' : 'text-[#8a8f98]'
                              }`}
                            >
                              {opt.value}
                            </span>
                            <span className="text-sm font-medium leading-snug">
                              <EditableText
                                value={opt.label}
                                onCommit={(val) =>
                                  updateSectionDraft('self_test', (p) => ({
                                    ...p,
                                    scaleOptions: p.scaleOptions.map((o) =>
                                      o.value === opt.value
                                        ? { ...o, label: val }
                                        : o,
                                    ),
                                  }))
                                }
                              />
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-8 flex items-center justify-between border-t border-white/[0.08] pt-5">
                      <button
                        type="button"
                        onClick={handlePrev}
                        disabled={step === 0}
                        data-testid="quiz-prev-btn"
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.03] px-4 py-2 text-sm font-medium text-[#e2e8f0] hover:bg-white/[0.08] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
                      >
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        <span>Zurück</span>
                      </button>

                      <span className="text-sm text-[#8a8f98]">
                        Auswahl führt automatisch weiter
                      </span>
                    </div>
                  </motion.div>
                ) : (
                  result && (
                    <motion.div
                      key="quiz-result"
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      className="p-6 sm:p-9"
                      data-testid="quiz-result-view"
                    >
                      {/* Participant Live-Submission Confirmation */}
                      {surveyMode === 'participant' && activeRoom && (
                        <div
                          data-testid="participant-submit-status"
                          className={`mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-4 text-sm ${
                            submitState === 'error'
                              ? 'border-rose-500/35 bg-rose-500/10 text-rose-200'
                              : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <CheckCircle2
                              className="h-5 w-5 shrink-0 text-emerald-400"
                              aria-hidden="true"
                            />
                            <span>
                              {submitState === 'submitting' &&
                                `Ergebnis wird an Live-Umfrage ${activeRoom.code} übertragen…`}
                              {submitState === 'submitted' &&
                                `Dein Ergebnis wurde live an Raum ${activeRoom.code} übermittelt.`}
                              {submitState === 'already_submitted' &&
                                `Deine Antwort wurde bereits in Raum ${activeRoom.code} gezählt.`}
                              {submitState === 'error' &&
                                (submitError ||
                                  'Übermittlung fehlgeschlagen.')}
                            </span>
                          </div>
                          {submitState === 'error' && (
                            <button
                              type="button"
                              onClick={handleRetrySubmit}
                              className="rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#08090a] cursor-pointer"
                            >
                              Erneut senden
                            </button>
                          )}
                        </div>
                      )}

                      {/* User 3D coordinates summary */}
                      <div className="grid grid-cols-3 gap-3 rounded-2xl border border-white/[0.09] bg-white/[0.025] p-5 text-center">
                        <div>
                          <div className="text-sm font-medium text-[#9ea4b0]">
                            X · Werte &amp; Einstellung
                          </div>
                          <div className="mt-1 tabular-nums text-xl sm:text-2xl font-semibold text-[#f7f8f8]">
                            {result.uXRounded} / 100
                          </div>
                        </div>
                        <div className="border-x border-white/[0.08]">
                          <div className="text-sm font-medium text-[#9ea4b0]">
                            Y · Geld &amp; Bildung
                          </div>
                          <div className="mt-1 tabular-nums text-xl sm:text-2xl font-semibold text-[#f7f8f8]">
                            {result.uYRounded} / 100
                          </div>
                        </div>
                        <div>
                          <div className="text-sm font-medium text-[#9ea4b0]">
                            Z · Krisenresilienz 2035
                          </div>
                          <div
                            className="mt-1 tabular-nums text-xl sm:text-2xl font-semibold"
                            style={{ color: PASTEL_MINT }}
                          >
                            {result.uZRounded} / 100
                          </div>
                        </div>
                      </div>

                      {/* Top Match Callout */}
                      <div
                        className="mt-6 rounded-3xl border p-6"
                        style={{
                          borderColor: hexToRgba(
                            toPastelHex(result.topMatch.milieu.colorHex),
                            0.28,
                          ),
                          background: `radial-gradient(380px circle at 10% 0%, ${hexToRgba(
                            toPastelHex(result.topMatch.milieu.colorHex),
                            0.1,
                          )}, transparent 65%), rgba(255, 255, 255, 0.025)`,
                        }}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div
                              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border"
                              style={{
                                borderColor: hexToRgba(
                                  toPastelHex(result.topMatch.milieu.colorHex),
                                  0.36,
                                ),
                                backgroundColor: hexToRgba(
                                  toPastelHex(result.topMatch.milieu.colorHex),
                                  0.14,
                                ),
                              }}
                            >
                              <TopMatchIcon
                                className="h-5 w-5"
                                style={{
                                  color: toPastelHex(
                                    result.topMatch.milieu.colorHex,
                                  ),
                                }}
                                aria-hidden="true"
                              />
                            </div>
                            <span className="text-sm font-medium text-[#cbd5e1]">
                              Höchste Übereinstimmung im 3D-Raum
                            </span>
                          </div>
                          <span
                            className="tabular-nums text-2xl sm:text-[28px] font-semibold"
                            style={{
                              color: toPastelHex(result.topMatch.milieu.colorHex),
                            }}
                          >
                            {result.topMatch.percent} %
                          </span>
                        </div>

                        <h3 className="mt-3 font-display text-2xl font-semibold text-[#f7f8f8]">
                          <EditableText
                            value={result.topMatch.milieu.name}
                            onCommit={(val) =>
                              updateMilieu2035Field(result.topMatch.milieu.id, {
                                name: val,
                              })
                            }
                          />
                        </h3>
                        <p className="mt-2 text-base leading-relaxed text-[#cbd5e1]">
                          {result.explanation}
                        </p>

                        {originSources.length > 0 && (
                          <div
                            data-testid="result-origin-2026"
                            className="mt-4 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4"
                          >
                            <div className="flex items-center gap-2 text-xs font-semibold text-[#cbd5e1]">
                              <GitBranch
                                className="h-3.5 w-3.5"
                                style={{
                                  color: toPastelHex(
                                    result.topMatch.milieu.colorHex,
                                  ),
                                }}
                                aria-hidden="true"
                              />
                              <span>Typische Herkunft aus den SINUS-Milieus 2026</span>
                            </div>
                            <div className="mt-2.5 flex flex-wrap gap-2">
                              {originSources.map((src) => {
                                const srcColor = toPastelHex(src.colorHex);
                                return (
                                  <button
                                    key={src.sourceId}
                                    type="button"
                                    onClick={() =>
                                      onFocusOriginInFlow?.({
                                        side: '2026',
                                        id: src.sourceId,
                                      })
                                    }
                                    className="inline-flex items-center gap-2 rounded-xl border border-white/[0.1] bg-[#0b0e14]/90 px-3 py-1.5 text-xs font-medium text-[#e2e8f0] hover:border-white/[0.24] hover:bg-white/[0.06] cursor-pointer transition-colors"
                                  >
                                    <span
                                      className="h-2 w-2 rounded-full shrink-0"
                                      style={{ backgroundColor: srcColor }}
                                      aria-hidden="true"
                                    />
                                    <span>{src.shortName}</span>
                                    <span
                                      className="tabular-nums font-semibold"
                                      style={{ color: srcColor }}
                                    >
                                      {src.pctOfTarget} %
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {canInlineEdit && (
                          <div className="mt-3 rounded-xl border border-[#7BE0B8]/35 bg-[#7BE0B8]/[0.07] p-3">
                            <div
                              className="text-xs font-semibold mb-1"
                              style={{ color: PASTEL_MINT }}
                            >
                              Ergebnis-Zusatzsatz für „{result.topMatch.milieu.name}“ bearbeiten:
                            </div>
                            <p className="text-sm leading-relaxed text-[#f7f8f8]">
                              <EditableText
                                value={
                                  selfTest.secondSentences[
                                    result.topMatch.milieu.id
                                  ] ?? ''
                                }
                                multiline
                                onCommit={(val) =>
                                  updateSectionDraft('self_test', (p) => ({
                                    ...p,
                                    secondSentences: {
                                      ...p.secondSentences,
                                      [result.topMatch.milieu.id]: val,
                                    },
                                  }))
                                }
                              />
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Sorted 6-Milieu Distance Distribution (Fatter Bars) */}
                      <div className="mt-8">
                        <h4 className="text-sm sm:text-base font-semibold text-[#cbd5e1]">
                          So nah bist du an allen 6 Gruppen (Summe: 100 %)
                        </h4>
                        <div className="mt-4 space-y-4">
                          {result.ranked.map((entry, idx) => {
                            const EntryIcon = getMilieuIcon(entry.milieu.id);
                            const pastel = toPastelHex(entry.milieu.colorHex);
                            return (
                              <div key={entry.milieu.id} className="space-y-2">
                                <div className="flex items-center justify-between text-[15px]">
                                  <span className="flex items-center gap-2.5 font-medium text-[#e2e8f0]">
                                    <EntryIcon
                                      className="h-4.5 w-4.5 shrink-0"
                                      style={{ color: pastel }}
                                      aria-hidden="true"
                                    />
                                    <span>{entry.milieu.name}</span>
                                  </span>
                                  <span
                                    className="tabular-nums font-semibold"
                                    style={{ color: pastel }}
                                  >
                                    {entry.percent} %
                                  </span>
                                </div>
                                <div
                                  className="h-5 sm:h-6 w-full overflow-hidden rounded-xl border"
                                  style={{
                                    borderColor: hexToRgba(pastel, 0.2),
                                    backgroundColor: hexToRgba(pastel, 0.1),
                                  }}
                                >
                                  <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${entry.percent}%` }}
                                    transition={{
                                      duration: 0.55,
                                      delay: idx * 0.05,
                                      ease: [0.16, 1, 0.3, 1],
                                    }}
                                    className="h-full rounded-xl"
                                    style={{
                                      backgroundColor: pastel,
                                    }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-6">
                        <div className="flex flex-wrap items-center gap-2">
                          {surveyMode === 'solo' ? (
                            <button
                              type="button"
                              onClick={handleReset}
                              data-testid="quiz-retake-btn"
                              className="inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-[#e2e8f0] hover:bg-white/[0.09] cursor-pointer transition-colors"
                            >
                              <RotateCcw className="h-4 w-4" aria-hidden="true" />
                              <span>Test wiederholen</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={handleLeaveParticipantMode}
                              className="inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-[#e2e8f0] hover:bg-white/[0.09] cursor-pointer transition-colors"
                            >
                              <RotateCcw className="h-4 w-4" aria-hidden="true" />
                              <span>Neuer Solo-Test</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={handleCopyResult}
                            data-testid="copy-result-btn"
                            className="inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-[#e2e8f0] hover:bg-white/[0.09] cursor-pointer transition-colors"
                          >
                            {copiedResult ? (
                              <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                            ) : (
                              <Copy className="h-4 w-4" aria-hidden="true" />
                            )}
                            <span>{copiedResult ? 'Kopiert!' : 'Ergebnis kopieren'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={handleDownloadResultCard}
                            data-testid="download-result-card-btn"
                            className="inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-[#e2e8f0] hover:bg-white/[0.09] cursor-pointer transition-colors"
                          >
                            <Download className="h-4 w-4" aria-hidden="true" />
                            <span>Ergebniskarte (PNG)</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            onViewResultIn3D(result.topMatch.milieu.id, {
                              uX: result.uX,
                              uY: result.uY,
                              uZ: result.uZ,
                            })
                          }
                          data-testid="quiz-view-3d-btn"
                          className="inline-flex items-center gap-2 rounded-full bg-[#f7f8f8] px-6 py-2.5 text-sm font-semibold text-[#08090a] hover:bg-white cursor-pointer transition-colors shadow-sm"
                        >
                          <Compass className="h-4 w-4" aria-hidden="true" />
                          <span>Mein Ergebnis im 3D-Modell ansehen</span>
                          <CheckCircle2
                            className="h-4 w-4 text-emerald-600"
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    </motion.div>
                  )
                )}
              </AnimatePresence>
            </>
          )}
        </motion.div>
      </div>
    </section>
  );
}
