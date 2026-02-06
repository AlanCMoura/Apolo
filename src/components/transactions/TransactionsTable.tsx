import { formatCurrency, formatDate } from '../../lib/format';
import type { Transaction } from '../../types/finance';

interface TransactionsTableProps {
  transactions: Transaction[];
  selectedIds: string[];
  onToggleSelect: (id: string) => void;
  onToggleSelectAll: () => void;
  sortKey: keyof Transaction;
  sortDirection: 'asc' | 'desc';
  onSortChange: (key: keyof Transaction) => void;
}

const headers: { key: keyof Transaction; label: string }[] = [
  { key: 'date', label: 'DTPOSTED' },
  { key: 'description', label: 'MEMO' },
  { key: 'category', label: 'Categoria' },
  { key: 'ofxType', label: 'TRNTYPE' },
  { key: 'amount', label: 'TRNAMT' },
];

function TransactionsTable({
  transactions,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  sortKey,
  sortDirection,
  onSortChange,
}: TransactionsTableProps) {
  const allSelected =
    transactions.length > 0 && selectedIds.length === transactions.length;

  return (
    <div className="panel overflow-hidden">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="bg-[rgba(10,16,32,0.9)] text-xs uppercase tracking-[0.35em] text-muted">
          <tr>
            <th className="px-4 py-3">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={onToggleSelectAll}
                aria-label="Selecionar todas as transacoes"
              />
            </th>
            {headers.map((header) => (
              <th key={header.key} className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => onSortChange(header.key)}
                  className="flex items-center gap-2 text-left text-xs font-semibold text-muted hover:text-slate-100"
                >
                  {header.label}
                  {sortKey === header.key ? (
                    <span className="text-slate-100">
                      {sortDirection === 'asc' ? 'ASC' : 'DESC'}
                    </span>
                  ) : null}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {transactions.map((transaction) => {
            const ofxType = transaction.ofxType ?? 'OTHER';
            const ofxTone =
              ofxType === 'DEBIT'
                ? 'text-[color:var(--danger)]'
                : ofxType === 'CREDIT'
                  ? 'text-[color:var(--accent)]'
                  : 'text-slate-300';

            return (
              <tr
                key={transaction.id}
                className="border-t border-[color:var(--border)] text-slate-300 hover:bg-[rgba(15,23,42,0.6)]"
              >
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(transaction.id)}
                    onChange={() => onToggleSelect(transaction.id)}
                    aria-label={`Selecionar ${transaction.description}`}
                  />
                </td>
                <td className="px-4 py-3 text-slate-100">
                  {formatDate(transaction.date)}
                </td>
                <td className="px-4 py-3">{transaction.description}</td>
                <td className="px-4 py-3">{transaction.category}</td>
                <td className={`px-4 py-3 font-semibold ${ofxTone}`}>
                  {ofxType}
                </td>
                <td className="px-4 py-3 font-mono text-slate-100">
                  {formatCurrency(transaction.amount)}
                </td>
              </tr>
            );
          })}
          {transactions.length === 0 ? (
            <tr>
              <td
                colSpan={headers.length + 1}
                className="px-4 py-6 text-center text-sm text-muted"
              >
                Nenhuma transacao encontrada com os filtros atuais.
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}

export default TransactionsTable;
