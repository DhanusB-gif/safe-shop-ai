import { useEffect, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  ExternalLink,
  Globe,
  ImagePlus,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Upload,
} from 'lucide-react';
import type { AnalysisResult, ExtractedProductInfo, FusionWeights, ProductCategory, SampleListing } from '../shared/types.ts';
import { SAMPLE_LISTINGS } from '../data/samples.ts';
import { ProductImage } from './ProductImage.tsx';
import { AnalysisReportView } from './AnalysisReportView.tsx';

interface ProductInspectorProps {
  weights: FusionWeights;
  onAnalysisComplete: (result: AnalysisResult) => void;
  resetTrigger: number;
}

export const CATEGORY_OPTIONS: { value: ProductCategory; label: string }[] = [
  { value: 'auto_detect', label: '✨ Auto-Detect with OpenAI CLIP' },
  { value: 'water_bottle', label: 'Water Bottles & Insulated Flasks' },
  { value: 'smartphone', label: 'Smartphones & Mobile Devices' },
  { value: 'charger_cable', label: 'Chargers, Adapters & Cables' },
  { value: 'audio', label: 'Headphones, Earphones & Audio' },
  { value: 'electronics', label: 'Consumer Electronics & Computing' },
  { value: 'apparel', label: 'Clothing, Apparel & Streetwear' },
  { value: 'footwear', label: 'Footwear & Athletic Sneakers' },
  { value: 'watches', label: 'Luxury & Mechanical Watches' },
  { value: 'handbags', label: 'Handbags, Purses & Leather Goods' },
  { value: 'fragrance', label: 'Prestige Fragrance & Perfumes' },
  { value: 'cosmetics', label: 'Cosmetics & Beauty Skincare' },
  { value: 'kitchen_home', label: 'Kitchen & Home Appliances' },
  { value: 'furniture_decor', label: 'Furniture & Home Decor' },
  { value: 'toys_games', label: 'Toys, Games & Collectibles' },
  { value: 'books_stationery', label: 'Books & Stationery' },
  { value: 'sports_fitness', label: 'Sports & Fitness Equipment' },
  { value: 'grocery_packaged', label: 'Packaged Food & Essentials' },
  { value: 'jewelry', label: 'Fine Jewelry & Luxury Accessories' },
  { value: 'unbranded_general', label: 'Unbranded Household Goods' },
  { value: 'other', label: 'Other / Any Product' },
];

const MARKETPLACE_OPTIONS = [
  'Amazon India',
  'Flipkart',
  'Meesho',
  'Myntra',
  'Snapdeal',
  'Ajio',
  'Amazon.com (US)',
  'PeerResell Marketplace',
  'QuickDeals Marketplace',
  'Designer Consign Hub',
  'Direct Brand Store',
  'Direct Listing',
];

export function ProductInspector({
  weights,
  onAnalysisComplete,
  resetTrigger,
}: ProductInspectorProps) {
  const initialSample = SAMPLE_LISTINGS[0];

  const [selectedSampleId, setSelectedSampleId] = useState<string | null>(initialSample.id);
  const [title, setTitle] = useState(initialSample.title);
  const [brand, setBrand] = useState(initialSample.brand);
  const [category, setCategory] = useState<ProductCategory>(initialSample.category);
  const [listedPrice, setListedPrice] = useState(String(initialSample.listedPrice));
  const [referenceMsrp, setReferenceMsrp] = useState(String(initialSample.referenceMsrp));
  const [currency, setCurrency] = useState<string>(initialSample.currency || 'INR');
  const [marketplace, setMarketplace] = useState(initialSample.marketplace);
  const [sellerName, setSellerName] = useState(initialSample.sellerName);
  const [sellerRating, setSellerRating] = useState<string>(String(initialSample.sellerRating ?? 4.5));
  const [returnPolicy, setReturnPolicy] = useState(initialSample.returnPolicy || '10 Days Returnable');
  const [productUrl, setProductUrl] = useState(initialSample.productUrl || '');
  const [isUnbranded, setIsUnbranded] = useState(false);
  const [description, setDescription] = useState(initialSample.description);

  // URL extraction state
  const [urlInput, setUrlInput] = useState('');
  const [isExtractingUrl, setIsExtractingUrl] = useState(false);
  const [urlExtractNotice, setUrlExtractNotice] = useState<string | null>(null);

  // Auto-category detection state
  const [autoCategoryBadge, setAutoCategoryBadge] = useState<string | null>(null);
  const [isDetectingCategory, setIsDetectingCategory] = useState(false);

  const [sampleImagePath, setSampleImagePath] = useState<string>(initialSample.sampleImagePath);
  const [uploadedDataUrl, setUploadedDataUrl] = useState<string>('');
  const [uploadedMimeType, setUploadedMimeType] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadSample = (sample: SampleListing) => {
    setSelectedSampleId(sample.id);
    setTitle(sample.title);
    setBrand(sample.brand);
    setCategory(sample.category);
    setListedPrice(String(sample.listedPrice));
    setReferenceMsrp(String(sample.referenceMsrp));
    setCurrency(sample.currency || 'INR');
    setMarketplace(sample.marketplace);
    setSellerName(sample.sellerName);
    setSellerRating(String(sample.sellerRating ?? 4.5));
    setReturnPolicy(sample.returnPolicy || '10 Days Returnable');
    setProductUrl(sample.productUrl || '');
    setIsUnbranded(sample.brand.toLowerCase() === 'unbranded');
    setDescription(sample.description);
    setSampleImagePath(sample.sampleImagePath);
    setUploadedDataUrl('');
    setUploadedMimeType('');
    setErrorMsg(null);
    setUrlExtractNotice(null);
    setAutoCategoryBadge(null);
  };

  const handleResetBlank = () => {
    setSelectedSampleId(null);
    setTitle('');
    setBrand('');
    setCategory('auto_detect');
    setListedPrice('');
    setReferenceMsrp('');
    setCurrency('INR');
    setMarketplace('Amazon India');
    setSellerName('');
    setSellerRating('4.5');
    setReturnPolicy('7 Days Returnable');
    setProductUrl('');
    setIsUnbranded(false);
    setDescription('');
    setSampleImagePath('');
    setUploadedDataUrl('');
    setUploadedMimeType('');
    setUrlInput('');
    setUrlExtractNotice(null);
    setAutoCategoryBadge(null);
    setErrorMsg(null);
    setResult(null);
  };

  useEffect(() => {
    if (resetTrigger > 0) {
      handleResetBlank();
    }
  }, [resetTrigger]);

  // Trigger quick category auto-detection when an image is ready
  const triggerCategoryDetection = async (imageBase64?: string, imageMime?: string, samplePath?: string) => {
    setIsDetectingCategory(true);
    try {
      const res = await fetch('/api/detect-category', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64,
          imageMimeType: imageMime,
          sampleImagePath: samplePath,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { categoryKey: ProductCategory; categoryLabel: string; confidence: number };
        setAutoCategoryBadge(`${data.categoryLabel} (${data.confidence}% confidence)`);
        if (category === 'auto_detect') {
          // Keep as auto_detect or suggest
        }
      }
    } catch {
      // Quiet background failure
    } finally {
      setIsDetectingCategory(false);
    }
  };

  const handleFileSelection = (file: File) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setErrorMsg('Please upload a valid JPEG, PNG, or WebP product image.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg('Image size must be under 10 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setUploadedDataUrl(dataUrl);
      setUploadedMimeType(file.type);
      setSampleImagePath('');
      setSelectedSampleId(null);
      setErrorMsg(null);
      void triggerCategoryDetection(dataUrl, file.type, undefined);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelection(file);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileSelection(file);
    }
  };

  const handleExtractUrl = async () => {
    if (!urlInput.trim()) {
      setUrlExtractNotice('Please enter or paste an e-commerce product URL.');
      return;
    }
    setIsExtractingUrl(true);
    setUrlExtractNotice(null);
    try {
      const res = await fetch('/api/extract-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlInput.trim() }),
      });
      const data = (await res.json()) as ExtractedProductInfo;
      if (data.success) {
        if (data.title) setTitle(data.title);
        if (data.brand) setBrand(data.brand);
        if (data.price) setListedPrice(String(data.price));
        if (data.currency) setCurrency(data.currency);
        if (data.description) setDescription(data.description);
        if (data.marketplace) setMarketplace(data.marketplace);
        if (data.sellerName) setSellerName(data.sellerName);
        if (data.rating) setSellerRating(String(data.rating));
        if (data.categorySuggestion && data.categorySuggestion !== 'auto_detect') {
          setCategory(data.categorySuggestion);
        }
        if (data.imageBase64) {
          setUploadedDataUrl(data.imageBase64);
          setUploadedMimeType(data.imageMimeType || 'image/jpeg');
          setSampleImagePath('');
          setSelectedSampleId(null);
          void triggerCategoryDetection(data.imageBase64, data.imageMimeType || 'image/jpeg', undefined);
        } else if (data.imageUrl) {
          setUploadedDataUrl(data.imageUrl);
          setUploadedMimeType('image/jpeg');
          setSampleImagePath('');
          setSelectedSampleId(null);
        }
        setProductUrl(urlInput.trim());
        setUrlExtractNotice(
          data.imageBase64 || data.imageUrl
            ? `Listing data & product photo extracted successfully from ${data.marketplace}!`
            : `Listing extracted from ${data.marketplace}! Please verify details or upload a photo.`
        );
      } else {
        setUrlExtractNotice(data.message || 'Platform anti-bot challenge encountered. Please enter product details manually.');
      }
    } catch (err) {
      setUrlExtractNotice('Unable to reach URL extractor. Please enter details manually.');
    } finally {
      setIsExtractingUrl(false);
    }
  };

  const runAnalysis = async () => {
    setErrorMsg(null);
    const parsedPrice = Number(listedPrice);
    if (!title.trim()) {
      setErrorMsg('Please enter a product listing title.');
      return;
    }
    if (!description.trim()) {
      setErrorMsg('Please enter the listing description or seller notes.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setErrorMsg('Please enter a valid positive listed price.');
      return;
    }
    if (!uploadedDataUrl && !sampleImagePath) {
      setErrorMsg('Please upload a product image or choose one of the sample listings.');
      return;
    }

    setIsAnalyzing(true);
    try {
      const payload = {
        title: title.trim(),
        brand: brand.trim(),
        category,
        listedPrice: parsedPrice,
        referenceMsrp: referenceMsrp.trim() ? Number(referenceMsrp) : undefined,
        currency,
        description: description.trim(),
        sellerName: sellerName.trim() || 'Independent Seller',
        sellerRating: sellerRating ? Number(sellerRating) : undefined,
        returnPolicy,
        marketplace: marketplace.trim() || 'Direct Listing',
        productUrl: productUrl.trim() || undefined,
        isUnbranded,
        imageBase64: uploadedDataUrl?.startsWith('data:') ? uploadedDataUrl.split(',')[1] : undefined,
        imageUrl: uploadedDataUrl?.startsWith('http') ? uploadedDataUrl : undefined,
        imageMimeType: uploadedMimeType || undefined,
        sampleImagePath: !uploadedDataUrl ? sampleImagePath : undefined,
        weights,
      };

      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Authenticity analysis failed.');
      }

      const analysisResult = data as AnalysisResult;
      setResult(analysisResult);
      onAnalysisComplete(analysisResult);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to complete authenticity inspection.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runAnalysis();
  };

  const activePreviewUrl = uploadedDataUrl || sampleImagePath;

  return (
    <div className="space-y-6">
      {/* Sample Preset Bar */}
      <div className="bg-white border border-slate-200 rounded-lg p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Universal Test Scenarios:
            </span>
            <span className="text-xs text-blue-700 bg-blue-50 px-2 py-0.5 rounded font-medium border border-blue-200">
              Any Product Category
            </span>
          </div>
          <button
            type="button"
            onClick={handleResetBlank}
            className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to Blank Form</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {SAMPLE_LISTINGS.map((sample) => {
            const isSelected = selectedSampleId === sample.id;
            return (
              <button
                key={sample.id}
                type="button"
                onClick={() => loadSample(sample)}
                className={`text-left p-2.5 rounded-md border text-xs transition-all cursor-pointer ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/70 text-blue-900 font-medium shadow-xs'
                    : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="font-semibold truncate">{sample.label}</div>
                <div className="text-[11px] text-slate-500 truncate mt-0.5">{sample.scenarioType}</div>
                <div className="text-[11px] font-mono tabular-nums text-slate-900 mt-1">
                  {sample.currency === 'INR' ? '₹' : '$'}{sample.listedPrice.toLocaleString()} · {sample.marketplace.split(' ')[0]}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Workbench Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Input Configuration Form */}
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-5 bg-white border border-slate-200 rounded-lg p-5 sm:p-6 space-y-4"
        >
          {/* URL Extractor Header */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-md space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-blue-700" />
                <span>E-Commerce Product URL Scanner</span>
              </span>
              <span className="text-[11px] text-slate-500">Amazon · Flipkart · Meesho · Myntra</span>
            </div>
            <div className="flex gap-2">
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://www.amazon.in/dp/B0..."
                className="flex-1 text-xs px-2.5 py-1.5 border border-slate-300 rounded bg-white focus:outline-none focus:border-blue-600"
              />
              <button
                type="button"
                onClick={handleExtractUrl}
                disabled={isExtractingUrl}
                className="px-3 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 rounded transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1"
              >
                {isExtractingUrl ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ExternalLink className="w-3.5 h-3.5" />}
                <span>Extract</span>
              </button>
            </div>
            {urlExtractNotice && (
              <div className="text-[11px] text-blue-800 bg-blue-50 p-2 rounded border border-blue-200">
                {urlExtractNotice}
              </div>
            )}
          </div>

          {/* Image Upload & Drag Drop Zone */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Product Image (Visual Analysis)
              </label>
              {autoCategoryBadge && (
                <span className="text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-emerald-600" />
                  <span>CLIP: {autoCategoryBadge}</span>
                </span>
              )}
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`relative border-2 border-dashed rounded-lg p-4 flex flex-col items-center justify-center text-center cursor-pointer transition-colors ${
                isDragging
                  ? 'border-blue-600 bg-blue-50/50'
                  : 'border-slate-300 hover:border-slate-400 bg-slate-50/50'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleFileChange}
              />

              {activePreviewUrl ? (
                <div className="space-y-2 w-full flex flex-col items-center">
                  <div className="w-32 h-32 rounded-md overflow-hidden border border-slate-200 bg-white">
                    <ProductImage
                      src={activePreviewUrl}
                      alt="Product inspection preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="text-xs text-slate-600">
                    <span className="font-medium text-blue-700">Click to change</span> or drop new image
                  </div>
                </div>
              ) : (
                <div className="space-y-2 py-4">
                  <div className="mx-auto w-10 h-10 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700">
                    <ImagePlus className="w-5 h-5" />
                  </div>
                  <div className="text-xs text-slate-600">
                    <span className="font-semibold text-blue-700">Upload a photograph</span> or drag and drop
                  </div>
                  <p className="text-[11px] text-slate-500">Supports JPEG, PNG, WebP up to 10 MB</p>
                </div>
              )}
            </div>
          </div>

          {/* Title & Brand */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Listing Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Milton Thermosteel Water Bottle / Apple iPhone 15 Pro"
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Brand Name</label>
                <input
                  type="text"
                  disabled={isUnbranded}
                  value={isUnbranded ? 'Unbranded' : brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="e.g. Milton, Apple, Nike"
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:border-blue-600 disabled:bg-slate-100"
                />
              </div>

              <div className="flex items-center pt-5">
                <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isUnbranded}
                    onChange={(e) => {
                      setIsUnbranded(e.target.checked);
                      if (e.target.checked) setBrand('Unbranded');
                    }}
                    className="rounded border-slate-300 text-blue-700 focus:ring-blue-500 cursor-pointer"
                  />
                  <span>Unbranded / Generic</span>
                </label>
              </div>
            </div>
          </div>

          {/* Category Dropdown */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-semibold text-slate-700">
                Product Category <span className="text-red-500">*</span>
              </label>
              <span className="text-[11px] text-slate-500 font-mono">Open-Vocabulary CLIP</span>
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ProductCategory)}
              className="w-full text-xs px-3 py-2 border border-slate-300 rounded-md bg-white focus:outline-none focus:border-blue-600"
            >
              {CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Pricing & Currency Grid */}
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Currency</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full text-xs px-2.5 py-2 border border-slate-300 rounded-md bg-white focus:outline-none focus:border-blue-600"
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Listed Price <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0.01"
                step="any"
                required
                value={listedPrice}
                onChange={(e) => setListedPrice(e.target.value)}
                placeholder="799"
                className="w-full text-xs font-mono tabular-nums px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">MSRP (Optional)</label>
              <input
                type="number"
                min="0.01"
                step="any"
                value={referenceMsrp}
                onChange={(e) => setReferenceMsrp(e.target.value)}
                placeholder="Auto"
                className="w-full text-xs font-mono tabular-nums px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          {/* Marketplace & Seller Info */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Marketplace</label>
              <select
                value={marketplace}
                onChange={(e) => setMarketplace(e.target.value)}
                className="w-full text-xs px-2.5 py-2 border border-slate-300 rounded-md bg-white focus:outline-none focus:border-blue-600"
              >
                {MARKETPLACE_OPTIONS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Seller Name</label>
              <input
                type="text"
                value={sellerName}
                onChange={(e) => setSellerName(e.target.value)}
                placeholder="e.g. Retail Direct"
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Seller Rating (0-5)</label>
              <input
                type="number"
                min="1"
                max="5"
                step="0.1"
                value={sellerRating}
                onChange={(e) => setSellerRating(e.target.value)}
                placeholder="4.5"
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Return Window</label>
              <input
                type="text"
                value={returnPolicy}
                onChange={(e) => setReturnPolicy(e.target.value)}
                placeholder="e.g. 7 Days Replacement / No Return"
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Description & Specifications <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Paste product specifications, seller claims, packaging inclusions..."
              className="w-full text-xs px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
            />
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={isAnalyzing}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-md hover:bg-blue-800 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Running OpenAI CLIP Inspection...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Analyze Product Authenticity</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Right Diagnostic Output Panel */}
        <div className="xl:col-span-7">
          {isAnalyzing ? (
            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-6 animate-pulse">
              <div className="flex justify-between items-start gap-4">
                <div className="space-y-2 flex-1">
                  <div className="h-4 w-44 bg-slate-200 rounded" />
                  <div className="h-6 w-3/4 bg-slate-200 rounded" />
                  <div className="h-3 w-1/2 bg-slate-100 rounded" />
                </div>
                <div className="h-12 w-24 bg-slate-200 rounded" />
              </div>
              <div className="grid grid-cols-4 gap-3">
                <div className="h-24 bg-slate-100 rounded-lg" />
                <div className="h-24 bg-slate-100 rounded-lg" />
                <div className="h-24 bg-slate-100 rounded-lg" />
                <div className="h-24 bg-slate-100 rounded-lg" />
              </div>
              <div className="h-56 bg-slate-100 rounded-lg" />
            </div>
          ) : result ? (
            <AnalysisReportView result={result} />
          ) : (
            <div className="bg-white border border-slate-200 rounded-lg p-8 text-left space-y-6">
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-slate-900">
                  Ready for Universal E-Commerce Product Inspection
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
                  Analyze any product from an ordinary water bottle to an iPhone, from Meesho to Amazon.
                  Enter a URL or upload a photo to compute multimodal cross-modal risk across 4 pillars.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
                <div className="p-3.5 rounded-md bg-slate-50 border border-slate-200/80">
                  <div className="text-[11px] font-mono text-blue-700 font-semibold mb-1">01. OpenAI CLIP</div>
                  <div className="text-xs font-semibold text-slate-900 mb-1">Cross-Modal AI</div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    512-dim multimodal embedding cosine similarity between photo & listing copy.
                  </p>
                </div>

                <div className="p-3.5 rounded-md bg-slate-50 border border-slate-200/80">
                  <div className="text-[11px] font-mono text-blue-700 font-semibold mb-1">02. Dynamic Price</div>
                  <div className="text-xs font-semibold text-slate-900 mb-1">MSRP Anomaly Engine</div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    Flags steep discounts, with fair pricing support for unbranded everyday goods.
                  </p>
                </div>

                <div className="p-3.5 rounded-md bg-slate-50 border border-slate-200/80">
                  <div className="text-[11px] font-mono text-blue-700 font-semibold mb-1">03. Listing NLP</div>
                  <div className="text-xs font-semibold text-slate-900 mb-1">Keyword Risk Rules</div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    Detects "first copy", "1:1 replica", "customs seized", and off-platform WhatsApp bypass.
                  </p>
                </div>

                <div className="p-3.5 rounded-md bg-slate-50 border border-slate-200/80">
                  <div className="text-[11px] font-mono text-blue-700 font-semibold mb-1">04. Seller & Market</div>
                  <div className="text-xs font-semibold text-slate-900 mb-1">Reputation Score</div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    Evaluates seller ratings, return policies, and marketplace escrow guarantees.
                  </p>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => void runAnalysis()}
                  disabled={!activePreviewUrl || !title.trim()}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-md hover:bg-blue-800 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <span>Analyze Loaded Sample</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <span className="text-xs text-slate-500">
                  Fusion Weights: {Math.round(weights.crossModal * 100)}% Cross-Modal · {Math.round(weights.price * 100)}% Price · {Math.round(weights.keyword * 100)}% NLP · {Math.round(weights.seller * 100)}% Seller
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
