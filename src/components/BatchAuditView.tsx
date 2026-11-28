import { useState, useRef } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Download,
  Image as ImageIcon,
  Loader2,
  Play,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { AnalysisResult, FusionWeights, ProductCategory } from '../shared/types.ts';
import { SAMPLE_LISTINGS } from '../data/samples.ts';
import { CATEGORY_OPTIONS } from './ProductInspector.tsx';
import { AnalysisReportView } from './AnalysisReportView.tsx';

interface BatchItemInput {
  localId: string;
  title: string;
  brand: string;
  category: ProductCategory;
  listedPrice: number;
  referenceMsrp: number;
  currency: string;
  description: string;
  marketplace: string;
  sellerName: string;
  sampleImagePath?: string;
  imageBase64?: string;
  imageMimeType?: string;
  previewUrl?: string;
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
    currency: s.currency || 'INR',
    description: s.description,
    marketplace: s.marketplace,
    sellerName: s.sellerName,
    sampleImagePath: s.sampleImagePath,
    previewUrl: s.sampleImagePath,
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
  const [photoSourceType, setPhotoSourceType] = useState<'sample' | 'upload'>('sample');
  const [newTitle, setNewTitle] = useState('');
  const [newBrand, setNewBrand] = useState('');
  const [newCategory, setNewCategory] = useState<ProductCategory>('electronics');
  const [newPrice, setNewPrice] = useState('64990');
  const [newCurrency, setNewCurrency] = useState('INR');
  const [newDescription, setNewDescription] = useState('');
  const [newSamplePath, setNewSamplePath] = useState(SAMPLE_LISTINGS[1].sampleImagePath);
  const [newImageBase64, setNewImageBase64] = useState<string | null>(null);
  const [newImageMimeType, setNewImageMimeType] = useState('image/jpeg');
  const [newPreviewUrl, setNewPreviewUrl] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setErrorMsg('Please upload a valid image file (JPG, PNG, or WebP).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg('Uploaded image must be under 10 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const b64 = reader.result as string;
      setNewImageBase64(b64);
      setNewImageMimeType(file.type || 'image/jpeg');
      setNewPreviewUrl(b64);
      setErrorMsg(null);
    };
    reader.readAsDataURL(file);
  };

  const handleAddRow = () => {
    if (!newTitle.trim()) {
      setErrorMsg('Enter a product title to append to the queue.');
      return;
    }
    const priceNum = Number(newPrice);
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      setErrorMsg('Enter a valid positive listed price.');
      return;
    }
    if (photoSourceType === 'upload' && !newImageBase64) {
      setErrorMsg('Please select a photo file to upload or switch to sample photos.');
      return;
    }

    setErrorMsg(null);

    const isUpload = photoSourceType === 'upload' && Boolean(newImageBase64);
    const assignedPreview = isUpload ? newPreviewUrl || undefined : newSamplePath;

    setQueue((prev) => [
      ...prev,
      {
        localId: `custom-${Date.now()}`,
        title: newTitle.trim(),
        brand: newBrand.trim() || 'Unspecified',
        category: newCategory,
        listedPrice: priceNum,
        referenceMsrp: 0,
        currency: newCurrency,
        description: newDescription.trim() || `${newTitle.trim()} from ${newBrand.trim() || 'Unspecified'}`,
        marketplace: 'Batch Queue',
        sellerName: 'queued_seller',
        sampleImagePath: isUpload ? undefined : newSamplePath,
        imageBase64: isUpload ? newImageBase64 || undefined : undefined,
        imageMimeType: isUpload ? newImageMimeType : undefined,
        previewUrl: assignedPreview,
      },
    ]);

    setNewTitle('');
    setNewBrand('');
    setNewDescription('');
    setNewImageBase64(null);
    setNewPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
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
            currency: item.currency || 'INR',
            referenceMsrp: item.referenceMsrp > 0 ? item.referenceMsrp : undefined,
            description: item.description,
            marketplace: item.marketplace,
            sellerName: item.sellerName,
            sampleImagePath: item.sampleImagePath,
            imageBase64: item.imageBase64,
            imageMimeType: item.imageMimeType,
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
              Queue multiple listings to run sequential cross-modal CLIP vision, price anomaly, and seller risk verification.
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
                <th className="py-2.5 px-3 w-12">Photo</th>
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
                  <td colSpan={6} className="py-6 text-center text-slate-500">
                    Queue is empty. Add a custom item below or click Reset Default Queue.
                  </td>
                </tr>
              ) : (
                queue.map((item) => (
                  <tr key={item.localId} className="hover:bg-slate-50/70">
                    <td className="py-2 px-3">
                      {item.previewUrl ? (
                        <img
                          src={item.previewUrl}
                          alt={item.title}
                          className="w-8 h-8 rounded object-cover border border-slate-200"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded bg-slate-100 flex items-center justify-center text-slate-400">
                          <ImageIcon className="w-4 h-4" />
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-slate-900 max-w-md truncate">{item.title}</td>
                    <td className="py-2.5 px-3 text-slate-600">{item.brand}</td>
                    <td className="py-2.5 px-3 text-slate-600 capitalize">
                      {item.category.replace('_', ' ')}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-900">
                      {item.currency === 'INR' ? '₹' : '$'}
                      {item.listedPrice.toLocaleString()}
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

        {/* Append Custom Row - Enhanced with Photo Upload & Full Category List */}
        <div className="pt-4 border-t border-slate-100 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-800">Append Custom Product to Audit Queue</span>
            <div className="inline-flex rounded-md shadow-xs bg-slate-100 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setPhotoSourceType('sample')}
                className={`px-2.5 py-1 rounded-sm font-medium transition-colors cursor-pointer ${
                  photoSourceType === 'sample' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sample Photos
              </button>
              <button
                type="button"
                onClick={() => setPhotoSourceType('upload')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-sm font-medium transition-colors cursor-pointer ${
                  photoSourceType === 'upload' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Upload className="w-3 h-3" />
                <span>Upload Custom Photo</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            {/* Title */}
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Product title (e.g. Acer Aspire Go 15 Laptop)"
              className="md:col-span-4 px-3 py-2 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-blue-600"
            />

            {/* Brand */}
            <input
              type="text"
              value={newBrand}
              onChange={(e) => setNewBrand(e.target.value)}
              placeholder="Brand (e.g. Acer)"
              className="md:col-span-2 px-3 py-2 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-blue-600"
            />

            {/* Category Dropdown (All 20+ Categories) */}
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as ProductCategory)}
              className="md:col-span-3 px-3 py-2 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-blue-600 font-medium text-slate-800 bg-white"
            >
              {CATEGORY_OPTIONS.filter((c) => c.value !== 'auto_detect').map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>

            {/* Price & Currency */}
            <div className="md:col-span-2 flex gap-1">
              <select
                value={newCurrency}
                onChange={(e) => setNewCurrency(e.target.value)}
                className="w-16 px-1.5 py-2 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-blue-600 bg-white"
              >
                <option value="INR">₹ INR</option>
                <option value="USD">$ USD</option>
              </select>
              <input
                type="number"
                min="1"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                placeholder="Price"
                className="w-full px-2.5 py-2 text-xs font-mono tabular-nums border border-slate-200 rounded-md focus:outline-none focus:border-blue-600"
              />
            </div>

            {/* Add Button */}
            <button
              type="button"
              onClick={handleAddRow}
              disabled={isRunning}
              className="md:col-span-1 inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>

          {/* Row 2: Photo selector / Upload + Description */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            {photoSourceType === 'sample' ? (
              <div className="md:col-span-5">
                <select
                  value={newSamplePath}
                  onChange={(e) => {
                    const chosen = SAMPLE_LISTINGS.find((s) => s.sampleImagePath === e.target.value);
                    setNewSamplePath(e.target.value);
                    if (chosen) setNewCategory(chosen.category);
                  }}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-blue-600 bg-white"
                >
                  {SAMPLE_LISTINGS.map((s) => (
                    <option key={s.id} value={s.sampleImagePath}>
                      Photo: {s.label} ({s.category.replace('_', ' ')})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="md:col-span-5 flex items-center gap-2">
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileUpload}
                  className="text-xs text-slate-500 file:mr-2 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                />
                {newPreviewUrl && (
                  <img
                    src={newPreviewUrl}
                    alt="Uploaded thumbnail"
                    className="w-8 h-8 rounded object-cover border border-blue-400 shrink-0"
                  />
                )}
              </div>
            )}

            <input
              type="text"
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder="Specifications or description (e.g. Intel Core i7, 16GB RAM, 512GB SSD)..."
              className="md:col-span-7 px-3 py-2 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-blue-600"
            />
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
                <th className="py-2.5 px-3">Listed / MSRP</th>
                <th className="py-2.5 px-3">Cosine Sim</th>
                <th className="py-2.5 px-3">Vision Alignment</th>
                <th className="py-2.5 px-3">Price Risk</th>
                <th className="py-2.5 px-3">Keyword Risk</th>
                <th className="py-2.5 px-3">Composite</th>
                <th className="py-2.5 px-3">Verdict</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {results.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No audit records generated yet. Click "Run Batch Audit" above to process the queue.
                  </td>
                </tr>
              ) : (
                results.map((r) => {
                  const currSym = r.input.currency === 'INR' ? '₹' : '$';
                  return (
                    <tr
                      key={r.id}
                      onClick={() => setSelectedReport(r)}
                      className="hover:bg-blue-50/50 cursor-pointer transition-colors"
                    >
                      <td className="py-2.5 px-3">
                        <div className="font-medium text-slate-900 max-w-xs truncate">{r.input.title}</div>
                        <div className="text-[11px] text-slate-500 capitalize">
                          {r.input.brand} • {r.input.category.replace('_', ' ')}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 font-mono tabular-nums">
                        <span className="text-slate-900 font-medium">
                          {currSym}
                          {r.priceAnalysis.listedPrice.toLocaleString()}
                        </span>
                        <span className="text-slate-400 text-[11px] block">
                          MSRP: {currSym}
                          {r.priceAnalysis.benchmarkMsrp.toLocaleString()}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-slate-700">
                        {r.crossModal.cosineSimilarity !== null ? r.crossModal.cosineSimilarity.toFixed(3) : 'N/A'}
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-medium ${
                            r.crossModal.semanticAlignmentScore >= 75
                              ? 'bg-emerald-50 text-emerald-700'
                              : r.crossModal.semanticAlignmentScore >= 45
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-red-50 text-red-700'
                          }`}
                        >
                          {r.crossModal.semanticAlignmentScore}%
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono tabular-nums text-slate-700">
                        {r.priceAnalysis.priceRiskScore}/100
                      </td>
                      <td className="py-2.5 px-3 font-mono tabular-nums text-slate-700">
                        {r.keywordAnalysis.keywordRiskScore}/100
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="font-semibold text-slate-900 font-mono">
                          {r.compositeRiskScore}/100
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium whitespace-nowrap ${
                            r.riskLevel === 'low'
                              ? 'bg-emerald-50 text-emerald-700'
                              : r.riskLevel === 'moderate'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-red-50 text-red-700'
                          }`}
                        >
                          {r.riskLevel === 'low' ? (
                            <ShieldCheck className="w-3 h-3" />
                          ) : r.riskLevel === 'moderate' ? (
                            <AlertTriangle className="w-3 h-3" />
                          ) : (
                            <ShieldAlert className="w-3 h-3" />
                          )}
                          <span>{r.verdictLabel.split('—')[0].trim()}</span>
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Forensic Report Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="relative bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-base font-semibold text-slate-900">
                Detailed Forensic Inspection Report
              </h3>
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-md cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <AnalysisReportView result={selectedReport} />
          </div>
        </div>
      )}
    </div>
  );
}
