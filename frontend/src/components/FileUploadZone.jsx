import { Upload, FileText, X, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function FileUploadZone({
  file,
  error,
  isDragging,
  onDrop,
  onDragOver,
  onDragLeave,
  onFileSelect,
  onClear,
  formatFileSize,
  disabled,
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl transition-all duration-300 hover:border-white/15 hover:bg-white/[0.06]">
      <div className="p-6">
        {!file ? (
          <div
            onDrop={disabled ? undefined : onDrop}
            onDragOver={disabled ? undefined : onDragOver}
            onDragLeave={disabled ? undefined : onDragLeave}
            className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-12 transition-all duration-300 ${
              isDragging
                ? 'border-primary bg-primary/5 shadow-[0_0_30px_rgba(34,197,94,0.15)]'
                : 'border-white/10 hover:border-primary/40 hover:bg-white/[0.02]'
            } ${disabled ? 'opacity-50 pointer-events-none' : 'cursor-pointer'}`}
          >
            <input
              type="file"
              accept=".csv"
              onChange={onFileSelect}
              className="hidden"
              id="file-upload"
              disabled={disabled}
            />
            <label htmlFor="file-upload" className="flex flex-col items-center cursor-pointer">
              <div className="mb-4 rounded-xl bg-primary/10 p-4 ring-1 ring-primary/20">
                <Upload className="h-8 w-8 text-primary" />
              </div>
              <p className="mb-1 text-lg font-medium text-white">
                Drag & drop your CSV file here
              </p>
              <p className="mb-4 text-sm text-white/40">
                or click to browse — CSV only, max 10MB
              </p>
              <Button variant="outline" size="sm" asChild>
                <span>Choose File</span>
              </Button>
            </label>
          </div>
        ) : (
          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-primary/10 p-2.5 ring-1 ring-primary/20">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium text-white">{file.name}</p>
                <p className="text-sm text-white/40">{formatFileSize(file.size)}</p>
              </div>
            </div>
            {!disabled && (
              <Button variant="ghost" size="icon" onClick={onClear} aria-label="Remove file" className="text-white/40 hover:text-white">
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        )}

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-destructive/10 p-3 text-sm text-destructive ring-1 ring-destructive/20">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>
    </div>
  );
}
