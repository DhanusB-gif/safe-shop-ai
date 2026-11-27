import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  ShieldAlert,
  ShieldCheck,
  Tag,
  TrendingDown,
} from 'lucide-react';
import type { AnalysisResult, RiskLevel } from '../shared/types.ts';
import { ProductImage } from './ProductImage.tsx';

interface AnalysisReportViewProps {
  result: AnalysisResult;
  compact?: boolean;
}

function getRiskMeta(level: RiskLevel) {
  switch (level) {
    case 'high':
      return {
        textColor: 'text-red-700',
        surfaceBg: 'bg-red-50/70',
        borderColor: 'border-red-200',
        barColor: 'bg-red-600',
        Icon: ShieldAlert,
        shortLabel: 'High Risk',
      };
    case 'moderate':
      return {
        textColor: 'text-amber-700',
        surfaceBg: 'bg-amber-50/70',
        borderColor: 'border-amber-200',
        barColor: 'bg-amber-600',
        Icon: AlertTriangle,
        shortLabel: 'Moderate Risk',
      };
    default:
      return {
        textColor: 'text-emerald-700',
        surfaceBg: 'bg-emerald-50/70',
        borderColor: 'border-emerald-200',
        barColor: 'bg-emerald-600',
        Icon: ShieldCheck,
        shortLabel: 'Low Risk',
      };
  }
}

export function AnalysisReportView({ result, compact = false }: AnalysisReportViewProps) {
  const [copied, setCopied] = useState(false);
  const riskMeta = getRiskMeta(result.riskLevel);
  const VerdictIcon = riskMeta.Icon;

  const handleExportJson = () => {
    const exportPayload = {
      ...result,
      input: {
        ...result.input,
        imagePreviewUrl: result.input.imagePreviewUrl.startsWith('data:')
          ? '[uploaded-image-omitted]'
          : result.input.imagePreviewUrl,
      },
    };
    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `safeshop-report-${result.id.slice(0, 8)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleCopySummary = async () => {
    const lines = [
      `SafeShop AI Authenticity Report`,
      `Product: ${result.input.title}`,
      `Brand: ${result.input.brand} · Category: ${result.input.category}`,
      `Verdict: ${result.verdictLabel} (Risk Score: ${result.compositeRiskScore}/100)`,
      `Cross-Modal Alignment: ${result.crossModal.semanticAlignmentScore}% (Cosine Sim: ${result.crossModal.cosineSimilarity !== null ? result.crossModal.cosineSimilarity.toFixed(3) : 'N/A'})`,
      `Price Check: $${result.priceAnalysis.listedPrice.toLocaleString()} vs $${result.priceAnalysis.benchmarkMsrp.toLocaleString()} MSRP (${result.priceAnalysis.discountPercent.toFixed(1)}% delta)`,
      `Keyword Flags: ${result.keywordAnalysis.riskMatches.map((m) => m.phrase).join(', ') || 'None'}`,
      `Summary: ${result.crossModal.summary}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored quietly
    }
  };

  return (
    <div className="space-y-6">
      {/* Verdict Header Card */}
      <div className={`rounded-lg border ${riskMeta.borderColor} ${riskMeta.surfaceBg} p-6`}>
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className={`flex items-center gap-2 text-sm font-semibold ${riskMeta.textColor}`}>
              <VerdictIcon className="w-4 h-4 shrink-0" />
              <span>{result.verdictLabel}</span>
            </div>
            <h2 className="text-xl font-semibold text-slate-900 leading-snug">{result.input.title}</h2>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
              <span>{result.input.brand}</span>
              <span aria-hidden="true">·</span>
              <span className="capitalize">{result.input.category}</span>
              <span aria-hidden="true">·</span>
              <span>{result.input.marketplace}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {new Date(result.timestamp).toLocaleString()}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-6 shrink-0 pt-1">
            <div className="text-right">
              <div className="text-xs font-medium text-slate-500">Composite Risk</div>
              <div className={`text-3xl font-semibold font-mono tabular-nums ${riskMeta.textColor}`}>
                {result.compositeRiskScore}
                <span className="text-sm font-normal text-slate-500">/100</span>
              </div>
            </div>
            <div className="h-10 w-px bg-slate-200" aria-hidden="true" />
            <div className="text-right">
              <div className="text-xs font-medium text-slate-500">Authenticity</div>
              <div className="text-3xl font-semibold font-mono tabular-nums text-slate-900">
                {result.authenticityConfidence}%
              </div>
            </div>
          </div>
        </div>

        {/* Score Bar + Export Actions */}
        <div className="mt-5 pt-4 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1 max-w-md">
            <div className="h-2 w-full rounded-full bg-white/80 border border-slate-200 overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${riskMeta.barColor}`}
                style={{ width: `${result.compositeRiskScore}%` }}
              />
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Summary'}</span>
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4-Pillar Score Decomposition */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Pillar 1: Cross-Modal Alignment */}
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
            <span className="font-semibold text-slate-700">01. Cross-Modal AI</span>
            <span className="font-mono tabular-nums text-[11px]">
              Weight {Math.round(result.weightsUsed.crossModal * 100)}%
            </span>
          </div>
          <div className="flex items-baseline justify-between mb-2">
            <span className="text-xl font-bold font-mono tabular-nums text-slate-900">
              {result.crossModal.semanticAlignmentScore}%
            </span>
            <span className="text-[11px] font-mono tabular-nums text-slate-500">
              Cosine {result.crossModal.cosineSimilarity !== null ? result.crossModal.cosineSimilarity.toFixed(3) : 'N/A'}
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden mb-2">
            <div
              className={`h-full ${
                result.crossModal.mismatchRiskScore >= 60
                  ? 'bg-red-600'
                  : result.crossModal.mismatchRiskScore >= 30
                    ? 'bg-amber-600'
                    : 'bg-emerald-600'
              }`}
              style={{ width: `${result.crossModal.semanticAlignmentScore}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-600 truncate">
            Mismatch Risk: <span className="font-mono font-medium">{result.crossModal.mismatchRiskScore}/100</span>
          </p>
        </div>

        {/* Pillar 2: Price Anomaly Check */}
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
            <span className="font-semibold text-slate-700">02. Price Anomaly</span>
            <span className="font-mono tabular-nums text-[11px]">
              Weight {Math.round(result.weightsUsed.price * 100)}%
            </span>
          </div>
          <div className="flex items-baseline justify-between mb-2">
            <span className="text-xl font-bold font-mono tabular-nums text-slate-900">
              {result.input.currency === 'INR' ? '₹' : '$'}{result.priceAnalysis.listedPrice.toLocaleString()}
            </span>
            <span
              className={`text-[11px] font-mono tabular-nums font-medium ${
                result.priceAnalysis.discountPercent >= 50
                  ? 'text-red-700'
                  : result.priceAnalysis.discountPercent >= 25
                    ? 'text-amber-700'
                    : 'text-slate-600'
              }`}
            >
              {result.priceAnalysis.discountPercent >= 0
                ? `-${result.priceAnalysis.discountPercent.toFixed(1)}%`
                : `+${Math.abs(result.priceAnalysis.discountPercent).toFixed(1)}%`}
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden mb-2">
            <div
              className={`h-full ${
                result.priceAnalysis.priceRiskScore >= 60
                  ? 'bg-red-600'
                  : result.priceAnalysis.priceRiskScore >= 30
                    ? 'bg-amber-600'
                    : 'bg-emerald-600'
              }`}
              style={{ width: `${Math.max(4, result.priceAnalysis.priceRiskScore)}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-600 truncate">
            MSRP: <span className="font-mono font-medium">{result.input.currency === 'INR' ? '₹' : '$'}{result.priceAnalysis.benchmarkMsrp.toLocaleString()}</span>
          </p>
        </div>

        {/* Pillar 3: Listing NLP & Keywords */}
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
            <span className="font-semibold text-slate-700">03. Listing NLP</span>
            <span className="font-mono tabular-nums text-[11px]">
              Weight {Math.round(result.weightsUsed.keyword * 100)}%
            </span>
          </div>
          <div className="flex items-baseline justify-between mb-2">
            <span className="text-xl font-bold font-mono tabular-nums text-slate-900">
              {result.keywordAnalysis.keywordRiskScore}
              <span className="text-xs font-normal text-slate-500">/100</span>
            </span>
            <span className="text-[11px] font-mono tabular-nums text-slate-600">
              {result.keywordAnalysis.riskMatches.length} flags
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden mb-2">
            <div
              className={`h-full ${
                result.keywordAnalysis.keywordRiskScore >= 50
                  ? 'bg-red-600'
                  : result.keywordAnalysis.keywordRiskScore >= 20
                    ? 'bg-amber-600'
                    : 'bg-emerald-600'
              }`}
              style={{ width: `${Math.max(4, result.keywordAnalysis.keywordRiskScore)}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-600 truncate">
            {result.keywordAnalysis.positiveSignals.length > 0
              ? `${result.keywordAnalysis.positiveSignals.length} positive signal verified`
              : 'Zero positive signals'}
          </p>
        </div>

        {/* Pillar 4: Seller & Marketplace Protection */}
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
            <span className="font-semibold text-slate-700">04. Seller & Market</span>
            <span className="font-mono tabular-nums text-[11px]">
              Weight {Math.round(result.weightsUsed.seller * 100)}%
            </span>
          </div>
          <div className="flex items-baseline justify-between mb-2">
            <span className="text-xl font-bold font-mono tabular-nums text-slate-900">
              {result.sellerAnalysis?.sellerRiskScore ?? 25}
              <span className="text-xs font-normal text-slate-500">/100</span>
            </span>
            <span className="text-[11px] font-mono tabular-nums text-slate-600 truncate max-w-[90px]">
              {result.input.marketplace.split(' ')[0]}
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden mb-2">
            <div
              className={`h-full ${
                (result.sellerAnalysis?.sellerRiskScore ?? 25) >= 60
                  ? 'bg-red-600'
                  : (result.sellerAnalysis?.sellerRiskScore ?? 25) >= 35
                    ? 'bg-amber-600'
                    : 'bg-emerald-600'
              }`}
              style={{ width: `${Math.max(4, result.sellerAnalysis?.sellerRiskScore ?? 25)}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-600 truncate">
            Seller: <span className="font-medium text-slate-800">{result.input.sellerName}</span>
          </p>
        </div>
      </div>

      {/* Cross-Modal Forensic Inspection */}
      <div className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-blue-700 shrink-0" />
            <h3 className="text-base font-semibold text-slate-900">Cross-Modal Image & Text Inspection</h3>
          </div>
          <div className="text-xs text-slate-500 font-mono">
            {result.crossModal.visionModelUsed} · {result.crossModal.embeddingModelUsed}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {!compact && (
            <div className="lg:col-span-4">
              <div className="aspect-square w-full rounded-md border border-slate-200 overflow-hidden bg-slate-50">
                <ProductImage
                  src={result.input.imagePreviewUrl}
                  alt={result.input.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="mt-3 space-y-1 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Observed Subject</span>
                  <span className="font-medium text-slate-900 text-right">{result.crossModal.detectedVisualProduct}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Visual Brand</span>
                  <span className="font-medium text-slate-900 text-right">{result.crossModal.detectedVisualBrand}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Image-Text Match</span>
                  <span
                    className={`font-medium ${
                      result.crossModal.imageTextConsistent ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {result.crossModal.imageTextConsistent ? 'Consistent' : 'Mismatch Detected'}
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className={compact ? 'lg:col-span-12' : 'lg:col-span-8'}>
            <p className="text-sm text-slate-700 leading-relaxed mb-4">{result.crossModal.summary}</p>

            <div className="border border-slate-200 rounded-md overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
                    <th className="py-2.5 px-3">Inspection Aspect</th>
                    <th className="py-2.5 px-3 w-28">Status</th>
                    <th className="py-2.5 px-3">Forensic Observation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {result.crossModal.visualFindings.map((finding, idx) => (
                    <tr key={`${finding.aspect}-${idx}`} className="hover:bg-slate-50/60">
                      <td className="py-2.5 px-3 font-medium text-slate-900 align-top">{finding.aspect}</td>
                      <td className="py-2.5 px-3 align-top whitespace-nowrap">
                        {finding.status === 'consistent' && (
                          <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Consistent</span>
                          </span>
                        )}
                        {finding.status === 'suspicious' && (
                          <span className="inline-flex items-center gap-1 font-medium text-amber-700">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>Suspicious</span>
                          </span>
                        )}
                        {finding.status === 'mismatch' && (
                          <span className="inline-flex items-center gap-1 font-medium text-red-700">
                            <ShieldAlert className="w-3.5 h-3.5" />
                            <span>Mismatch</span>
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 leading-relaxed">{finding.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Rule-Based Price & Keyword Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-lg p-6">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <TrendingDown className="w-4 h-4 text-blue-700 shrink-0" />
            <h3 className="text-base font-semibold text-slate-900">Price Deviation Analysis</h3>
          </div>
          <p className="mt-3 text-sm text-slate-700 leading-relaxed">{result.priceAnalysis.explanation}</p>
          <dl className="mt-4 divide-y divide-slate-100 text-xs">
            <div className="py-2 flex justify-between gap-4">
              <dt className="text-slate-500">Benchmark Source</dt>
              <dd className="font-medium text-slate-900 text-right">{result.priceAnalysis.benchmarkSource}</dd>
            </div>
            <div className="py-2 flex justify-between gap-4">
              <dt className="text-slate-500">Listed Price vs Benchmark</dt>
              <dd className="font-mono tabular-nums font-medium text-slate-900">
                ${result.priceAnalysis.listedPrice.toLocaleString()} / ${result.priceAnalysis.benchmarkMsrp.toLocaleString()}
              </dd>
            </div>
            <div className="py-2 flex justify-between gap-4">
              <dt className="text-slate-500">Anomaly Tier</dt>
              <dd className="font-medium text-slate-900 capitalize">
                {result.priceAnalysis.anomalyTier.replace('_', ' ')}
              </dd>
            </div>
          </dl>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-6">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Tag className="w-4 h-4 text-blue-700 shrink-0" />
            <h3 className="text-base font-semibold text-slate-900">Keyword & Provenance Signals</h3>
          </div>
          <p className="mt-3 text-sm text-slate-700 leading-relaxed">{result.keywordAnalysis.explanation}</p>

          {result.keywordAnalysis.riskMatches.length > 0 && (
            <div className="mt-4 space-y-2">
              <div className="text-xs font-medium text-slate-500">Matched Risk Terms</div>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-md">
                {result.keywordAnalysis.riskMatches.map((m, i) => (
                  <div key={`${m.phrase}-${i}`} className="p-2.5 text-xs flex items-start justify-between gap-3">
                    <div>
                      <div className="font-medium text-slate-900">
                        <span className={m.severity === 'critical' ? 'text-red-700' : 'text-amber-700'}>
                          &ldquo;{m.phrase}&rdquo;
                        </span>
                        <span className="text-slate-400 mx-1.5">·</span>
                        <span className="text-slate-600">{m.category}</span>
                      </div>
                      <div className="text-slate-500 mt-0.5 italic">{m.context}</div>
                    </div>
                    <span className="font-mono tabular-nums font-medium text-red-700 shrink-0">
                      +{m.weight}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {result.keywordAnalysis.positiveSignals.length > 0 && (
            <div className="mt-4 space-y-2">
              <div className="text-xs font-medium text-slate-500">Positive Authenticity Signals</div>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-md">
                {result.keywordAnalysis.positiveSignals.map((m, i) => (
                  <div key={`${m.phrase}-${i}`} className="p-2.5 text-xs flex items-start justify-between gap-3">
                    <div>
                      <div className="font-medium text-emerald-700">
                        &ldquo;{m.phrase}&rdquo;
                        <span className="text-slate-400 mx-1.5">·</span>
                        <span className="text-slate-600 font-normal">{m.category}</span>
                      </div>
                    </div>
                    <span className="font-mono tabular-nums font-medium text-emerald-700 shrink-0">
                      {m.weight}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recommendations */}
      {result.recommendations.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-lg p-6">
          <h3 className="text-base font-semibold text-slate-900 pb-3 border-b border-slate-100">
            Recommended Verification Actions
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-700">
            {result.recommendations.map((rec, index) => (
              <li key={index} className="flex items-start gap-2.5">
                <span className="font-mono tabular-nums text-xs font-medium text-slate-400 mt-0.5">
                  {String(index + 1).padStart(2, '0')}.
                </span>
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
