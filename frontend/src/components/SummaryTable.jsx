import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, XCircle } from 'lucide-react';

export function SummaryTable({ summaryTable }) {
  if (!summaryTable || summaryTable.length === 0) return null;

  const displayRows = summaryTable.slice(0, 50);
  const hasMore = summaryTable.length > 50;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Validation Summary</CardTitle>
        <CardDescription>
          Row-level validation results
          {hasMore && ` (showing first 50 of ${summaryTable.length})`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.03]">
                <th className="px-4 py-3 text-left font-medium text-white/50">Row</th>
                <th className="px-4 py-3 text-left font-medium text-white/50">Order ID</th>
                <th className="px-4 py-3 text-left font-medium text-white/50">Status</th>
                <th className="px-4 py-3 text-left font-medium text-white/50">Errors</th>
              </tr>
            </thead>
            <tbody>
              {displayRows.map((row) => (
                <tr key={row.row_number} className="border-b border-white/5 last:border-0 transition-colors hover:bg-white/[0.03]">
                  <td className="px-4 py-3 text-white/70">{row.row_number}</td>
                  <td className="px-4 py-3 font-mono text-xs text-white/70">{row.order_id || '—'}</td>
                  <td className="px-4 py-3">
                    {row.status === 'valid' ? (
                      <span className="flex items-center gap-1.5 text-success">
                        <CheckCircle2 className="h-4 w-4" />
                        Valid
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-destructive">
                        <XCircle className="h-4 w-4" />
                        Invalid
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 max-w-md truncate text-white/40" title={row.errors}>
                    {row.errors || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
