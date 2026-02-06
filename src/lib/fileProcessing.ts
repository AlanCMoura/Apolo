import { IngestionResult, Transaction } from '../types/finance';

const createId = () => `tx-${Math.random().toString(36).slice(2, 10)}`;

const normalizeAmount = (value: string) => {
  const normalized = value
    .replace(/[^\d,-]/g, '')
    .replace(/\./g, '')
    .replace(',', '.');
  const amount = Number(normalized);
  return Number.isNaN(amount) ? 0 : amount;
};

const parseCsvTransactions = (content: string): Transaction[] => {
  const [headerLine, ...rows] = content.split(/\r?\n/).filter(Boolean);
  if (!headerLine) {
    return [];
  }

  const headers = headerLine.split(',').map((header) => header.trim());
  return rows.map((row, index) => {
    const columns = row.split(',').map((value) => value.trim());
    const get = (key: string, fallback = '') => {
      const idx = headers.findIndex(
        (header) => header.toLowerCase() === key.toLowerCase()
      );
      return idx >= 0 ? columns[idx] ?? fallback : fallback;
    };

    return {
      id: createId(),
      date: get('data', `2026-01-${String(index + 1).padStart(2, '0')}`),
      description: get('descricao', get('historico', 'Lancamento CSV')),
      amount: normalizeAmount(get('valor', '0')),
      category: get('categoria', 'Nao categorizado'),
      method: get('metodo', 'Cartao') as Transaction['method'],
      ofxType: 'CSV',
      account: get('conta', 'Conta principal'),
    };
  });
};

const extractTag = (block: string, tag: string) => {
  const match = block.match(new RegExp(`<${tag}>([^<\\r\\n]+)`, 'i'));
  return match?.[1]?.trim() ?? '';
};

const mapOfxTypeToMethod = (ofxType: string): Transaction['method'] => {
  const normalized = ofxType.toUpperCase();
  if (['DEBIT', 'POS', 'ATM'].includes(normalized)) {
    return 'Debito';
  }
  if (['CHECK', 'PAYMENT'].includes(normalized)) {
    return 'Boleto';
  }
  if (['CREDIT', 'DIRECTDEP'].includes(normalized)) {
    return 'Transferencia';
  }
  return 'Transferencia';
};

export const parseOfxTransactions = (content: string): Transaction[] => {
  const transactions: Transaction[] = [];
  const blocks = content.split(/<STMTTRN>/i).slice(1);
  const accountId = extractTag(content, 'ACCTID') || 'Conta OFX';

  blocks.forEach((block) => {
    const dateMatch = block.match(/<DTPOSTED>(\d{4})(\d{2})(\d{2})/i);
    const amountMatch = block.match(/<TRNAMT>([-\d.,]+)/i);
    const memo = extractTag(block, 'MEMO') || extractTag(block, 'NAME');
    const ofxType = extractTag(block, 'TRNTYPE') || 'OTHER';
    const fitId = extractTag(block, 'FITID');

    transactions.push({
      id: fitId || createId(),
      fitId: fitId || undefined,
      ofxType,
      date: dateMatch
        ? `${dateMatch[1]}-${dateMatch[2]}-${dateMatch[3]}`
        : '2026-01-01',
      description: memo || 'Lancamento OFX',
      amount: amountMatch ? Number(amountMatch[1]) : 0,
      category: 'Nao categorizado',
      method: mapOfxTypeToMethod(ofxType),
      account: accountId,
    });
  });

  return transactions;
};

export const ingestFiles = async (files: File[]): Promise<IngestionResult> => {
  const result: IngestionResult = {
    transactions: [],
    errors: [],
    sources: {},
  };

  for (const file of files) {
    const extension = file.name.split('.').pop()?.toLowerCase();
    try {
      const content = await file.text();
      const parsed =
        extension === 'csv'
          ? parseCsvTransactions(content)
          : parseOfxTransactions(content);

      result.transactions.push(...parsed);
      result.sources[file.name] = parsed.length;
    } catch (error) {
      result.errors.push(
        `Falha ao processar ${file.name}: ${String(error)}`
      );
    }
  }

  return result;
};
