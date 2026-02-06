import { supabase } from './supabase';
import type { CategoryRule, Transaction } from '../types/finance';

export const fetchTransactions = async () => {
  return supabase
    .from('transacoes')
    .select(
      `
      id,
      data,
      descricao,
      valor,
      conta_identificador,
      ofx_trntype,
      id_unico_ofx,
      categoria_id,
      categorias ( nome )
    `
    )
    .order('data', { ascending: false });
};

export const upsertTransactions = async (transactions: Transaction[]) => {
  return supabase.from('transacoes').upsert(transactions, {
    onConflict: 'user_id,id_unico_ofx',
  });
};

export const updateCategoriesBulk = async (
  transactionIds: string[],
  categoryId: number | null
) => {
  return supabase
    .from('transacoes')
    .update({ categoria_id: categoryId })
    .in('id', transactionIds);
};

export const fetchCategoryRules = async () => {
  return supabase.from('regras_categorizacao').select('*').order('prioridade', {
    ascending: false,
  });
};

export const upsertCategoryRule = async (rule: CategoryRule) => {
  return supabase.from('regras_categorizacao').upsert(rule, {
    onConflict: 'id',
  });
};
