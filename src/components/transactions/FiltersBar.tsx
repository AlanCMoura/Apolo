export interface TransactionFilters {
  query: string;
  ofxType: 'Todos' | 'DEBIT' | 'CREDIT' | 'PAYMENT' | 'TRANSFER' | 'FEE' | 'OTHER';
  dateFrom: string;
  dateTo: string;
  minAmount: string;
  maxAmount: string;
}

interface FiltersBarProps {
  filters: TransactionFilters;
  onChange: (next: TransactionFilters) => void;
}

function FiltersBar({ filters, onChange }: FiltersBarProps) {
  const update = (partial: Partial<TransactionFilters>) => {
    onChange({ ...filters, ...partial });
  };

  return (
    <div className="panel grid gap-3 p-4 lg:grid-cols-8">
      <input
        className="input-field col-span-2 w-full"
        placeholder="Buscar por memo ou categoria"
        value={filters.query}
        onChange={(event) => update({ query: event.target.value })}
      />
      <input
        type="date"
        className="input-field w-full"
        value={filters.dateFrom}
        onChange={(event) => update({ dateFrom: event.target.value })}
      />
      <input
        type="date"
        className="input-field w-full"
        value={filters.dateTo}
        onChange={(event) => update({ dateTo: event.target.value })}
      />
      <input
        type="number"
        className="input-field w-full"
        placeholder="Valor minimo"
        value={filters.minAmount}
        onChange={(event) => update({ minAmount: event.target.value })}
      />
      <input
        type="number"
        className="input-field w-full"
        placeholder="Valor maximo"
        value={filters.maxAmount}
        onChange={(event) => update({ maxAmount: event.target.value })}
      />
      <select
        className="input-field w-full"
        value={filters.ofxType}
        onChange={(event) =>
          update({
            ofxType: event.target.value as TransactionFilters['ofxType'],
          })
        }
      >
        <option value="Todos">Tipo OFX</option>
        <option value="DEBIT">DEBIT</option>
        <option value="CREDIT">CREDIT</option>
        <option value="PAYMENT">PAYMENT</option>
        <option value="TRANSFER">TRANSFER</option>
        <option value="FEE">FEE</option>
        <option value="OTHER">OTHER</option>
      </select>
    </div>
  );
}

export default FiltersBar;
