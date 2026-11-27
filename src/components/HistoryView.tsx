import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Download,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import type { AnalysisResult, RiskLevel } from '../shared/types.ts';
import { AnalysisReportView } from './AnalysisReportView.tsx';

interface HistoryViewProps {
  items: AnalysisResult[];
  isLoading: boolean;
  onDelete: (id: string) => Promise<void>;
  onNavigateToInspector: () => void;
}

export function HistoryView({
  items,
  isLoading,
  onDelete,
  onNavigateToInspector,
}: HistoryViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState<'all' | RiskLevel>('all');
  const [selectedItem, setSelectedItem] = useState<AnalysisResult | null>(null);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (riskFilter !== 'all' && item.riskLevel !== riskFilter) return false;
      if (!q) return true;
      return (
        item.input.title.toLowerCase().includes(q) ||
        item.input.brand.toLowerCase().includes(q) ||
        item.input.sellerName.toLowerCase().includes(q) ||
        item.input.category.toLowerCase().includes(q)
      );
    });
  }, [items, searchQuery, riskFilter]);

  const handleExportCsv = () => {
    if (filteredItems.length === 0) return;
    const headers = [
      'Timestamp',
      'Title',
      'Brand',
      'Category',
      'ListedPrice',
      'BenchmarkMSRP',
      'CosineSimilarity',
      'CompositeRiskScore',
      'RiskLevel',
      'Verdict',
    ];
    const escapeCsv = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
    const rows = filteredItems.map((r) =>
      [
        r.timestamp,
        r.input.title,
        r.input.brand,
        r.input.category,
        r.priceAnalysis.listedPrice,
        r.priceAnalysis.benchmarkMsrp,
        r.crossModal.cosineSimilarity ?? 'N/A',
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
    link.download = `safeshop-history-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Inspection History</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Persistent log of completed authenticity evaluations. Select any entry to inspect the full report.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, brand, seller..."
                className="pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-blue-600 w-52"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
              {(['all', 'low', 'moderate', 'high'] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setRiskFilter(level)}
                  className={`px-2.5 py-1 text-xs font-medium rounded capitalize transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    riskFilter === level
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {level === 'all' ? 'All' : `${level} Risk`}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredItems.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-2 animate-pulse">
            <div className="h-10 bg-slate-100 rounded" />
            <div className="h-10 bg-slate-100 rounded" />
            <div className="h-10 bg-slate-100 rounded" />
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="py-12 text-center space-y-3">
            <p className="text-sm font-medium text-slate-900">
              {items.length === 0 ? 'No inspections recorded yet' : 'No matching inspection records'}
            </p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              {items.length === 0
                ? 'Run an authenticity analysis in the Product Inspector or Batch Audit to log your first record.'
                : 'Try clearing your search filter or switching the risk level tab.'}
            </p>
            {items.length === 0 && (
              <button
                type="button"
                onClick={onNavigateToInspector}
                className="inline-flex items-center px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-md hover:bg-blue-800 transition-colors cursor-pointer"
              >
                Open Product Inspector
              </button>
            )}
          </div>
        ) : (
          <div className="border border-slate-200 rounded-md overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
                  <th className="py-2.5 px-3">Product Listing</th>
                  <th className="py-2.5 px-3">Brand / Category</th>
                  <th className="py-2.5 px-3 text-right">Price / MSRP</th>
                  <th className="py-2.5 px-3 text-right">Cosine Sim</th>
                  <th className="py-2.5 px-3 text-right">Risk Score</th>
                  <th className="py-2.5 px-3">Verdict</th>
                  <th className="py-2.5 px-3 text-right">Timestamp</th>
                  <th className="py-2.5 px-3 text-right w-14">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => setSelectedItem(item)}
                    className="hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-3 font-medium text-slate-900 max-w-xs truncate">
                      {item.input.title}
                    </td>
                    <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                      {item.input.brand} · <span className="capitalize">{item.input.category}</span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      ${item.priceAnalysis.listedPrice.toLocaleString()} / $
                      {item.priceAnalysis.benchmarkMsrp.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                      {item.crossModal.cosineSimilarity !== null
                        ? item.crossModal.cosineSimilarity.toFixed(3)
                        : 'N/A'}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-slate-900">
                      {item.compositeRiskScore}/100
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      {item.riskLevel === 'high' && (
                        <span className="inline-flex items-center gap-1 font-medium text-red-700">
                          <ShieldAlert className="w-3.5 h-3.5" />
                          <span>High Risk</span>
                        </span>
                      )}
                      {item.riskLevel === 'moderate' && (
                        <span className="inline-flex items-center gap-1 font-medium text-amber-700">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>Moderate Risk</span>
                        </span>
                      )}
                      {item.riskLevel === 'low' && (
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Low Risk</span>
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-500 whitespace-nowrap">
                      {new Date(item.timestamp).toLocaleDateString()}
                    </td>
                    <td
                      className="py-3 px-3 text-right"
                      onClick={(e) => {
                        e.stopPropagation();
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => void onDelete(item.id)}
                        aria-label={`Delete ${item.input.title}`}
                        className="p-1 text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Report Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="bg-slate-50 border border-slate-200 rounded-lg max-w-5xl w-full max-h-[90vh] overflow-y-auto p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200">
              <h3 className="text-base font-semibold text-slate-900">Historical Inspection Report</h3>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label="Close modal"
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md hover:bg-slate-200/60 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <AnalysisReportView result={selectedItem} compact={!selectedItem.input.imagePreviewUrl} />
          </div>
        </div>
      )}
    </div>
  );
}
