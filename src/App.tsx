import { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileSpreadsheet,
  History,
  Laptop,
  Loader2,
  Menu,
  Plus,
  ScanSearch,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Wifi,
  X,
} from 'lucide-react';
import type { AnalysisResult, FusionWeights } from './shared/types.ts';
import { ProductInspector } from './components/ProductInspector.tsx';
import { BatchAuditView } from './components/BatchAuditView.tsx';
import { DetectionRulesView } from './components/DetectionRulesView.tsx';
import { HistoryView } from './components/HistoryView.tsx';

type ActiveTab = 'inspector' | 'batch' | 'rules' | 'history';

const NAV_ITEMS: { id: ActiveTab; label: string; Icon: typeof ScanSearch }[] = [
  { id: 'inspector', label: 'Universal Product Inspector', Icon: ScanSearch },
  { id: 'batch', label: 'Batch Audit', Icon: FileSpreadsheet },
  { id: 'rules', label: 'Detection Rules & Catalog', Icon: SlidersHorizontal },
  { id: 'history', label: 'Inspection History', Icon: History },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('inspector');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [networkModalOpen, setNetworkModalOpen] = useState(false);
  const [networkUrl, setNetworkUrl] = useState<string>('http://localhost:3000');
  const [copiedNetworkUrl, setCopiedNetworkUrl] = useState(false);

  const [weights, setWeights] = useState<FusionWeights>({
    crossModal: 0.40,
    price: 0.25,
    keyword: 0.20,
    seller: 0.15,
  });

  const [historyItems, setHistoryItems] = useState<AnalysisResult[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [resetTrigger, setResetTrigger] = useState(0);
  const [isDownloadingZip, setIsDownloadingZip] = useState(false);

  const fetchNetworkInfo = async () => {
    try {
      const res = await fetch('/api/network-info');
      if (res.ok) {
        const data = (await res.json()) as { networkUrl?: string };
        if (data.networkUrl) setNetworkUrl(data.networkUrl);
      }
    } catch {
      // Fallback stays localhost:3000
    }
  };

  const handleDownloadProjectZip = async () => {
    setIsDownloadingZip(true);
    try {
      const res = await fetch('/api/download-project');
      if (!res.ok) {
        throw new Error('Failed to generate project ZIP.');
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'safeshop-ai-universal-project.zip';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
      // Quietly handle transient download errors
    } finally {
      setIsDownloadingZip(false);
    }
  };

  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const res = await fetch('/api/history');
      if (res.ok) {
        const data = (await res.json()) as { items?: AnalysisResult[] };
        setHistoryItems(Array.isArray(data.items) ? data.items : []);
      }
    } catch {
      // Non-blocking history fetch
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadHistory();
    void fetchNetworkInfo();
  }, [loadHistory]);

  const handleAnalysisComplete = (result: AnalysisResult) => {
    setHistoryItems((prev) => [result, ...prev.filter((item) => item.id !== result.id)].slice(0, 100));
  };

  const handleBatchComplete = (results: AnalysisResult[]) => {
    setHistoryItems((prev) => {
      const ids = new Set(results.map((r) => r.id));
      return [...results.reverse(), ...prev.filter((p) => !ids.has(p.id))].slice(0, 100);
    });
  };

  const handleDeleteHistory = async (id: string) => {
    try {
      const res = await fetch(`/api/history/${encodeURIComponent(id)}`, { method: 'DELETE' });
      if (res.ok) {
        setHistoryItems((prev) => prev.filter((item) => item.id !== id));
      }
    } catch {
      // Quietly ignore transient delete error
    }
  };

  const handleCopyNetworkUrl = async () => {
    try {
      await navigator.clipboard.writeText(networkUrl);
      setCopiedNetworkUrl(true);
      setTimeout(() => setCopiedNetworkUrl(false), 2000);
    } catch {
      // Quiet fallback
    }
  };

  const activeNav = NAV_ITEMS.find((item) => item.id === activeTab) ?? NAV_ITEMS[0];

  const weightSum = weights.crossModal + weights.price + weights.keyword + (weights.seller || 0);
  const pctCrossModal = Math.round((weights.crossModal / (weightSum || 1)) * 100);
  const pctPrice = Math.round((weights.price / (weightSum || 1)) * 100);
  const pctKeyword = Math.round((weights.keyword / (weightSum || 1)) * 100);
  const pctSeller = Math.round(((weights.seller || 0) / (weightSum || 1)) * 100);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 bg-white border-r border-slate-200 justify-between">
        <div>
          <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-blue-700 shrink-0" />
              <div>
                <span className="font-display text-sm font-bold tracking-tight text-slate-900 block leading-tight">
                  SafeShop AI
                </span>
                <span className="text-[10px] text-slate-500 block">Universal Risk Detection</span>
              </div>
            </div>
            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-blue-50 text-blue-700 border border-blue-200">
              CLIP
            </span>
          </div>

          <nav className="p-3 space-y-1" aria-label="Workspace navigation">
            {NAV_ITEMS.map(({ id, label, Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-slate-100 text-slate-900 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-blue-700' : 'text-slate-400'}`} />
                    <span>{label}</span>
                  </span>
                  {id === 'history' && historyItems.length > 0 && (
                    <span className="text-xs font-mono tabular-nums text-slate-400">
                      {historyItems.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-200 space-y-3 text-xs">
          <div className="space-y-2">
            <div className="flex justify-between items-center text-slate-700 font-medium">
              <span>4-Pillar Fusion Weights</span>
            </div>
            <div className="space-y-1 text-slate-500 font-mono tabular-nums text-[11px]">
              <div className="flex justify-between">
                <span>01. Cross-Modal AI</span>
                <span>{pctCrossModal}%</span>
              </div>
              <div className="flex justify-between">
                <span>02. Price Anomaly</span>
                <span>{pctPrice}%</span>
              </div>
              <div className="flex justify-between">
                <span>03. Listing NLP</span>
                <span>{pctKeyword}%</span>
              </div>
              <div className="flex justify-between">
                <span>04. Seller & Market</span>
                <span>{pctSeller}%</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setNetworkModalOpen(true)}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-md hover:bg-blue-100 transition-colors cursor-pointer"
          >
            <Wifi className="w-3.5 h-3.5" />
            <span>Open on Other Laptops</span>
          </button>

          <button
            type="button"
            onClick={() => void handleDownloadProjectZip()}
            disabled={isDownloadingZip}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-md hover:bg-slate-100 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isDownloadingZip ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Packaging ZIP...</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>Download Project ZIP</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Navigation */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative flex flex-col w-72 max-w-[80%] bg-white h-full shadow-xl z-10 justify-between">
            <div>
              <div className="h-14 px-5 flex items-center justify-between border-b border-slate-200">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-blue-700" />
                  <span className="font-display text-sm font-bold text-slate-900">SafeShop AI</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-1.5 text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <nav className="p-3 space-y-1">
                {NAV_ITEMS.map(({ id, label, Icon }) => {
                  const active = activeTab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setActiveTab(id);
                        setMobileNavOpen(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        active ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${active ? 'text-blue-700' : 'text-slate-400'}`} />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="p-4 border-t border-slate-200 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  setNetworkModalOpen(true);
                }}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-md"
              >
                <Wifi className="w-3.5 h-3.5" />
                <span>Open on Other Laptops</span>
              </button>
              <button
                type="button"
                onClick={() => void handleDownloadProjectZip()}
                disabled={isDownloadingZip}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-md hover:bg-slate-100 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isDownloadingZip ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Packaging ZIP...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Project ZIP</span>
                  </>
                )}
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-slate-500 whitespace-nowrap">SafeShop AI</span>
              <span className="text-slate-300" aria-hidden="true">/</span>
              <h1 className="font-display font-semibold text-slate-900 truncate">{activeNav.label}</h1>
              <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">
                Universal Multi-Product AI
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setNetworkModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-md hover:bg-blue-100 transition-colors cursor-pointer"
            >
              <Laptop className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Open on Other Devices</span>
              <span className="sm:hidden">Share</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('inspector');
                setResetTrigger((prev) => prev + 1);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-700 rounded-md hover:bg-blue-800 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Inspection</span>
            </button>
          </div>
        </header>

        {/* Active Workspace Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {activeTab === 'inspector' && (
            <ProductInspector
              weights={weights}
              onAnalysisComplete={handleAnalysisComplete}
              resetTrigger={resetTrigger}
            />
          )}
          {activeTab === 'batch' && (
            <BatchAuditView weights={weights} onBatchComplete={handleBatchComplete} />
          )}
          {activeTab === 'rules' && (
            <DetectionRulesView weights={weights} onUpdateWeights={setWeights} />
          )}
          {activeTab === 'history' && (
            <HistoryView
              items={historyItems}
              isLoading={historyLoading}
              onDelete={handleDeleteHistory}
              onNavigateToInspector={() => setActiveTab('inspector')}
            />
          )}
        </main>
      </div>

      {/* Network Access / Open on Other Devices Modal */}
      {networkModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-lg border border-slate-200 shadow-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2 text-blue-700">
                <Wifi className="w-5 h-5" />
                <h3 className="text-base font-bold text-slate-900">Open on Other Laptops & Phones</h3>
              </div>
              <button
                type="button"
                onClick={() => setNetworkModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              SafeShop AI is running on all network interfaces (<code className="bg-slate-100 px-1 py-0.5 rounded font-mono">0.0.0.0:3000</code>).
              Any other laptop, smartphone, or tablet connected to your same Wi-Fi network or hotspot can open and use this website directly:
            </p>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-md space-y-2">
              <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                Network Web Address (LAN URL):
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={networkUrl}
                  className="flex-1 text-xs font-mono px-2.5 py-1.5 border border-slate-300 rounded bg-white select-all text-slate-900 font-semibold"
                />
                <button
                  type="button"
                  onClick={handleCopyNetworkUrl}
                  className="px-3 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  {copiedNetworkUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedNetworkUrl ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-slate-600 border-t border-slate-100 pt-3">
              <div className="font-semibold text-slate-800">Quick 3-Step Setup:</div>
              <ol className="list-decimal pl-4 space-y-1 text-[11px]">
                <li>Make sure the other laptop or phone is on the same Wi-Fi / Hotspot.</li>
                <li>Open Chrome, Edge, Safari, or Firefox on the other device.</li>
                <li>Type or paste <code className="text-blue-700 font-mono font-bold">{networkUrl}</code> in the address bar.</li>
              </ol>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setNetworkModalOpen(false)}
                className="w-full py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
