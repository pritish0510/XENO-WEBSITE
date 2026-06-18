import { Download, FileArchive, FileJson, FileSpreadsheet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { api } from '@/services/api';

export function DownloadActions({ jobId, chunked, chunkFiles }) {
  const handleDownload = (type, filename) => {
    const url = api.getDownloadUrl(type, jobId);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Download Results</CardTitle>
        <CardDescription>Export cleaned data, error reports, and chunks</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-3">
        <Button onClick={() => handleDownload('clean', 'cleaned_output.csv')} className="gap-2">
          <Download className="h-4 w-4" />
          Download Clean CSV
        </Button>
        <Button
          variant="outline"
          onClick={() => handleDownload('errors', 'error_report.csv')}
          className="gap-2"
        >
          <FileSpreadsheet className="h-4 w-4" />
          Download Error Report
        </Button>
        <Button
          variant="outline"
          onClick={() => handleDownload('stats', 'validation_stats.json')}
          className="gap-2"
        >
          <FileJson className="h-4 w-4" />
          Export Statistics
        </Button>
        {chunked && (
          <Button
            variant="outline"
            onClick={() => handleDownload('chunks', 'chunks.zip')}
            className="gap-2"
          >
            <FileArchive className="h-4 w-4" />
            Download ZIP of Chunks
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

export function ChunkDownloads({ jobId, chunkFiles }) {
  if (!chunkFiles || chunkFiles.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>CSV Chunks</CardTitle>
        <CardDescription>
          File was split into {chunkFiles.length} chunks due to size threshold
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {chunkFiles.map((chunk) => (
            <a
              key={chunk.name}
              href={api.getDownloadUrl('chunk', jobId, chunk.name)}
              download={chunk.name}
              className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-4 transition-all duration-300 hover:border-white/15 hover:bg-white/[0.06] hover:scale-[1.02]"
            >
              <div className="flex items-center gap-2.5">
                <div className="rounded-lg bg-primary/10 p-1.5 ring-1 ring-primary/20">
                  <FileSpreadsheet className="h-3.5 w-3.5 text-primary" />
                </div>
                <span className="font-medium text-white/80">{chunk.name}</span>
              </div>
              <span className="text-sm text-white/40">{chunk.recordCount} rows</span>
            </a>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
