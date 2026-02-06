export type PaymentMethod =
  | 'Cartao'
  | 'PIX'
  | 'Boleto'
  | 'Transferencia'
  | 'Debito';

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  category: string;
  method: PaymentMethod;
  ofxType?: string;
  fitId?: string;
  account: string;
}

export interface CategoryRule {
  id: string;
  pattern: string;
  category: string;
  confidence: number;
  matches: number;
  active: boolean;
}

export interface IngestionResult {
  transactions: Transaction[];
  errors: string[];
  sources: Record<string, number>;
}
