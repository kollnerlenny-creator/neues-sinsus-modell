import { BarChart3, Compass, Radio, Users } from 'lucide-react';
import { motion } from 'motion/react';
import type { MilieuId } from '../data/milieus';
import type { LiveSurveyAggregation } from '../services/liveSurvey';
import { getMilieuIcon } from '../utils/milieuIcons';
import { PASTEL_MINT, hexToRgba, toPastelHex } from '../utils/pastelColor';

interface LiveSurveyChartProps {
  aggregation: LiveSurveyAggregation;
  surveyCode: string;
  onProjectAverageIn3D?: (
    milieuId: MilieuId,
    coords: { uX: number; uY: number; uZ: number },
  ) => void;
}

export function LiveSurveyChart({
  aggregation,
  surveyCode,
  onProjectAverageIn3D,
}: LiveSurveyChartProps) {
  const { totalResponses, buckets, avgX, avgY, avgZ, leadingMilieu } = aggregation;
  const maxBarScale = Math.max(
    35,
    ...buckets.map((b) => Math.max(b.percent, b.milieu.share2035)),
  );

  return (
    <div
      data-testid="live-survey-chart"
      className="flex h-full flex-col justify-between rounded-3xl border border-white/[0.1] bg-[#0b0d13]/95 p-5 sm:p-6"
    >
      <div>
        {/* Header Summary */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
          <div>
            <div
              className="flex items-center gap-2 text-sm font-medium"
              style={{ color: PASTEL_MINT }}
            >
              <Radio className="h-4 w-4" aria-hidden="true" />
              <span>Echtzeit-Auswertung · Raum {surveyCode}</span>
            </div>
            <h4 className="mt-1 font-display text-xl font-semibold text-[#f7f8f8]">
              Live-Verteilung der Ergebnisse
            </h4>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-white/[0.1] bg-white/[0.03] px-4 py-2.5">
            <Users className="h-4.5 w-4.5 text-[#9ea4b0]" aria-hidden="true" />
            <div className="text-right">
              <div
                data-testid="live-response-count"
                className="tabular-nums text-xl font-semibold leading-none text-[#f7f8f8]"
              >
                {totalResponses}
              </div>
              <div className="mt-1 text-xs text-[#9ea4b0]">
                {totalResponses === 1 ? 'Teilnahme' : 'Teilnahmen'}
              </div>
            </div>
          </div>
        </div>

        {/* Distribution Bars */}
        {totalResponses === 0 ? (
          <div
            data-testid="live-chart-empty"
            className="my-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.12] bg-white/[0.015] px-5 py-10 text-center"
          >
            <div className="linear-icon-box flex h-11 w-11 items-center justify-center rounded-xl text-[#9ea4b0]">
              <BarChart3 className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="mt-3 font-display text-base font-semibold text-[#f7f8f8]">
              Warte auf die ersten Antworten
            </p>
            <p className="mt-1 max-w-sm text-sm text-[#9ea4b0]">
              Sobald Teilnehmende den QR-Code scannen oder den Code eingeben und den
              Selbsttest abschließen, aktualisiert sich das Diagramm hier live.
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between text-xs sm:text-sm text-[#9ea4b0]">
              <span>Gruppe (farbig) vs. Deutschland 2035 (Markierung)</span>
              <span className="tabular-nums">Anteil / Stimmen</span>
            </div>

            {buckets.map((bucket) => {
              const Icon = getMilieuIcon(bucket.milieu.id);
              const pastel = toPastelHex(bucket.milieu.colorHex);
              const barWidth = Math.round((bucket.percent / maxBarScale) * 100);
              const benchmarkLeft = Math.round(
                (bucket.milieu.share2035 / maxBarScale) * 100,
              );

              return (
                <div
                  key={bucket.milieu.id}
                  data-testid={`live-bar-${bucket.milieu.id}`}
                  className="space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-[15px]">
                    <span className="flex items-center gap-2 min-w-0 font-medium text-[#e2e8f0]">
                      <Icon
                        className="h-4.5 w-4.5 shrink-0"
                        style={{ color: pastel }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{bucket.milieu.shortName}</span>
                    </span>
                    <div className="flex items-center gap-2.5 shrink-0 tabular-nums">
                      <span className="text-sm text-[#9ea4b0]">
                        {bucket.count}×
                      </span>
                      <span
                        className="w-12 text-right font-semibold"
                        style={{ color: pastel }}
                      >
                        {bucket.percent} %
                      </span>
                    </div>
                  </div>

                  <div
                    className="relative h-6 sm:h-7 w-full overflow-hidden rounded-xl border"
                    style={{
                      borderColor: hexToRgba(pastel, 0.2),
                      backgroundColor: hexToRgba(pastel, 0.1),
                    }}
                  >
                    <motion.div
                      initial={false}
                      animate={{ width: `${barWidth}%` }}
                      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full rounded-xl"
                      style={{ backgroundColor: pastel }}
                    />
                    {/* Germany 2035 reference tick */}
                    <div
                      title={`Prognose Deutschland 2035: ${bucket.milieu.share2035} %`}
                      style={{ left: `${Math.min(98, benchmarkLeft)}%` }}
                      className="pointer-events-none absolute inset-y-0 w-[2px] bg-white/75"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Group Average Footer */}
      {totalResponses > 0 && leadingMilieu && (
        <div className="mt-6 border-t border-white/[0.08] pt-4 space-y-3">
          <div className="grid grid-cols-3 gap-2 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-3.5 text-center">
            <div>
              <div className="text-xs sm:text-sm text-[#9ea4b0]">Ø Werte (X)</div>
              <div className="tabular-nums text-lg font-semibold text-[#f7f8f8]">
                {avgX}
              </div>
            </div>
            <div className="border-x border-white/[0.07]">
              <div className="text-xs sm:text-sm text-[#9ea4b0]">Ø Geld/Bildung (Y)</div>
              <div className="tabular-nums text-lg font-semibold text-[#f7f8f8]">
                {avgY}
              </div>
            </div>
            <div>
              <div className="text-xs sm:text-sm text-[#9ea4b0]">Ø Krisenschutz (Z)</div>
              <div
                className="tabular-nums text-lg font-semibold"
                style={{ color: PASTEL_MINT }}
              >
                {avgZ}
              </div>
            </div>
          </div>

          {onProjectAverageIn3D && (
            <button
              type="button"
              onClick={() =>
                onProjectAverageIn3D(leadingMilieu.milieu.id, {
                  uX: avgX,
                  uY: avgY,
                  uZ: avgZ,
                })
              }
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#f7f8f8] px-4 py-3 text-sm font-semibold text-[#08090a] hover:bg-white cursor-pointer transition-colors"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>
                {totalResponses === 1
                  ? 'Ergebnis im 3D-Modell zeigen'
                  : `Alle ${totalResponses} Teilnehmenden & Ø im 3D-Modell zeigen`}
              </span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
