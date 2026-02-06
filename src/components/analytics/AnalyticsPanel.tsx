import { useEffect, useMemo, useState } from 'react';
import SectionHeader from '../ui/SectionHeader';
import BarChart from './BarChart';
import LineChart from './LineChart';
import Skeleton from '../ui/Skeleton';
import { formatCurrency, formatDate } from '../../lib/format';
import { fetchTransactions } from '../../services/transactionsApi';

type DbTransaction = {
  data: string;
  descricao?: string | null;
  valor: number;
  ofx_trntype?: string | null;
  categorias?: { nome?: string | null } | null;
};

type DailyFlowItem = {
  day: string;
  credit: number;
  debit: number;
};

type ExtremumTransaction = {
  amount: number;
  description: string;
  date: string;
};

function AnalyticsPanel() {
  const [dailyFlow, setDailyFlow] = useState<DailyFlowItem[]>([]);
  const [categorySpend, setCategorySpend] = useState<
    { label: string; value: number }[]
  >([]);
  const [monthLabel, setMonthLabel] = useState('');
  const [maxCredit, setMaxCredit] = useState<ExtremumTransaction | null>(null);
  const [maxDebit, setMaxDebit] = useState<ExtremumTransaction | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      setLoadError(null);
      const { data, error } = await fetchTransactions();
      if (error) {
        setLoadError(error.message);
        setDailyFlow([]);
        setCategorySpend([]);
        setMaxCredit(null);
        setMaxDebit(null);
        setIsLoading(false);
        return;
      }

      const rows = (data as DbTransaction[] | null) ?? [];
      const parsed = rows
        .map((row) => ({
          ...row,
          parsedDate: new Date(row.data),
          amount: Number(row.valor) || 0,
        }))
        .filter((row) => !Number.isNaN(row.parsedDate.getTime()));

      const baseDate = parsed.reduce<Date | null>((latest, row) => {
        if (!latest || row.parsedDate > latest) {
          return row.parsedDate;
        }
        return latest;
      }, null);

      const refDate = baseDate ?? new Date();
      const year = refDate.getFullYear();
      const month = refDate.getMonth();
      const daysInMonth = new Date(year, month + 1, 0).getDate();

      const flow: DailyFlowItem[] = Array.from(
        { length: daysInMonth },
        (_, index) => ({
          day: String(index + 1).padStart(2, '0'),
          credit: 0,
          debit: 0,
        })
      );

      const categoryMap = new Map<string, number>();
      let highestCredit: ExtremumTransaction | null = null;
      let highestDebit: ExtremumTransaction | null = null;

      parsed.forEach((row) => {
        if (
          row.parsedDate.getFullYear() !== year ||
          row.parsedDate.getMonth() !== month
        ) {
          return;
        }

        const dayIndex = row.parsedDate.getDate() - 1;
        if (!flow[dayIndex]) return;

        const normalizedType = (row.ofx_trntype ?? '').toUpperCase();
        const isCreditType = ['CREDIT', 'DIRECTDEP', 'DEP', 'CASH'].includes(
          normalizedType
        );
        const isDebitType = [
          'DEBIT',
          'POS',
          'ATM',
          'PAYMENT',
          'TRANSFER',
          'FEE',
          'CHECK',
        ].includes(normalizedType);
        const amountValue = Math.abs(row.amount);
        const description =
          row.descricao?.trim() || 'Transacao sem descricao';
        const dateValue = row.data;

        if (isCreditType) {
          flow[dayIndex].credit += amountValue;
          if (!highestCredit || amountValue > highestCredit.amount) {
            highestCredit = {
              amount: amountValue,
              description,
              date: dateValue,
            };
          }
          return;
        }

        if (isDebitType) {
          flow[dayIndex].debit += amountValue;
          const category = row.categorias?.nome ?? 'Nao categorizado';
          categoryMap.set(
            category,
            (categoryMap.get(category) ?? 0) + amountValue
          );
          if (!highestDebit || amountValue > highestDebit.amount) {
            highestDebit = {
              amount: amountValue,
              description,
              date: dateValue,
            };
          }
          return;
        }

        if (row.amount >= 0) {
          flow[dayIndex].credit += row.amount;
          const creditValue = Math.abs(row.amount);
          if (!highestCredit || creditValue > highestCredit.amount) {
            highestCredit = {
              amount: creditValue,
              description,
              date: dateValue,
            };
          }
        } else {
          const debitValue = Math.abs(row.amount);
          flow[dayIndex].debit += debitValue;
          const category = row.categorias?.nome ?? 'Nao categorizado';
          categoryMap.set(
            category,
            (categoryMap.get(category) ?? 0) + debitValue
          );
          if (!highestDebit || debitValue > highestDebit.amount) {
            highestDebit = {
              amount: debitValue,
              description,
              date: dateValue,
            };
          }
        }
      });

      const sortedCategories = Array.from(categoryMap.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map(([label, value]) => ({ label, value }));

      const monthName = new Intl.DateTimeFormat('pt-BR', {
        month: 'long',
        year: 'numeric',
      }).format(refDate);

      setDailyFlow(flow);
      setCategorySpend(sortedCategories);
      setMonthLabel(monthName);
      setMaxCredit(highestCredit);
      setMaxDebit(highestDebit);
      setIsLoading(false);
    };

    load();
  }, []);

  const totals = useMemo(
    () =>
      dailyFlow.reduce(
        (acc, item) => ({
          credit: acc.credit + item.credit,
          debit: acc.debit + item.debit,
        }),
        { credit: 0, debit: 0 }
      ),
    [dailyFlow]
  );

  return (
    <section className="space-y-6">
      <div className="space-y-6">
        {isLoading ? (
          <Skeleton className="h-64 w-full" />
        ) : loadError ? (
          <div className="alert alert-danger">{loadError}</div>
        ) : (
          <LineChart data={dailyFlow} />
        )}

        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="panel p-6">
            <p className="eyebrow">Gastos por categoria</p>
            <div className="mt-6">
              {isLoading ? (
                <Skeleton className="h-40 w-full" />
              ) : (
                <BarChart data={categorySpend} />
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="panel-soft rounded-2xl border border-[color:var(--border)] p-5 text-white">
              <p className="eyebrow">Maiores transacoes</p>
              <div className="mt-4 space-y-3 text-sm">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-muted">
                      Credito
                    </p>
                    <p className="text-sm text-slate-100">
                      {maxCredit?.description ?? 'Sem dados'}
                    </p>
                    <p className="text-xs text-muted">
                      {maxCredit ? formatDate(maxCredit.date) : ''}
                    </p>
                  </div>
                  <p className="text-lg font-semibold text-[color:var(--accent)]">
                    {formatCurrency(maxCredit?.amount ?? 0)}
                  </p>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-muted">
                      Debito
                    </p>
                    <p className="text-sm text-slate-100">
                      {maxDebit?.description ?? 'Sem dados'}
                    </p>
                    <p className="text-xs text-muted">
                      {maxDebit ? formatDate(maxDebit.date) : ''}
                    </p>
                  </div>
                  <p className="text-lg font-semibold text-[color:var(--danger)]">
                    {formatCurrency(maxDebit?.amount ?? 0)}
                  </p>
                </div>
              </div>
            </div>
            <div className="panel-soft rounded-2xl border border-[color:var(--border)] p-5 text-white">
              <p className="eyebrow">Resumo mensal</p>
              <div className="mt-3 flex flex-wrap gap-4 text-sm text-muted">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-muted">
                    Credito
                  </p>
                  <p className="text-lg font-semibold text-[color:var(--accent)]">
                    {formatCurrency(totals.credit)}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-muted">
                    Debito
                  </p>
                  <p className="text-lg font-semibold text-[color:var(--danger)]">
                    {formatCurrency(totals.debit)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AnalyticsPanel;
