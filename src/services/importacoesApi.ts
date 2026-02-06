import { supabase } from './supabase';
import type { Transaction } from '../types/finance';

interface ImportPayload {
  files: File[];
  transactions: Transaction[];
  errors: string[];
}

interface ImportSummary {
  importId: string;
  inserted: number;
}

const cleanDescription = (value: string) =>
  value.replace(/\s+/g, ' ').trim();

const resolveImportType = (files: File[]) => {
  const extensions = new Set(
    files
      .map((file) => file.name.split('.').pop()?.toUpperCase())
      .filter(Boolean)
  );
  if (extensions.size === 0) return 'DESCONHECIDO';
  if (extensions.size === 1) return Array.from(extensions)[0] ?? 'DESCONHECIDO';
  return 'MIXED';
};

export const createImportWithTransactions = async (
  payload: ImportPayload
): Promise<ImportSummary> => {
  const { data: userData, error: userError } =
    await supabase.auth.getUser();

  if (userError || !userData?.user) {
    throw new Error('Usuario nao autenticado no Supabase.');
  }

  const userId = userData.user.id;
  const fileNames =
    payload.files.map((file) => file.name).join(', ') || 'upload';
  const tipo = resolveImportType(payload.files);

  const { data: importData, error: importError } = await supabase
    .from('importacoes')
    .insert({
      user_id: userId,
      nome_arquivo: fileNames,
      tipo,
      qtd_linhas: payload.transactions.length,
      erros: payload.errors.length ? payload.errors.join(' | ') : null,
    })
    .select('id')
    .single();

  if (importError || !importData) {
    throw new Error(importError?.message || 'Falha ao criar importacao.');
  }

  if (payload.transactions.length === 0) {
    return { importId: importData.id, inserted: 0 };
  }

  const rows = payload.transactions.map((transaction) => ({
    user_id: userId,
    importacao_id: importData.id,
    categoria_id: null,
    data: transaction.date,
    descricao: cleanDescription(transaction.description),
    descricao_original: transaction.description,
    valor: transaction.amount,
    conta_identificador: transaction.account || null,
    ofx_trntype: transaction.ofxType ?? null,
    id_unico_ofx: transaction.fitId ?? null,
  }));

  const { error: insertError } = await supabase
    .from('transacoes')
    .upsert(rows, { onConflict: 'user_id,id_unico_ofx' });

  if (insertError) {
    throw new Error(insertError.message || 'Falha ao inserir transacoes.');
  }

  return { importId: importData.id, inserted: rows.length };
};
