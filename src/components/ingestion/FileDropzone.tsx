import { useCallback, useState } from 'react';
import type { ChangeEvent, DragEvent } from 'react';

interface FileDropzoneProps {
  onFilesSelected: (files: File[]) => void;
  isLoading?: boolean;
}

const acceptedTypes = ['.csv', '.ofx'];

function FileDropzone({ onFilesSelected, isLoading }: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      setIsDragging(false);
      const files = Array.from(event.dataTransfer.files);
      onFilesSelected(files);
    },
    [onFilesSelected]
  );

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleInput = (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files ? Array.from(event.target.files) : [];
    onFilesSelected(files);
    event.target.value = '';
  };

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      className={`dropzone flex flex-col items-center justify-center gap-3 px-6 py-10 text-center ${
        isDragging ? 'dropzone-active' : ''
      }`}
    >
      <div className="tag">
        Data Ingestion
      </div>
      <p className="text-base font-semibold text-slate-100">
        Solte seus arquivos OFX ou CSV aqui
      </p>
      <p className="text-sm text-muted">
        Ou selecione manualmente. Tipos aceitos: {acceptedTypes.join(', ')}.
      </p>
      <label
        className={`btn-primary ${isLoading ? 'pointer-events-none opacity-70' : ''}`}
      >
        {isLoading ? 'Processando...' : 'Selecionar arquivos'}
        <input
          type="file"
          className="hidden"
          accept={acceptedTypes.join(',')}
          multiple
          onChange={handleInput}
          disabled={isLoading}
        />
      </label>
    </div>
  );
}

export default FileDropzone;
