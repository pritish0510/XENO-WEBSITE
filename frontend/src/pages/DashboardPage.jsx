import { useState, Suspense, useRef } from 'react';
import Spline from '@splinetool/react-spline';
import { Play, RotateCcw, Upload, Eye, Shield, Zap, BarChart3, FileCheck, ArrowDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FileUploadZone } from '@/components/FileUploadZone';
import { StatsCards, ErrorBreakdownChart, ValidityPieChart } from '@/components/StatsDashboard';
import { DownloadActions, ChunkDownloads } from '@/components/DownloadActions';
import { SummaryTable } from '@/components/SummaryTable';
import { EmptyState, LoadingState, SampleDownloadButton } from '@/components/EmptyState';
import { useDarkMode } from '@/hooks/useDarkMode';
import { useFileUpload, useValidation } from '@/hooks/useValidation';
import { useToast } from '@/hooks/use-toast';
import { api } from '@/services/api';

function SplineScene() {
  return (
    <Suspense fallback={null}>
      <Spline
        scene="https://prod.spline.design/6Wq1Q7YGyM-iab9i/scene.splinecode"
        style={{ width: '100%', height: '100%' }}
      />
    </Suspense>
  );
}

export function DashboardPage() {
  useDarkMode();
  const { toast } = useToast();
  const fileUpload = useFileUpload();
  const validation = useValidation();
  const [showRules, setShowRules] = useState(false);
  const [rules, setRules] = useState(null);
  const uploadRef = useRef(null);

  const handleValidate = async () => {
    if (!fileUpload.file) {
      toast({
        variant: 'destructive',
        title: 'No file selected',
        description: 'Please upload a CSV file before validating.',
      });
      return;
    }

    try {
      await validation.processFile(fileUpload.file);
      toast({
        variant: 'success',
        title: 'Validation complete',
        description: 'Your file has been processed successfully.',
      });
    } catch (err) {
      toast({
        variant: 'destructive',
        title: 'Validation failed',
        description: err.message,
      });
    }
  };

  const handleReset = () => {
    fileUpload.clearFile();
    validation.reset();
  };

  const handleDownloadSample = () => {
    const url = api.getDownloadUrl('sample');
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sample_transactions.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShowRules = async () => {
    try {
      const data = await api.getValidationRules();
      setRules(data);
      setShowRules(true);
    } catch (err) {
      toast({
        variant: 'destructive',
        title: 'Failed to load rules',
        description: err.message,
      });
    }
  };

  const scrollToUpload = () => {
    uploadRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const features = [
    {
      icon: Shield,
      title: 'Transaction Validation',
      description: 'Validate order IDs, payment methods, and transaction integrity with configurable rules.',
    },
    {
      icon: FileCheck,
      title: 'CSV Cleaning',
      description: 'Automatically detect and isolate invalid rows, outputting clean datasets ready for use.',
    },
    {
      icon: Zap,
      title: 'Phone & Date Validation',
      description: 'Verify phone number formats and date fields against customizable patterns and ranges.',
    },
    {
      icon: BarChart3,
      title: 'Automated Chunking',
      description: 'Large files are automatically split into manageable chunks based on configurable thresholds.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#050505] text-white relative overflow-x-hidden">
      {/* Spline 3D Background */}
      <div className="fixed inset-0 z-0">
        <SplineScene />
        <div className="absolute inset-0 bg-gradient-to-b from-[#050505]/60 via-[#050505]/80 to-[#050505]" />
      </div>

      {/* Hero Section */}
      <section className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 text-center">
        <div className="animate-fade-in-up">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm text-white/60 backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
            Powered by intelligent validation
          </div>
        </div>

        <h1 className="animate-fade-in-up text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight leading-[1.05]" style={{ animationDelay: '0.1s' }}>
          <span className="text-white/60 font-light">WELCOME TO</span>
          <br />
          <span className="text-primary text-glow-green">DATAGUARD</span>
        </h1>

        <p className="animate-fade-in-up mt-4 text-xl sm:text-2xl md:text-3xl font-light tracking-wide text-white/50" style={{ animationDelay: '0.2s' }}>
          Validate. Clean. Process.
        </p>

        <p className="animate-fade-in-up mt-6 max-w-2xl text-base sm:text-lg text-white/40 leading-relaxed" style={{ animationDelay: '0.3s' }}>
          Enterprise-grade transaction validation, CSV cleaning, phone and date verification,
          payment method validation, and automated chunking — all in one powerful tool.
        </p>

        <div className="animate-fade-in-up mt-10 flex flex-wrap items-center justify-center gap-4" style={{ animationDelay: '0.4s' }}>
          <Button size="lg" onClick={scrollToUpload} className="gap-2.5 text-base px-8">
            <Upload className="h-5 w-5" />
            Upload CSV
          </Button>
          <Button size="lg" variant="outline" onClick={handleDownloadSample} className="gap-2.5 text-base px-8">
            <Eye className="h-5 w-5" />
            View Sample
          </Button>
        </div>

        <button
          onClick={scrollToUpload}
          className="animate-fade-in-up mt-16 text-white/20 hover:text-white/50 transition-colors duration-300"
          style={{ animationDelay: '0.6s' }}
        >
          <ArrowDown className="h-6 w-6 animate-bounce" />
        </button>
      </section>

      {/* Features Section */}
      <section className="relative z-10 py-24 px-4">
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Built for <span className="text-primary">data integrity</span>
            </h2>
            <p className="mt-3 text-white/40 text-lg max-w-xl mx-auto">
              Every feature designed to ensure your transaction data is clean, valid, and production-ready.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 stagger-children">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 transition-all duration-300 hover:border-primary/20 hover:bg-white/[0.06] hover:scale-[1.02] group"
              >
                <div className="mb-4 rounded-xl bg-primary/10 p-3 w-fit ring-1 ring-primary/20 group-hover:bg-primary/15 transition-colors">
                  <feature.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="mb-2 text-lg font-semibold text-white">{feature.title}</h3>
                <p className="text-sm text-white/40 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Upload & Validate Section */}
      <section ref={uploadRef} className="relative z-10 py-12 px-4 scroll-mt-8">
        <div className="mx-auto max-w-4xl">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-8 space-y-6">
            {/* Section Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-white">Upload & Validate</h2>
                <p className="text-white/40 mt-1">
                  Upload transaction CSV files for automated validation
                </p>
              </div>
              <div className="flex gap-2">
                <SampleDownloadButton />
                <Button variant="ghost" size="sm" onClick={handleShowRules} className="text-white/40 hover:text-white">
                  View Rules
                </Button>
              </div>
            </div>

            {/* Upload Zone */}
            <FileUploadZone
              file={fileUpload.file}
              error={fileUpload.error}
              isDragging={fileUpload.isDragging}
              onDrop={fileUpload.handleDrop}
              onDragOver={fileUpload.handleDragOver}
              onDragLeave={fileUpload.handleDragLeave}
              onFileSelect={fileUpload.handleFileSelect}
              onClear={fileUpload.clearFile}
              formatFileSize={fileUpload.formatFileSize}
              disabled={validation.loading}
            />

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3">
              <Button
                onClick={handleValidate}
                disabled={!fileUpload.file || validation.loading}
                size="lg"
                className="gap-2"
              >
                <Play className="h-4 w-4" />
                Validate File
              </Button>
              {(fileUpload.file || validation.result) && (
                <Button variant="outline" onClick={handleReset} className="gap-2" size="lg">
                  <RotateCcw className="h-4 w-4" />
                  Reset
                </Button>
              )}
            </div>

            {/* Loading State */}
            {validation.loading && <LoadingState progress={validation.progress} />}
          </div>
        </div>
      </section>

      {/* Results Dashboard */}
      {!validation.loading && validation.result && (
        <section className="relative z-10 py-12 px-4 animate-slide-up">
          <div className="mx-auto max-w-6xl space-y-6">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-white">Validation Results</h2>
              <p className="text-white/40 mt-1">
                {validation.result.fileName} ({validation.result.fileSizeFormatted})
              </p>
            </div>

            <StatsCards stats={validation.result.stats} />

            <div className="grid gap-6 lg:grid-cols-2">
              <ErrorBreakdownChart errorBreakdown={validation.result.stats.errorBreakdown} />
              <ValidityPieChart stats={validation.result.stats} />
            </div>

            <DownloadActions
              jobId={validation.result.jobId}
              chunked={validation.result.chunked}
              chunkFiles={validation.result.chunkFiles}
            />

            {validation.result.chunked && (
              <ChunkDownloads
                jobId={validation.result.jobId}
                chunkFiles={validation.result.chunkFiles}
              />
            )}

            <SummaryTable summaryTable={validation.result.summaryTable} />
          </div>
        </section>
      )}

      {/* Empty State (when no results) */}
      {!validation.loading && !validation.result && (
        <section className="relative z-10 py-12 px-4">
          <div className="mx-auto max-w-4xl">
            <EmptyState onDownloadSample={handleDownloadSample} />
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="relative z-10 py-12 px-4 border-t border-white/5">
        <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/20">
              <Shield className="h-4 w-4 text-primary" />
            </div>
            <span className="font-semibold text-white/60">DataGuard</span>
          </div>
          <p className="text-sm text-white/30">
            Validate. Clean. Process. — Built for data integrity.
          </p>
        </div>
      </footer>

      {/* Rules Modal */}
      {showRules && rules && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="max-h-[80vh] w-full max-w-2xl overflow-auto rounded-2xl border border-white/10 bg-[#0a0a0a]/95 backdrop-blur-2xl p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">Validation Rules Configuration</h3>
              <Button variant="ghost" size="sm" onClick={() => setShowRules(false)} className="text-white/40 hover:text-white">
                Close
              </Button>
            </div>
            <pre className="rounded-xl bg-white/5 border border-white/5 p-4 text-xs overflow-x-auto text-white/60 font-mono">
              {JSON.stringify(rules, null, 2)}
            </pre>
            <p className="mt-4 text-sm text-white/30">
              Edit backend/config/validation-rules.json to customize validation rules.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
