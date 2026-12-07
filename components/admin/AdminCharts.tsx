import React, { useState } from 'react';

export interface TimeSeriesBucket {
  key: string;
  requests: number;
  success: number;
  failed: number;
  rateLimited: number;
  promptTokens: number;
  outputTokens: number;
  totalTokens: number;
  whatsappClicks: number;
}

export interface RankedItem {
  label: string;
  sublabel?: string;
  value: number;
}

type ActivityMetric = 'requests' | 'totalTokens' | 'whatsappClicks';
type Granularity = 'daily' | 'weekly' | 'monthly';

interface ActivityTrendChartProps {
  daily: TimeSeriesBucket[];
  weekly: TimeSeriesBucket[];
  monthly: TimeSeriesBucket[];
}

function formatCompactNumber(val: number): string {
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
  if (val >= 1_000) return `${(val / 1_000).toFixed(1)}k`;
  return String(val);
}

function formatBucketLabel(key: string, granularity: Granularity): string {
  if (granularity === 'daily' && /^\d{4}-\d{2}-\d{2}$/.test(key)) {
    const [, m, d] = key.split('-');
    return `${d}/${m}`;
  }
  return key;
}

export const ActivityTrendChart: React.FC<ActivityTrendChartProps> = ({
  daily,
  weekly,
  monthly,
}) => {
  const [granularity, setGranularity] = useState<Granularity>('daily');
  const [metric, setMetric] = useState<ActivityMetric>('requests');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const rawSeries =
    granularity === 'daily' ? daily : granularity === 'weekly' ? weekly : monthly;
  const series = rawSeries.slice(-18);

  const maxValue = Math.max(
    1,
    ...series.map((b) =>
      metric === 'requests'
        ? b.requests
        : metric === 'totalTokens'
        ? b.totalTokens
        : b.whatsappClicks
    )
  );

  const metricLabel =
    metric === 'requests'
      ? 'Consultas IA'
      : metric === 'totalTokens'
      ? 'Tokens totales'
      : 'Clics WhatsApp';

  const barColor =
    metric === 'requests'
      ? '#f97316'
      : metric === 'totalTokens'
      ? '#38bdf8'
      : '#10b981';

  const hovered = hoveredIdx !== null ? series[hoveredIdx] : null;

  return (
    <div className="rounded-xl border border-white/10 bg-[#111216] p-4 sm:p-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div>
          <h3 className="text-sm font-bold text-white">Actividad del asistente</h3>
          <p className="text-xs text-slate-400">
            {metricLabel} por periodo ({series.length} {series.length === 1 ? 'registro' : 'registros'})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-white/10 bg-black/50 p-0.5">
            {(
              [
                ['requests', 'Consultas'],
                ['totalTokens', 'Tokens'],
                ['whatsappClicks', 'WhatsApp'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setMetric(id)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition whitespace-nowrap ${
                  metric === id
                    ? 'bg-white/10 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-lg border border-white/10 bg-black/50 p-0.5">
            {(
              [
                ['daily', 'Día'],
                ['weekly', 'Semana'],
                ['monthly', 'Mes'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setGranularity(id)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition whitespace-nowrap ${
                  granularity === id
                    ? 'bg-[#E10600] text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {series.length === 0 ? (
        <div className="h-52 flex items-center justify-center rounded-lg border border-dashed border-white/10 text-xs text-slate-500">
          Sin datos registrados en este período.
        </div>
      ) : (
        <div>
          <div className="h-7 mb-2 flex items-center justify-between text-xs text-slate-300 bg-black/40 border border-white/5 rounded-lg px-3 tabular-nums">
            {hovered ? (
              <>
                <span className="font-semibold text-white">
                  {formatBucketLabel(hovered.key, granularity)}
                </span>
                <span className="text-slate-300">
                  Consultas: <strong className="text-white">{hovered.requests}</strong> · Éxito:{' '}
                  <strong className="text-emerald-400">{hovered.success}</strong> · Errores:{' '}
                  <strong className="text-red-400">{hovered.failed + hovered.rateLimited}</strong> ·
                  Tokens: <strong className="text-sky-400">{hovered.totalTokens.toLocaleString('es-CO')}</strong> ·
                  WhatsApp: <strong className="text-emerald-400">{hovered.whatsappClicks}</strong>
                </span>
              </>
            ) : (
              <span className="text-slate-500">
                Pasa el cursor o toca una barra para ver el detalle exacto.
              </span>
            )}
          </div>

          <div className="relative h-48 flex items-end gap-1.5 sm:gap-2 pt-4 pb-6 px-2 border-b border-white/10">
            {[1, 0.5].map((ratio) => (
              <div
                key={ratio}
                style={{ bottom: `${ratio * 100}%` }}
                className="pointer-events-none absolute left-0 right-0 border-t border-dashed border-white/5 flex justify-end"
              >
                <span className="text-[10px] text-slate-500 -mt-3 pr-1 tabular-nums">
                  {formatCompactNumber(Math.round(maxValue * ratio))}
                </span>
              </div>
            ))}

            {series.map((bucket, idx) => {
              const value =
                metric === 'requests'
                  ? bucket.requests
                  : metric === 'totalTokens'
                  ? bucket.totalTokens
                  : bucket.whatsappClicks;
              const pct = Math.max(value > 0 ? 4 : 0, Math.round((value / maxValue) * 100));
              const isActive = hoveredIdx === idx;
              return (
                <button
                  key={bucket.key}
                  type="button"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  onFocus={() => setHoveredIdx(idx)}
                  onClick={() => setHoveredIdx(idx)}
                  className="group relative flex-1 h-full flex flex-col justify-end items-center focus:outline-none"
                  aria-label={`${bucket.key}: ${value}`}
                >
                  <div
                    className="w-full max-w-[34px] rounded-t-md transition-all"
                    style={{
                      height: `${pct}%`,
                      backgroundColor: barColor,
                      opacity: hoveredIdx === null || isActive ? 0.95 : 0.45,
                    }}
                  />
                  <span className="absolute -bottom-5 text-[10px] text-slate-400 tabular-nums truncate max-w-full">
                    {formatBucketLabel(bucket.key, granularity)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

interface TokenSplitChartProps {
  daily: TimeSeriesBucket[];
}

export const TokenSplitChart: React.FC<TokenSplitChartProps> = ({ daily }) => {
  const series = daily.slice(-14);
  const maxTotal = Math.max(1, ...series.map((b) => b.promptTokens + b.outputTokens));

  return (
    <div className="rounded-xl border border-white/10 bg-[#111216] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-sm font-bold text-white">Tokens de entrada vs salida</h3>
          <p className="text-xs text-slate-400">Consumo diario real reportado por Gemini</p>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-sky-500" /> Entrada
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-orange-500" /> Salida
          </span>
        </div>
      </div>

      {series.length === 0 ? (
        <div className="h-44 flex items-center justify-center rounded-lg border border-dashed border-white/10 text-xs text-slate-500">
          Aún no hay registros de tokens en este período.
        </div>
      ) : (
        <div className="space-y-2.5">
          {series.map((b) => {
            const promptPct = Math.round((b.promptTokens / maxTotal) * 100);
            const outputPct = Math.round((b.outputTokens / maxTotal) * 100);
            return (
              <div key={b.key} className="grid grid-cols-[62px_1fr_92px] items-center gap-2 text-xs">
                <span className="text-slate-400 tabular-nums">{formatBucketLabel(b.key, 'daily')}</span>
                <div className="h-4 rounded bg-black/60 border border-white/5 overflow-hidden flex">
                  <div
                    className="h-full bg-sky-500"
                    style={{ width: `${promptPct}%` }}
                    title={`Entrada: ${b.promptTokens.toLocaleString('es-CO')}`}
                  />
                  <div
                    className="h-full bg-orange-500"
                    style={{ width: `${outputPct}%` }}
                    title={`Salida: ${b.outputTokens.toLocaleString('es-CO')}`}
                  />
                </div>
                <span className="text-right text-slate-200 font-semibold tabular-nums">
                  {b.totalTokens.toLocaleString('es-CO')}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface RankedBarListProps {
  title: string;
  subtitle: string;
  items: RankedItem[];
  emptyMessage: string;
  accentColor?: string;
}

export const RankedBarList: React.FC<RankedBarListProps> = ({
  title,
  subtitle,
  items,
  emptyMessage,
  accentColor = '#f97316',
}) => {
  const topItems = items.slice(0, 8);
  const maxVal = Math.max(1, ...topItems.map((i) => i.value));

  return (
    <div className="rounded-xl border border-white/10 bg-[#111216] p-4 sm:p-5">
      <div className="mb-4">
        <h3 className="text-sm font-bold text-white">{title}</h3>
        <p className="text-xs text-slate-400">{subtitle}</p>
      </div>

      {topItems.length === 0 ? (
        <div className="py-10 text-center text-xs text-slate-500 border border-dashed border-white/10 rounded-lg">
          {emptyMessage}
        </div>
      ) : (
        <div className="space-y-3">
          {topItems.map((item) => {
            const pct = Math.max(4, Math.round((item.value / maxVal) * 100));
            return (
              <div key={`${item.label}-${item.sublabel || ''}`} className="space-y-1">
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <span className="font-semibold text-white truncate">{item.label}</span>
                    {item.sublabel && (
                      <span className="ml-2 text-[11px] text-slate-400">{item.sublabel}</span>
                    )}
                  </div>
                  <span className="font-bold text-slate-200 tabular-nums shrink-0">
                    {item.value.toLocaleString('es-CO')}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-black/60 overflow-hidden border border-white/5">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${pct}%`, backgroundColor: accentColor }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
