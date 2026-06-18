import { FileSpreadsheet, Loader2, Download, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { api } from '@/services/api';

export function EmptyState({ onDownloadSample }) {
  return (
    <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] backdrop-blur-xl py-16 flex flex-col items-center justify-center text-center px-6">
      <div className="mb-4 rounded-xl bg-primary/10 p-4 ring-1 ring-primary/20">
        <Shield className="h-8 w-8 text-primary" />
      </div>
      <h3 className="mb-2 text-lg font-semibold text-white">No validation results yet</h3>
      <p className="mb-6 max-w-md text-sm text-white/40">
        Upload a transaction CSV file to validate order data, payment methods, phone numbers,
        and more. Download our sample file to see the expected format.
      </p>
      <Button variant="outline" onClick={onDownloadSample} className="gap-2">
        <Download className="h-4 w-4" />
        Download Sample CSV
      </Button>
    </div>
  );
}

export function LoadingState({ progress }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl py-16 flex flex-col items-center justify-center text-center">
      <Loader2 className="mb-4 h-10 w-10 animate-spin text-primary" />
      <h3 className="mb-2 text-lg font-semibold text-white">Validating your data...</h3>
      <p className="mb-6 text-sm text-white/40">
        Parsing CSV and running validation rules
      </p>
      <div className="w-full max-w-xs space-y-2">
        <Progress value={progress} />
        <p className="text-center text-xs text-white/40">{progress}%</p>
      </div>
    </div>
  );
}

export function SampleDownloadButton() {
  const handleDownload = () => {
    const url = api.getDownloadUrl('sample');
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sample_transactions.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Button variant="outline" size="sm" onClick={handleDownload} className="gap-2">
      <Download className="h-4 w-4" />
      Download Sample
    </Button>
  );
}
