import { useEffect, useMemo, useState } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import type { BenchmarkEntry, FusionWeights, KeywordRule } from '../shared/types.ts';

interface DetectionRulesViewProps {
  weights: FusionWeights;
  onUpdateWeights: (weights: FusionWeights) => void;
}

interface RulesPayload {
  defaultWeights: FusionWeights;
  categoryBenchmarks: BenchmarkEntry[];
  brandCatalog: BenchmarkEntry[];
  keywordRules: KeywordRule[];
}

export function DetectionRulesView({ weights, onUpdateWeights }: DetectionRulesViewProps) {
  const [rulesData, setRulesData] = useState<RulesPayload | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'all' | 'critical' | 'warning' | 'positive'>('all');
  const [testSnippet, setTestSnippet] = useState(
    'AAA+ mirror quality 1:1 chronograph, factory direct no box. DM to order on WhatsApp.'
  );

  useEffect(() => {
    fetch('/api/rules')
      .then((res) => res.json())
      .then((data: RulesPayload) => setRulesData(data))
      .catch(() => {
        // Handled quietly; UI shows loading fallback
      });
  }, []);

  const normalizedDisplay = useMemo(() => {
    const sum = weights.crossModal + weights.price + weights.keyword + (weights.seller || 0);
    if (sum <= 0) return { crossModal: 40, price: 25, keyword: 20, seller: 15 };
    return {
      crossModal: Math.round((weights.crossModal / sum) * 100),
      price: Math.round((weights.price / sum) * 100),
      keyword: Math.round((weights.keyword / sum) * 100),
      seller: Math.round(((weights.seller || 0) / sum) * 100),
    };
  }, [weights]);

  const filteredRules = useMemo(() => {
    if (!rulesData) return [];
    const q = searchQuery.trim().toLowerCase();
    return rulesData.keywordRules.filter((rule) => {
      if (severityFilter !== 'all' && rule.severity !== severityFilter) return false;
      if (!q) return true;
      return (
        rule.phrase.toLowerCase().includes(q) ||
        rule.category.toLowerCase().includes(q) ||
        rule.description.toLowerCase().includes(q)
      );
    });
  }, [rulesData, searchQuery, severityFilter]);

  const liveMatches = useMemo(() => {
    if (!rulesData || !testSnippet.trim()) return { matches: [] as KeywordRule[], score: 0 };
    const matched: KeywordRule[] = [];
    let raw = 0;
    for (const rule of rulesData.keywordRules) {
      const escaped = rule.phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
      if (regex.test(testSnippet)) {
        matched.push(rule);
        raw += rule.weight;
      }
    }
    return { matches: matched, score: Math.max(0, Math.min(100, Math.round(raw))) };
  }, [rulesData, testSnippet]);

  return (
    <div className="space-y-6">
      {/* Fusion Weights Configurator */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">4-Pillar Risk Fusion Weights</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Adjust how strongly cross-modal alignment, price anomalies, listing NLP, and seller reputation contribute to composite authenticity risk.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onUpdateWeights({ crossModal: 0.40, price: 0.25, keyword: 0.20, seller: 0.15 })}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults (40 / 25 / 20 / 15)</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="weight-cm" className="font-medium text-slate-800">
                Cross-Modal AI
              </label>
              <span className="font-mono tabular-nums font-semibold text-blue-700">
                {normalizedDisplay.crossModal}%
              </span>
            </div>
            <input
              id="weight-cm"
              type="range"
              min="10"
              max="80"
              value={Math.round(weights.crossModal * 100)}
              onChange={(e) =>
                onUpdateWeights({ ...weights, crossModal: Number(e.target.value) / 100 })
              }
              className="w-full accent-blue-700 cursor-pointer"
            />
            <p className="text-xs text-slate-500">
              OpenAI CLIP multimodal image-text cosine similarity & visual silhouette check.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="weight-price" className="font-medium text-slate-800">
                Price Anomaly
              </label>
              <span className="font-mono tabular-nums font-semibold text-blue-700">
                {normalizedDisplay.price}%
              </span>
            </div>
            <input
              id="weight-price"
              type="range"
              min="10"
              max="80"
              value={Math.round(weights.price * 100)}
              onChange={(e) =>
                onUpdateWeights({ ...weights, price: Number(e.target.value) / 100 })
              }
              className="w-full accent-blue-700 cursor-pointer"
            />
            <p className="text-xs text-slate-500">
              Price markdown delta relative to brand/category MSRP benchmarks.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="weight-kw" className="font-medium text-slate-800">
                Listing NLP
              </label>
              <span className="font-mono tabular-nums font-semibold text-blue-700">
                {normalizedDisplay.keyword}%
              </span>
            </div>
            <input
              id="weight-kw"
              type="range"
              min="10"
              max="80"
              value={Math.round(weights.keyword * 100)}
              onChange={(e) =>
                onUpdateWeights({ ...weights, keyword: Number(e.target.value) / 100 })
              }
              className="w-full accent-blue-700 cursor-pointer"
            />
            <p className="text-xs text-slate-500">
              Scans for "first copy", "1:1 replica", "customs surplus", and positive warranty claims.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="weight-seller" className="font-medium text-slate-800">
                Seller & Market
              </label>
              <span className="font-mono tabular-nums font-semibold text-blue-700">
                {normalizedDisplay.seller}%
              </span>
            </div>
            <input
              id="weight-seller"
              type="range"
              min="5"
              max="50"
              value={Math.round((weights.seller || 0.15) * 100)}
              onChange={(e) =>
                onUpdateWeights({ ...weights, seller: Number(e.target.value) / 100 })
              }
              className="w-full accent-blue-700 cursor-pointer"
            />
            <p className="text-xs text-slate-500">
              Evaluates seller rating, return policies, and marketplace escrow protection.
            </p>
          </div>
        </div>
      </div>

      {/* Live Keyword Rule Sandbox */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Live Keyword Rule Tester</h3>
            <p className="text-xs text-slate-500">
              Test listing copy directly against the deterministic counterfeit & provenance dictionary.
            </p>
          </div>
          <div className="text-xs font-mono tabular-nums text-slate-700">
            Simulated Keyword Risk: <span className="font-semibold text-slate-900">{liveMatches.score}/100</span>
          </div>
        </div>

        <textarea
          rows={2}
          value={testSnippet}
          onChange={(e) => setTestSnippet(e.target.value)}
          className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:border-blue-600"
          placeholder="Type sample product title or description to test rule matching..."
        />

        <div className="text-xs text-slate-600">
          {liveMatches.matches.length === 0 ? (
            <span>No keyword rules triggered by the text above.</span>
          ) : (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              {liveMatches.matches.map((m) => (
                <span key={m.phrase} className="font-mono">
                  <span
                    className={
                      m.severity === 'critical'
                        ? 'text-red-700 font-semibold'
                        : m.severity === 'warning'
                          ? 'text-amber-700 font-semibold'
                          : 'text-emerald-700 font-semibold'
                    }
                  >
                    &ldquo;{m.phrase}&rdquo;
                  </span>{' '}
                  ({m.weight > 0 ? `+${m.weight}` : m.weight})
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Keyword Dictionary & Brand MSRP Catalog */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="text-base font-semibold text-slate-900">Keyword Risk Dictionary</h3>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter rules..."
                  className="pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-blue-600 w-40"
                />
              </div>
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
                {(['all', 'critical', 'warning', 'positive'] as const).map((sev) => (
                  <button
                    key={sev}
                    type="button"
                    onClick={() => setSeverityFilter(sev)}
                    className={`px-2 py-1 text-xs font-medium rounded capitalize transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      severityFilter === sev
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {sev}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="border border-slate-200 rounded-md overflow-x-auto max-h-[420px] overflow-y-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
                <tr>
                  <th className="py-2.5 px-3">Phrase</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Severity</th>
                  <th className="py-2.5 px-3 text-right">Weight</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRules.map((rule) => (
                  <tr key={rule.phrase} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-3 font-mono font-medium text-slate-900">{rule.phrase}</td>
                    <td className="py-2.5 px-3 text-slate-600">{rule.category}</td>
                    <td className="py-2.5 px-3 capitalize font-medium">
                      <span
                        className={
                          rule.severity === 'critical'
                            ? 'text-red-700'
                            : rule.severity === 'warning'
                              ? 'text-amber-700'
                              : 'text-emerald-700'
                        }
                      >
                        {rule.severity}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums font-medium text-slate-900">
                      {rule.weight > 0 ? `+${rule.weight}` : rule.weight}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <h3 className="text-base font-semibold text-slate-900">Reference MSRP Catalog</h3>
          <div className="border border-slate-200 rounded-md overflow-x-auto max-h-[420px] overflow-y-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
                <tr>
                  <th className="py-2.5 px-3">Brand / Benchmark</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3 text-right">MSRP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(rulesData?.brandCatalog ?? []).map((entry) => (
                  <tr key={entry.key} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-3 font-medium text-slate-900">{entry.label}</td>
                    <td className="py-2.5 px-3 text-slate-600 capitalize">{entry.category}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-900">
                      ${entry.typicalMsrp.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
