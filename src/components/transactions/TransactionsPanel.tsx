import { useEffect, useMemo, useState } from 'react';
import FiltersBar, {
  TransactionFilters,
} from './FiltersBar';
import TransactionsTable from './TransactionsTable';
import SectionHeader from '../ui/SectionHeader';
import Skeleton from '../ui/Skeleton';
import { fetchTransactions } from '../../services/transactionsApi';
import type { Transaction } from '../../types/finance';

const defaultFilters: TransactionFilters = {
  query: '',
  ofxType: 'Todos',
  dateFrom: '',
  dateTo: '',
  minAmount: '',
  maxAmount: '',
};

const sortTransactions = (
  transactions: Transaction[],
  key: keyof Transaction,
  direction: 'asc' | 'desc'
) => {
  return [...transactions].sort((a, b) => {
    const first = a[key];
    const second = b[key];
    if (typeof first === 'number' && typeof second === 'number') {
      return direction === 'asc' ? first - second : second - first;
    }
    return direction === 'asc'
      ? String(first).localeCompare(String(second))
      : String(second).localeCompare(String(first));
  });
};

const mapOfxTypeToMethod = (ofxType?: string): Transaction['method'] => {
  const normalized = (ofxType ?? '').toUpperCase();
  if (['DEBIT', 'POS', 'ATM'].includes(normalized)) {
    return 'Debito';
  }
  if (['CHECK', 'PAYMENT'].includes(normalized)) {
    return 'Boleto';
  }
  if (['CREDIT', 'DIRECTDEP'].includes(normalized)) {
    return 'Transferencia';
  }
  if (['PIX'].includes(normalized)) {
    return 'PIX';
  }
  return 'Transferencia';
};

type DbTransaction = {
  id: string;
  data: string;
  descricao: string;
  valor: number;
  conta_identificador?: string | null;
  ofx_trntype?: string | null;
  id_unico_ofx?: string | null;
  categorias?: { nome?: string | null } | null;
};

function TransactionsPanel() {
  const [filters, setFilters] = useState(defaultFilters);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkCategory, setBulkCategory] = useState('');
  const [sortKey, setSortKey] = useState<keyof Transaction>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      setLoadError(null);
      const { data, error } = await fetchTransactions();
      if (error) {
        setLoadError(error.message);
        setTransactions([]);
        setIsLoading(false);
        return;
      }

      const mapped = (data as DbTransaction[] | null)?.map((row) => ({
        id: row.id,
        date: row.data,
        description: row.descricao,
        amount: Number(row.valor),
        category: row.categorias?.nome ?? 'Nao categorizado',
        method: mapOfxTypeToMethod(row.ofx_trntype ?? undefined),
        ofxType: row.ofx_trntype ?? 'OTHER',
        fitId: row.id_unico_ofx ?? undefined,
        account: row.conta_identificador ?? 'Conta OFX',
      })) ?? [];

      setTransactions(mapped);
      setIsLoading(false);
    };

    load();
  }, []);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((transaction) => {
      const query = filters.query.toLowerCase();
      const matchesQuery =
        !query ||
        transaction.description.toLowerCase().includes(query) ||
        transaction.category.toLowerCase().includes(query);
      const transactionOfxType = transaction.ofxType ?? 'OTHER';
      const matchesOfxType =
        filters.ofxType === 'Todos' ||
        transactionOfxType === filters.ofxType;
      const matchesDateFrom =
        !filters.dateFrom || transaction.date >= filters.dateFrom;
      const matchesDateTo =
        !filters.dateTo || transaction.date <= filters.dateTo;
      const matchesMin =
        !filters.minAmount ||
        transaction.amount >= Number(filters.minAmount);
      const matchesMax =
        !filters.maxAmount ||
        transaction.amount <= Number(filters.maxAmount);

      return (
        matchesQuery &&
        matchesOfxType &&
        matchesDateFrom &&
        matchesDateTo &&
        matchesMin &&
        matchesMax
      );
    });
  }, [filters, transactions]);

  const orderedTransactions = useMemo(
    () => sortTransactions(filteredTransactions, sortKey, sortDirection),
    [filteredTransactions, sortKey, sortDirection]
  );

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    setSelectedIds((prev) =>
      prev.length === orderedTransactions.length
        ? []
        : orderedTransactions.map((item) => item.id)
    );
  };

  const handleSortChange = (key: keyof Transaction) => {
    if (key === sortKey) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDirection('asc');
    }
  };

  const applyBulkCategory = () => {
    if (!bulkCategory) return;
    // UI-only: aqui enviamos a atualizacao para o backend/Supabase.
    setBulkCategory('');
    setSelectedIds([]);
  };

  return (
    <section className="space-y-6">
      <SectionHeader
        title="Tabela de transacoes"
        description="Filtros avancados, ordenacao e edicao em massa de categorias."
      />

      <FiltersBar filters={filters} onChange={setFilters} />

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
        </div>
      ) : loadError ? (
        <div className="alert alert-danger">{loadError}</div>
      ) : (
        <TransactionsTable
          transactions={orderedTransactions}
          selectedIds={selectedIds}
          onToggleSelect={toggleSelect}
          onToggleSelectAll={toggleSelectAll}
          sortKey={sortKey}
          sortDirection={sortDirection}
          onSortChange={handleSortChange}
        />
      )}
    </section>
  );
}

export default TransactionsPanel;
