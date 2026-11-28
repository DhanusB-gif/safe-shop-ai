export type ProductCategory =
  | 'water_bottle'
  | 'smartphone'
  | 'charger_cable'
  | 'electronics'
  | 'audio'
  | 'apparel'
  | 'footwear'
  | 'watches'
  | 'handbags'
  | 'fragrance'
  | 'cosmetics'
  | 'kitchen_home'
  | 'furniture_decor'
  | 'toys_games'
  | 'books_stationery'
  | 'sports_fitness'
  | 'grocery_packaged'
  | 'jewelry'
  | 'unbranded_general'
  | 'auto_detect'
  | 'other';

export type RiskLevel = 'low' | 'moderate' | 'high';

export interface FusionWeights {
  crossModal: number; // default 0.40
  price: number;      // default 0.25
  keyword: number;    // default 0.20 (Listing NLP)
  seller: number;     // default 0.15 (Seller & Marketplace)
}

export interface AnalysisRequest {
  title: string;
  brand: string;
  category: ProductCategory;
  listedPrice: number;
  referenceMsrp?: number;
  currency?: string;
  description: string;
  sellerName?: string;
  sellerRating?: number;
  sellerReviewCount?: number;
  returnPolicy?: string;
  marketplace?: string;
  productUrl?: string;
  isUnbranded?: boolean;
  imageBase64?: string;
  imageMimeType?: string;
  imageUrl?: string;
  sampleImagePath?: string;
  weights?: Partial<FusionWeights>;
}

export interface KeywordMatch {
  phrase: string;
  category: string;
  severity: 'critical' | 'warning' | 'positive';
  weight: number;
  context: string;
}

export interface VisualFinding {
  aspect: string;
  status: 'consistent' | 'suspicious' | 'mismatch';
  detail: string;
}

export interface CrossModalAnalysis {
  cosineSimilarity: number | null;
  semanticAlignmentScore: number;
  mismatchRiskScore: number;
  detectedVisualBrand: string;
  detectedVisualProduct: string;
  detectedCategoryKey: ProductCategory;
  imageTextConsistent: boolean;
  visualFindings: VisualFinding[];
  summary: string;
  embeddingModelUsed: string;
  visionModelUsed: string;
}

export interface PriceAnalysis {
  listedPrice: number;
  benchmarkMsrp: number;
  benchmarkSource: string;
  currency: string;
  discountPercent: number;
  priceRiskScore: number;
  anomalyTier: 'normal' | 'steep_discount' | 'extreme_anomaly' | 'premium_markup' | 'unbranded_fair';
  explanation: string;
}

export interface KeywordAnalysis {
  keywordRiskScore: number;
  riskMatches: KeywordMatch[];
  positiveSignals: KeywordMatch[];
  explanation: string;
}

export interface SellerRiskAnalysis {
  sellerRiskScore: number;
  sellerTier: 'verified_official' | 'standard_reputable' | 'unverified_new' | 'high_risk_bypass';
  sellerName: string;
  sellerRating?: number;
  marketplace: string;
  returnPolicy: string;
  riskFlags: string[];
  positiveSignals: string[];
  explanation: string;
}

export interface AnalysisResult {
  id: string;
  timestamp: string;
  input: {
    title: string;
    brand: string;
    category: ProductCategory;
    listedPrice: number;
    effectiveMsrp: number;
    currency: string;
    description: string;
    sellerName: string;
    sellerRating?: number;
    marketplace: string;
    productUrl?: string;
    imagePreviewUrl: string;
  };
  compositeRiskScore: number;
  authenticityConfidence: number;
  riskLevel: RiskLevel;
  verdictLabel: string;
  inconclusive?: boolean;
  crossModal: CrossModalAnalysis;
  priceAnalysis: PriceAnalysis;
  keywordAnalysis: KeywordAnalysis;
  sellerAnalysis: SellerRiskAnalysis;
  weightsUsed: FusionWeights;
  recommendations: string[];
}

export interface BenchmarkEntry {
  key: string;
  label: string;
  category: ProductCategory;
  typicalMsrp: number;
  minExpectedPrice: number;
  typicalCurrency: string;
}

export interface KeywordRule {
  phrase: string;
  category: string;
  severity: 'critical' | 'warning' | 'positive';
  weight: number;
  description: string;
}

export interface SampleListing {
  id: string;
  label: string;
  scenarioType: string;
  title: string;
  brand: string;
  category: ProductCategory;
  listedPrice: number;
  referenceMsrp: number;
  currency: string;
  marketplace: string;
  sellerName: string;
  sellerRating?: number;
  returnPolicy?: string;
  productUrl?: string;
  description: string;
  sampleImagePath: string;
}

export interface ExtractedProductInfo {
  url: string;
  title?: string;
  brand?: string;
  price?: number;
  currency?: string;
  description?: string;
  imageUrl?: string;
  imageBase64?: string;
  imageMimeType?: string;
  marketplace?: string;
  sellerName?: string;
  rating?: number;
  reviewCount?: number;
  inStock?: boolean;
  categorySuggestion?: ProductCategory;
  success: boolean;
  message?: string;
}
