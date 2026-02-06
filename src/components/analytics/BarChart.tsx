import { formatCurrency } from '../../lib/format';

interface BarChartItem {
  label: string;
  value: number;
}

interface BarChartProps {
  data: BarChartItem[];
}

function BarChart({ data }: BarChartProps) {
  const maxValue = Math.max(...data.map((item) => item.value), 1);

  return (
    <div className="space-y-4">
      <div className="flex items-end gap-4">
        {data.map((item) => (
          <div key={item.label} className="flex flex-1 flex-col items-center">
            <div className="card-track h-36 w-full px-2 pb-2">
              <div className="flex h-full w-full items-end">
                <div
                  className="bar-fill w-full rounded-md"
                  style={{ height: `${(item.value / maxValue) * 100}%` }}
                />
              </div>
            </div>
            <p className="mt-2 text-xs font-semibold text-muted">
              {item.label}
            </p>
            <p className="text-xs font-semibold text-slate-100 font-mono">
              {formatCurrency(item.value)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default BarChart;
