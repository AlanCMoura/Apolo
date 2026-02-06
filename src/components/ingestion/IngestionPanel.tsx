import { useState } from 'react';
import FileDropzone from './FileDropzone';
import Skeleton from '../ui/Skeleton';
import SectionHeader from '../ui/SectionHeader';
import { ingestFiles } from '../../lib/fileProcessing';
import { formatCurrency } from '../../lib/format';
import { createImportWithTransactions } from '../../services/importacoesApi';
import type { IngestionResult } from '../../types/finance';

function IngestionPanel() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [result, setResult] = useState<IngestionResult | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const handleFiles = async (files: File[]) => {
    if (files.length === 0) {
      return;
    }
    setIsLoading(true);
    setSaveMessage(null);
    setSaveError(null);
    const ingestion = await ingestFiles(files);
    setResult(ingestion);
    setIsLoading(false);

    if (ingestion.transactions.length === 0) {
      return;
    }

    setIsSaving(true);
    try {
      const summary = await createImportWithTransactions({
        files,
        transactions: ingestion.transactions,
        errors: ingestion.errors,
      });
      setSaveMessage(
        `Importacao ${summary.importId} salva com ${summary.inserted} transacoes.`
      );
    } catch (error) {
      setSaveError(
        error instanceof Error ? error.message : 'Erro ao salvar importacao.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const totalValue = result?.transactions.reduce(
    (acc, tx) => acc + tx.amount,
    0
  );

  return (
    <section className="space-y-6">
      <SectionHeader
        title="Data Ingestion"
        description="Importe arquivos OFX ou CSV e valide a consistencia antes da analise."
      />

      <FileDropzone onFilesSelected={handleFiles} isLoading={isLoading} />

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-3">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      ) : result ? (
        <div className="grid gap-4 md:grid-cols-3">
          <div className="panel p-4">
            <p className="eyebrow">Registros</p>
            <p className="mt-2 text-2xl font-semibold text-slate-100">
              {result.transactions.length}
            </p>
            <p className="text-xs text-muted">
              Arquivos processados: {Object.keys(result.sources).length}
            </p>
          </div>
          <div className="panel p-4">
            <p className="eyebrow">Volume</p>
            <p className="mt-2 text-2xl font-semibold text-slate-100 font-mono">
              {formatCurrency(totalValue ?? 0)}
            </p>
            <p className="text-xs text-muted">
              Soma de entradas e saidas.
            </p>
          </div>
          <div className="panel p-4">
            <p className="eyebrow">Alertas</p>
            <p className="mt-2 text-2xl font-semibold text-slate-100">
              {result.errors.length}
            </p>
            <p className="text-xs text-muted">
              Arquivos com inconsistencias.
            </p>
          </div>
        </div>
      ) : null}

      {isSaving ? (
        <div className="alert">Salvando importacao no Supabase...</div>
      ) : null}

      {saveMessage ? (
        <div className="alert alert-success">{saveMessage}</div>
      ) : null}

      {saveError ? (
        <div className="alert alert-danger">{saveError}</div>
      ) : null}

      {result?.errors.length ? (
        <div className="alert alert-warning">
          <p className="font-semibold">Arquivos com erro</p>
          <ul className="mt-2 list-disc pl-5">
            {result.errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

export default IngestionPanel;
