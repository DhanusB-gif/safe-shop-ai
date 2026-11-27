import { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Download,
  Loader2,
  Play,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import type { AnalysisResult, FusionWeights, ProductCategory } from '../shared/types.ts';
import { SAMPLE_LISTINGS } from '../data/samples.ts';
import { AnalysisReportView } from './AnalysisReportView.tsx';

interface BatchItemInput {
  localId: string;
  title: string;
  brand: string;
  category: ProductCategory;
  listedPrice: number;
  referenceMsrp: number;
  description: string;
  marketplace: string;
  sellerName: string;
  sampleImagePath: string;
}

interface BatchAuditViewProps {
  weights: FusionWeights;
  onBatchComplete: (results: AnalysisResult[]) => void;
}

function buildDefaultQueue(): BatchItemInput[] {
  return SAMPLE_LISTINGS.map((s) => ({
    localId: s.id,
    title: s.title,
    brand: s.brand,
    category: s.category,
    listedPrice: s.listedPrice,
    referenceMsrp: s.referenceMsrp,
    description: s.description,
    marketplace: s.marketplace,
    sellerName: s.sellerName,
    sampleImagePath: s.sampleImagePath,
  }));
}

export function BatchAuditView({ weights, onBatchComplete }: BatchAuditViewProps) {
  const [queue, setQueue] = useState<BatchItemInput[]>(buildDefaultQueue);
  const [results, setResults] = useState<AnalysisResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedReport, setSelectedReport] = useState<AnalysisResult | null>(null);

  // Quick-add custom row state
  const [newTitle, setNewTitle] = useState('');
  const [newBrand, setNewBrand] = useState('');
  const [newCategory, setNewCategory] = useState<ProductCategory>('watches');
  const [newPrice, setNewPrice] = useState('199');
  const [newDescription, setNewDescription] = useState('');
  const [newSamplePath, setNewSamplePath] = useState(SAMPLE_LISTINGS[1].sampleImagePath);

  const handleAddRow = () => {
    if (!newTitle.trim() || !newDescription.trim()) {
      setErrorMsg('Enter both a title and description to append a batch row.');
      return;
    }
    const priceNum = Number(newPrice);
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      setErrorMsg('Enter a valid positive listed price for the new batch item.');
      return;
    }
    setErrorMsg(null);
    setQueue((prev) => [
      ...prev,
      {
        localId: `custom-${Date.now()}`,
        title: newTitle.trim(),
        brand: newBrand.trim() || 'Unspecified',
        category: newCategory,
        listedPrice: priceNum,
        referenceMsrp: 0,
        description: newDescription.trim(),
        marketplace: 'Batch Import',
        sellerName: 'queued_seller',
        sampleImagePath: newSamplePath,
      },
    ]);
    setNewTitle('');
    setNewBrand('');
    setNewDescription('');
  };

  const handleRemoveQueueItem = (localId: string) => {
    setQueue((prev) => prev.filter((item) => item.localId !== localId));
  };

  const handleRunBatch = async () => {
    if (queue.length === 0) {
      setErrorMsg('Add at least one product listing to the batch queue.');
      return;
    }
    setErrorMsg(null);
    setIsRunning(true);
    setProgress({ current: 0, total: queue.length });
    const collected: AnalysisResult[] = [];

    try {
      for (let i = 0; i < queue.length; i++) {
        const item = queue[i];
        setProgress({ current: i + 1, total: queue.length });
        const res = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: item.title,
            brand: item.brand,
            category: item.category,
            listedPrice: item.listedPrice,
            referenceMsrp: item.referenceMsrp > 0 ? item.referenceMsrp : undefined,
            description: item.description,
            marketplace: item.marketplace,
            sellerName: item.sellerName,
            sampleImagePath: item.sampleImagePath,
            weights,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || `Failed analyzing "${item.title}"`);
        }
        collected.push(data as AnalysisResult);
        setResults([...collected]);
      }
      onBatchComplete(collected);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Batch audit stopped due to an error.');
    } finally {
      setIsRunning(false);
    }
  };

  const handleExportCsv = () => {
    if (results.length === 0) return;
    const headers = [
      'ID',
      'Title',
      'Brand',
      'Category',
      'ListedPrice',
      'BenchmarkMSRP',
      'DiscountPct',
      'CosineSimilarity',
      'SemanticAlignmentPct',
      'PriceRiskScore',
      'KeywordRiskScore',
      'CompositeRiskScore',
      'RiskLevel',
      'Verdict',
    ];
    const escapeCsv = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
    const rows = results.map((r) =>
      [
        r.id,
        r.input.title,
        r.input.brand,
        r.input.category,
        r.priceAnalysis.listedPrice,
        r.priceAnalysis.benchmarkMsrp,
        r.priceAnalysis.discountPercent,
        r.crossModal.cosineSimilarity ?? 'N/A',
        r.crossModal.semanticAlignmentScore,
        r.priceAnalysis.priceRiskScore,
        r.keywordAnalysis.keywordRiskScore,
        r.compositeRiskScore,
        r.riskLevel,
        r.verdictLabel,
      ]
        .map(escapeCsv)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `safeshop-batch-audit-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Batch Queue Header & Controls */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Batch Marketplace Audit</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Queue multiple listings to run sequential cross-modal, price, and keyword risk verification.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setQueue(buildDefaultQueue());
                setErrorMsg(null);
              }}
              disabled={isRunning}
              className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Reset Default Queue
            </button>
            <button
              type="button"
              onClick={() => void handleRunBatch()}
              disabled={isRunning || queue.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-md hover:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isRunning ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>
                    Auditing {progress.current} of {progress.total}...
                  </span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>Run Batch Audit ({queue.length})</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Queued Listings Table */}
        <div className="border border-slate-200 rounded-md overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
                <th className="py-2.5 px-3">Listing Title</th>
                <th className="py-2.5 px-3">Brand</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3 text-right">Listed Price</th>
                <th className="py-2.5 px-3 w-16 text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {queue.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-slate-500">
                    Queue is empty. Add a custom item below or click Reset Default Queue.
                  </td>
                </tr>
              ) : (
                queue.map((item) => (
                  <tr key={item.localId} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-3 font-medium text-slate-900 max-w-md truncate">{item.title}</td>
                    <td className="py-2.5 px-3 text-slate-600">{item.brand}</td>
                    <td className="py-2.5 px-3 text-slate-600 capitalize">{item.category}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-900">
                      ${item.listedPrice.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleRemoveQueueItem(item.localId)}
                        disabled={isRunning}
                        aria-label={`Remove ${item.title}`}
                        className="p-1 text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Append Custom Row */}
        <div className="pt-2 border-t border-slate-100">
          <div className="text-xs font-medium text-slate-700 mb-2.5">Append Listing to Queue</div>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Product title"
              className="md:col-span-4 px-3 py-2 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-blue-600"
            />
            <input
              type="text"
              value={newBrand}
              onChange={(e) => setNewBrand(e.target.value)}
              placeholder="Brand"
              className="md:col-span-2 px-3 py-2 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-blue-600"
            />
            <select
              value={newSamplePath}
              onChange={(e) => {
                const chosen = SAMPLE_LISTINGS.find((s) => s.sampleImagePath === e.target.value);
                setNewSamplePath(e.target.value);
                if (chosen) setNewCategory(chosen.category);
              }}
              className="md:col-span-2 px-3 py-2 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-blue-600"
            >
              {SAMPLE_LISTINGS.map((s) => (
                <option key={s.id} value={s.sampleImagePath}>
                  Photo: {s.label}
                </option>
              ))}
            </select>
            <input
              type="number"
              min="1"
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              placeholder="Price ($)"
              className="md:col-span-1 px-3 py-2 text-xs font-mono tabular-nums border border-slate-200 rounded-md focus:outline-none focus:border-blue-600"
            />
            <input
              type="text"
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder="Listing description..."
              className="md:col-span-2 px-3 py-2 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-blue-600"
            />
            <button
              type="button"
              onClick={handleAddRow}
              disabled={isRunning}
              className="md:col-span-1 inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-700"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {/* Audit Results Ledger */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Batch Audit Results</h3>
            <p className="text-xs text-slate-500">
              Click any row to inspect full cross-modal and rule-based evidence.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={results.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Audit CSV</span>
          </button>
        </div>

        <div className="border border-slate-200 rounded-md overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
                <th className="py-2.5 px-3">Product Listing</th>
                <th className="py-2.5 px-3 text-right">Listed / MSRP</th>
                <th className="py-2.5 px-3 text-right">Cosine Sim</th>
                <th className="py-2.5 px-3 text-right">Vision Align</th>
                <th className="py-2.5 px-3 text-right">Price Risk</th>
                <th className="py-2.5 px-3 text-right">Keyword Risk</th>
                <th className="py-2.5 px-3 text-right">Composite</th>
                <th className="py-2.5 px-3">Verdict</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {results.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-500">
                    No batch audit results yet. Click &ldquo;Run Batch Audit&rdquo; above to screen queued listings.
                  </td>
                </tr>
              ) : (
                results.map((r) => (
                  <tr
                    key={r.id}
                    onClick={() => setSelectedReport(r)}
                    className="hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-3 font-medium text-slate-900 max-w-xs truncate">
                      {r.input.title}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      ${r.priceAnalysis.listedPrice.toLocaleString()} / ${r.priceAnalysis.benchmarkMsrp.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                      {r.crossModal.cosineSimilarity !== null ? r.crossModal.cosineSimilarity.toFixed(3) : 'N/A'}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                      {r.crossModal.semanticAlignmentScore}%
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                      {r.priceAnalysis.priceRiskScore}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                      {r.keywordAnalysis.keywordRiskScore}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-slate-900">
                      {r.compositeRiskScore}/100
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      {r.riskLevel === 'high' && (
                        <span className="inline-flex items-center gap-1 font-medium text-red-700">
                          <ShieldAlert className="w-3.5 h-3.5" />
                          <span>High Risk</span>
                        </span>
                      )}
                      {r.riskLevel === 'moderate' && (
                        <span className="inline-flex items-center gap-1 font-medium text-amber-700">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>Moderate Risk</span>
                        </span>
                      )}
                      {r.riskLevel === 'low' && (
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Low Risk</span>
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Report Detail Modal */}
      {selectedReport && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          onClick={() => setSelectedReport(null)}
        >
          <div
            className="bg-slate-50 border border-slate-200 rounded-lg max-w-5xl w-full max-h-[90vh] overflow-y-auto p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200">
              <h3 className="text-base font-semibold text-slate-900">Batch Item Inspection Report</h3>
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                aria-label="Close report modal"
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md hover:bg-slate-200/60 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <AnalysisReportView result={selectedReport} />
          </div>
        </div>
      )}
    </div>
  );
}
