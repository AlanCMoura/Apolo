import { useMemo, useState } from 'react';
import { formatCurrency } from '../../lib/format';

interface DailyFlowItem {
  day: string;
  credit: number;
  debit: number;
}

interface LineChartProps {
  data: DailyFlowItem[];
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

const buildPath = (
  data: DailyFlowItem[],
  width: number,
  height: number,
  key: 'credit' | 'debit',
  minValue: number,
  range: number,
  paddingY: number
) => {
  if (data.length === 0) {
    return '';
  }

  const safeRange = Math.max(range, 1);
  const maxIndex = Math.max(data.length - 1, 1);
  const chartHeight = Math.max(height - paddingY * 2, 1);
  const baseY = height - paddingY;

  return data
    .map((item, index) => {
      const x = (index / maxIndex) * width;
      const y =
        baseY - ((item[key] - minValue) / safeRange) * chartHeight;
      return `${index === 0 ? 'M' : 'L'}${x},${y}`;
    })
    .join(' ');
};

function LineChart({ data }: LineChartProps) {
  const width = 600;
  const height = 180;
  const paddingY = 12;
  const [hover, setHover] = useState<{
    index: number;
    x: number;
  } | null>(null);

  const values = useMemo(
    () => data.flatMap((item) => [item.credit, item.debit]),
    [data]
  );

  const maxValue = values.length ? Math.max(...values) : 1;
  const minValue = values.length ? Math.min(...values, 0) : 0;
  const range = maxValue - minValue || 1;
  const maxIndex = Math.max(data.length - 1, 1);
  const tickStep = Math.max(Math.ceil(data.length / 6), 1);

  const creditPath = useMemo(
    () =>
      buildPath(
        data,
        width,
        height,
        'credit',
        minValue,
        range,
        paddingY
      ),
    [data, height, minValue, paddingY, range, width]
  );

  const debitPath = useMemo(
    () =>
      buildPath(
        data,
        width,
        height,
        'debit',
        minValue,
        range,
        paddingY
      ),
    [data, height, minValue, paddingY, range, width]
  );

  const totalCredit = useMemo(
    () => data.reduce((acc, item) => acc + item.credit, 0),
    [data]
  );
  const totalDebit = useMemo(
    () => data.reduce((acc, item) => acc + item.debit, 0),
    [data]
  );

  const hoveredItem = hover ? data[hover.index] : null;
  const tooltipLeft = hover ? (hover.x / width) * 100 : 0;

  return (
    <div className="panel p-6">
      <div className="flex flex-wrap justify-between gap-4">
        <div>
          <p className="eyebrow">Acompanhamento mensal</p>
          
        </div>
        <div className="flex flex-wrap gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-muted">
              Credito
            </p>
            <p className="text-lg font-semibold text-[color:var(--accent)]">
              {formatCurrency(totalCredit)}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-muted">
              Debito
            </p>
            <p className="text-lg font-semibold text-[color:var(--danger)]">
              {formatCurrency(totalDebit)}
            </p>
          </div>
        </div>
      </div>

      <div className="relative mt-6">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-48 w-full"
          preserveAspectRatio="none"
          role="img"
          aria-label="Acompanhamento mensal de credito e debito"
          onMouseMove={(event) => {
            const { left, width: svgWidth } =
              event.currentTarget.getBoundingClientRect();
            const x = event.clientX - left;
            const ratio = clamp(x / svgWidth, 0, 1);
            const rawIndex = Math.round(ratio * maxIndex);
            const safeIndex = Math.min(
              Math.max(rawIndex, 0),
              Math.max(data.length - 1, 0)
            );
            setHover({
              index: safeIndex,
              x: ratio * width,
            });
          }}
          onMouseLeave={() => setHover(null)}
        >
          <path
            d={creditPath}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="2"
          />
          <path
            d={debitPath}
            fill="none"
            stroke="var(--danger)"
            strokeWidth="2"
          />
          {/* No point markers */}
        </svg>
        {hoveredItem ? (
          <div
            className="pointer-events-none absolute -top-3"
            style={{ left: `${tooltipLeft}%` }}
          >
            <div className="min-w-[170px] -translate-x-1/2 rounded-lg border border-[color:var(--border)] bg-[rgba(11,18,32,0.95)] p-3 text-xs text-slate-100">
              <p className="eyebrow">Dia {hoveredItem.day}</p>
              <div className="mt-2 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[color:var(--accent)]">Credito</span>
                  <span className="font-semibold">
                    {formatCurrency(hoveredItem.credit)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[color:var(--danger)]">Debito</span>
                  <span className="font-semibold">
                    {formatCurrency(hoveredItem.debit)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-muted">
                  <span>Relacao</span>
                  <span className="font-semibold text-slate-100">
                    {formatCurrency(hoveredItem.credit - hoveredItem.debit)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : null}
        <div className="mt-3 flex text-xs text-muted">
          {data.map((item, index) => (
            <span key={item.day} className="flex-1 text-center">
              {index % tickStep === 0 || index === data.length - 1
                ? item.day
                : ''}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-4 text-xs text-muted">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[color:var(--accent)]" />
          Credito
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[color:var(--danger)]" />
          Debito
        </div>
      </div>
    </div>
  );
}

export default LineChart;
