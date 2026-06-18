import { Moon, Sun, FileSpreadsheet } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function Header({ isDark, onToggleDark }) {
  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <FileSpreadsheet className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold leading-tight">Transaction Data Validator</h1>
            <p className="text-xs text-muted-foreground">Validate & clean transaction CSV files</p>
          </div>
        </div>
        <Button variant="outline" size="icon" onClick={onToggleDark} aria-label="Toggle dark mode">
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
      </div>
    </header>
  );
}
