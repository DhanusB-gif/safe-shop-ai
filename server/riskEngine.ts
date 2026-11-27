import type {
  BenchmarkEntry,
  CrossModalAnalysis,
  FusionWeights,
  KeywordAnalysis,
  KeywordMatch,
  KeywordRule,
  PriceAnalysis,
  ProductCategory,
  RiskLevel,
  SellerRiskAnalysis,
} from '../src/shared/types.ts';

export const DEFAULT_FUSION_WEIGHTS: FusionWeights = {
  crossModal: 0.40,
  price: 0.25,
  keyword: 0.20,
  seller: 0.15,
};

// 1 USD to INR reference conversion rate for benchmarking cross-currency listings
const USD_TO_INR = 85.0;

export const CATEGORY_BENCHMARKS: Record<Exclude<ProductCategory, 'auto_detect'>, BenchmarkEntry> = {
  water_bottle: {
    key: 'water_bottle',
    label: 'Reusable Water Bottles & Insulated Flasks',
    category: 'water_bottle',
    typicalMsrp: 750,
    minExpectedPrice: 200,
    typicalCurrency: 'INR',
  },
  smartphone: {
    key: 'smartphone',
    label: 'Smartphones & Mobile Handsets',
    category: 'smartphone',
    typicalMsrp: 45000,
    minExpectedPrice: 7500,
    typicalCurrency: 'INR',
  },
  charger_cable: {
    key: 'charger_cable',
    label: 'Power Adapters, Chargers & Fast Cables',
    category: 'charger_cable',
    typicalMsrp: 1499,
    minExpectedPrice: 350,
    typicalCurrency: 'INR',
  },
  audio: {
    key: 'audio',
    label: 'Headphones, Earphones & Audio Gear',
    category: 'audio',
    typicalMsrp: 3500,
    minExpectedPrice: 650,
    typicalCurrency: 'INR',
  },
  electronics: {
    key: 'electronics',
    label: 'Consumer Electronics & Computing',
    category: 'electronics',
    typicalMsrp: 35000,
    minExpectedPrice: 4500,
    typicalCurrency: 'INR',
  },
  apparel: {
    key: 'apparel',
    label: 'Clothing, T-Shirts, Hoodies & Streetwear',
    category: 'apparel',
    typicalMsrp: 1800,
    minExpectedPrice: 399,
    typicalCurrency: 'INR',
  },
  footwear: {
    key: 'footwear',
    label: 'Athletic Sneakers & Designer Footwear',
    category: 'footwear',
    typicalMsrp: 3200,
    minExpectedPrice: 699,
    typicalCurrency: 'INR',
  },
  watches: {
    key: 'watches',
    label: 'Wristwatches & Mechanical Timepieces',
    category: 'watches',
    typicalMsrp: 8500,
    minExpectedPrice: 1200,
    typicalCurrency: 'INR',
  },
  handbags: {
    key: 'handbags',
    label: 'Handbags, Purses, Backpacks & Luggage',
    category: 'handbags',
    typicalMsrp: 2800,
    minExpectedPrice: 599,
    typicalCurrency: 'INR',
  },
  fragrance: {
    key: 'fragrance',
    label: 'Prestige Fragrance, Perfumes & Colognes',
    category: 'fragrance',
    typicalMsrp: 3500,
    minExpectedPrice: 650,
    typicalCurrency: 'INR',
  },
  cosmetics: {
    key: 'cosmetics',
    label: 'Cosmetics, Skincare & Beauty Essentials',
    category: 'cosmetics',
    typicalMsrp: 899,
    minExpectedPrice: 249,
    typicalCurrency: 'INR',
  },
  kitchen_home: {
    key: 'kitchen_home',
    label: 'Kitchen Appliances & Cookware',
    category: 'kitchen_home',
    typicalMsrp: 2999,
    minExpectedPrice: 799,
    typicalCurrency: 'INR',
  },
  furniture_decor: {
    key: 'furniture_decor',
    label: 'Furniture & Home Decor',
    category: 'furniture_decor',
    typicalMsrp: 5500,
    minExpectedPrice: 1200,
    typicalCurrency: 'INR',
  },
  toys_games: {
    key: 'toys_games',
    label: 'Toys, Board Games & Collectibles',
    category: 'toys_games',
    typicalMsrp: 1299,
    minExpectedPrice: 299,
    typicalCurrency: 'INR',
  },
  books_stationery: {
    key: 'books_stationery',
    label: 'Books, Study Guides & Stationery',
    category: 'books_stationery',
    typicalMsrp: 499,
    minExpectedPrice: 120,
    typicalCurrency: 'INR',
  },
  sports_fitness: {
    key: 'sports_fitness',
    label: 'Sports Equipment & Fitness Gear',
    category: 'sports_fitness',
    typicalMsrp: 1999,
    minExpectedPrice: 450,
    typicalCurrency: 'INR',
  },
  grocery_packaged: {
    key: 'grocery_packaged',
    label: 'Packaged Food & Daily Groceries',
    category: 'grocery_packaged',
    typicalMsrp: 350,
    minExpectedPrice: 90,
    typicalCurrency: 'INR',
  },
  jewelry: {
    key: 'jewelry',
    label: 'Fine Jewelry & Luxury Accessories',
    category: 'jewelry',
    typicalMsrp: 6500,
    minExpectedPrice: 1500,
    typicalCurrency: 'INR',
  },
  unbranded_general: {
    key: 'unbranded_general',
    label: 'Everyday Unbranded Household Merchandise',
    category: 'unbranded_general',
    typicalMsrp: 399,
    minExpectedPrice: 99,
    typicalCurrency: 'INR',
  },
  other: {
    key: 'other',
    label: 'General Consumer Merchandise',
    category: 'other',
    typicalMsrp: 1200,
    minExpectedPrice: 250,
    typicalCurrency: 'INR',
  },
};

export const BRAND_MSRP_CATALOG: BenchmarkEntry[] = [
  // Everyday Products & Drinkware
  { key: 'milton', label: 'Milton Thermosteel Water Bottle (1000ml)', category: 'water_bottle', typicalMsrp: 999, minExpectedPrice: 650, typicalCurrency: 'INR' },
  { key: 'cello', label: 'Cello Stainless Steel Flask', category: 'water_bottle', typicalMsrp: 750, minExpectedPrice: 480, typicalCurrency: 'INR' },
  { key: 'hydro flask', label: 'Hydro Flask 32oz Insulated Bottle', category: 'water_bottle', typicalMsrp: 3500, minExpectedPrice: 2400, typicalCurrency: 'INR' },
  { key: 'stanley', label: 'Stanley Quencher Tumbler 40oz', category: 'water_bottle', typicalMsrp: 4200, minExpectedPrice: 2800, typicalCurrency: 'INR' },

  // Smartphones
  { key: 'apple iphone', label: 'Apple iPhone 15 / 15 Pro', category: 'smartphone', typicalMsrp: 129900, minExpectedPrice: 79900, typicalCurrency: 'INR' },
  { key: 'iphone', label: 'Apple iPhone Flagship Series', category: 'smartphone', typicalMsrp: 79900, minExpectedPrice: 49900, typicalCurrency: 'INR' },
  { key: 'samsung galaxy', label: 'Samsung Galaxy S24 / Ultra', category: 'smartphone', typicalMsrp: 99999, minExpectedPrice: 59999, typicalCurrency: 'INR' },
  { key: 'oneplus', label: 'OnePlus Flagship Series', category: 'smartphone', typicalMsrp: 54999, minExpectedPrice: 34999, typicalCurrency: 'INR' },
  { key: 'xiaomi', label: 'Xiaomi / Redmi Note Series', category: 'smartphone', typicalMsrp: 18999, minExpectedPrice: 11999, typicalCurrency: 'INR' },

  // Chargers, Adapters & Cables
  { key: 'apple 20w', label: 'Apple 20W USB-C Power Adapter', category: 'charger_cable', typicalMsrp: 1900, minExpectedPrice: 1400, typicalCurrency: 'INR' },
  { key: 'anker', label: 'Anker Nano 30W Fast Charger', category: 'charger_cable', typicalMsrp: 1999, minExpectedPrice: 1299, typicalCurrency: 'INR' },
  { key: 'boat charger', label: 'boAt 20W Quick Charge Adapter', category: 'charger_cable', typicalMsrp: 699, minExpectedPrice: 349, typicalCurrency: 'INR' },

  // Audio & Headphones
  { key: 'airpods max', label: 'Apple AirPods Max Wireless ANC', category: 'audio', typicalMsrp: 59900, minExpectedPrice: 39900, typicalCurrency: 'INR' },
  { key: 'airpods pro', label: 'Apple AirPods Pro 2 USB-C', category: 'audio', typicalMsrp: 24900, minExpectedPrice: 17900, typicalCurrency: 'INR' },
  { key: 'sony wh-1000xm5', label: 'Sony WH-1000XM5 Noise Cancelling', category: 'audio', typicalMsrp: 29990, minExpectedPrice: 21990, typicalCurrency: 'INR' },
  { key: 'boat', label: 'boAt Rockerz / Airdopes Earbuds', category: 'audio', typicalMsrp: 1999, minExpectedPrice: 899, typicalCurrency: 'INR' },
  { key: 'aurora', label: 'Aurora Studio ANC Wireless', category: 'audio', typicalMsrp: 29900, minExpectedPrice: 19500, typicalCurrency: 'INR' },
  { key: 'bose', label: 'Bose QuietComfort Ultra Headphones', category: 'audio', typicalMsrp: 35900, minExpectedPrice: 25900, typicalCurrency: 'INR' },

  // Watches
  { key: 'tag heuer', label: 'TAG Heuer Carrera Chronograph', category: 'watches', typicalMsrp: 450000, minExpectedPrice: 250000, typicalCurrency: 'INR' },
  { key: 'rolex', label: 'Rolex Submariner Date / Oyster', category: 'watches', typicalMsrp: 850000, minExpectedPrice: 550000, typicalCurrency: 'INR' },
  { key: 'casio', label: 'Casio G-Shock Tough Solar', category: 'watches', typicalMsrp: 8995, minExpectedPrice: 4995, typicalCurrency: 'INR' },
  { key: 'titan', label: 'Titan Mechanical / Edge Watch', category: 'watches', typicalMsrp: 12995, minExpectedPrice: 4995, typicalCurrency: 'INR' },
  { key: 'fastrack', label: 'Fastrack Sporty Analog/Digital', category: 'watches', typicalMsrp: 2495, minExpectedPrice: 995, typicalCurrency: 'INR' },
  { key: 'seiko', label: 'Seiko 5 Sports Automatic Watch', category: 'watches', typicalMsrp: 28000, minExpectedPrice: 18000, typicalCurrency: 'INR' },

  // Footwear & Sneakers
  { key: 'jordan', label: 'Nike Air Jordan 1 Retro High OG', category: 'footwear', typicalMsrp: 16995, minExpectedPrice: 11995, typicalCurrency: 'INR' },
  { key: 'nike', label: 'Nike Air Force 1 / Dunk Low', category: 'footwear', typicalMsrp: 9695, minExpectedPrice: 5495, typicalCurrency: 'INR' },
  { key: 'adidas', label: 'Adidas Originals Samba OG', category: 'footwear', typicalMsrp: 10999, minExpectedPrice: 6999, typicalCurrency: 'INR' },
  { key: 'puma', label: 'Puma Palermo / RS-X Sneaker', category: 'footwear', typicalMsrp: 6999, minExpectedPrice: 2999, typicalCurrency: 'INR' },
  { key: 'asian', label: 'Asian Men Running Shoes', category: 'footwear', typicalMsrp: 999, minExpectedPrice: 499, typicalCurrency: 'INR' },
  { key: 'campus', label: 'Campus Mens Athletic Sneaker', category: 'footwear', typicalMsrp: 1699, minExpectedPrice: 899, typicalCurrency: 'INR' },

  // Apparel & Clothing
  { key: 'supreme', label: 'Supreme Box Logo Pullover Hoodie', category: 'apparel', typicalMsrp: 28000, minExpectedPrice: 15000, typicalCurrency: 'INR' },
  { key: 'balenciaga', label: 'Balenciaga Oversized T-Shirt', category: 'apparel', typicalMsrp: 48000, minExpectedPrice: 22000, typicalCurrency: 'INR' },
  { key: 'ralph lauren', label: 'Polo Ralph Lauren Classic Polo', category: 'apparel', typicalMsrp: 9900, minExpectedPrice: 5400, typicalCurrency: 'INR' },
  { key: 'levi', label: "Levi's Cotton T-Shirt / Casual Top", category: 'apparel', typicalMsrp: 999, minExpectedPrice: 299, typicalCurrency: 'INR' },
  { key: 'levis', label: "Levi's Cotton Round Neck T-Shirt", category: 'apparel', typicalMsrp: 999, minExpectedPrice: 299, typicalCurrency: 'INR' },
  { key: 'levi jeans', label: "Levi's 501 Original Fit Jeans", category: 'apparel', typicalMsrp: 3999, minExpectedPrice: 1999, typicalCurrency: 'INR' },
  { key: 'zara', label: 'Zara Tailored Jacket / Shirt', category: 'apparel', typicalMsrp: 3990, minExpectedPrice: 1790, typicalCurrency: 'INR' },
  { key: 'h&m', label: 'H&M Basic Cotton T-Shirt', category: 'apparel', typicalMsrp: 799, minExpectedPrice: 299, typicalCurrency: 'INR' },
  { key: 'uniqlo', label: 'Uniqlo AIRism/LifeWear T-Shirt', category: 'apparel', typicalMsrp: 1490, minExpectedPrice: 790, typicalCurrency: 'INR' },
  { key: 'gap', label: 'Gap Classic Logo T-Shirt', category: 'apparel', typicalMsrp: 1999, minExpectedPrice: 799, typicalCurrency: 'INR' },
  { key: 'allen solly', label: 'Allen Solly Men Formal Shirt', category: 'apparel', typicalMsrp: 1899, minExpectedPrice: 699, typicalCurrency: 'INR' },
  { key: 'peter england', label: 'Peter England Cotton Shirt', category: 'apparel', typicalMsrp: 1599, minExpectedPrice: 599, typicalCurrency: 'INR' },
  { key: 'van heusen', label: 'Van Heusen Smart Casual Shirt', category: 'apparel', typicalMsrp: 1799, minExpectedPrice: 699, typicalCurrency: 'INR' },

  // Handbags & Leather Goods
  { key: 'maison atelier', label: 'Maison Atelier Quilted Calfskin Bag', category: 'handbags', typicalMsrp: 250000, minExpectedPrice: 140000, typicalCurrency: 'INR' },
  { key: 'louis vuitton', label: 'Louis Vuitton Neverfull MM', category: 'handbags', typicalMsrp: 185000, minExpectedPrice: 110000, typicalCurrency: 'INR' },
  { key: 'skybags', label: 'Skybags Polycarbonate Trolley Bag', category: 'handbags', typicalMsrp: 4999, minExpectedPrice: 1999, typicalCurrency: 'INR' },
  { key: 'wildcraft', label: 'Wildcraft Ergonomic Backpack', category: 'handbags', typicalMsrp: 2499, minExpectedPrice: 1199, typicalCurrency: 'INR' },

  // Fragrances
  { key: 'creed', label: 'Creed Aventus 100ml Eau De Parfum', category: 'fragrance', typicalMsrp: 38000, minExpectedPrice: 24000, typicalCurrency: 'INR' },
  { key: 'dior sauvage', label: 'Dior Sauvage Eau De Parfum 100ml', category: 'fragrance', typicalMsrp: 12500, minExpectedPrice: 8500, typicalCurrency: 'INR' },
  { key: 'tom ford', label: 'Tom Ford Tobacco Vanille 50ml', category: 'fragrance', typicalMsrp: 22500, minExpectedPrice: 14500, typicalCurrency: 'INR' },

  // Kitchen & Home Appliances
  { key: 'prestige', label: 'Prestige 3-Jar Mixer Grinder 750W', category: 'kitchen_home', typicalMsrp: 3895, minExpectedPrice: 2195, typicalCurrency: 'INR' },
  { key: 'bajaj', label: 'Bajaj Rex Mixer Grinder 500W', category: 'kitchen_home', typicalMsrp: 2899, minExpectedPrice: 1799, typicalCurrency: 'INR' },
  { key: 'philips', label: 'Philips Air Fryer Digital 4.1L', category: 'kitchen_home', typicalMsrp: 9995, minExpectedPrice: 5995, typicalCurrency: 'INR' },
];

export const KEYWORD_RISK_RULES: KeywordRule[] = [
  // Critical Counterfeit Shorthand
  {
    phrase: 'first copy',
    category: 'Counterfeit Admission',
    severity: 'critical',
    weight: 42,
    description: 'Explicit admission of counterfeit reproduction widely used on informal marketplaces.',
  },
  {
    phrase: 'master copy',
    category: 'Counterfeit Admission',
    severity: 'critical',
    weight: 40,
    description: 'Indian marketplace terminology denoting an unauthorized duplicate copy.',
  },
  {
    phrase: '1:1',
    category: 'Replica Terminology',
    severity: 'critical',
    weight: 36,
    description: 'Counterfeit shorthand claiming exact physical replication of brand dimensions.',
  },
  {
    phrase: 'superclone',
    category: 'Replica Terminology',
    severity: 'critical',
    weight: 38,
    description: 'High-grade counterfeit classification used in grey-market luxury goods.',
  },
  {
    phrase: 'aaa+',
    category: 'Replica Terminology',
    severity: 'critical',
    weight: 34,
    description: 'Common replica grading tag signifying unauthorized clone manufacture.',
  },
  {
    phrase: 'mirror quality',
    category: 'Replica Terminology',
    severity: 'critical',
    weight: 32,
    description: 'Euphemism for counterfeit merchandise designed to mimic exterior aesthetics.',
  },
  {
    phrase: 'replica',
    category: 'Replica Terminology',
    severity: 'critical',
    weight: 38,
    description: 'Direct disclosure of unauthorized imitation goods.',
  },
  {
    phrase: 'duplicate',
    category: 'Replica Terminology',
    severity: 'critical',
    weight: 36,
    description: 'Disclosure that the item is a non-original copy.',
  },
  {
    phrase: 'dupe',
    category: 'Replica Terminology',
    severity: 'warning',
    weight: 20,
    description: 'Social commerce term indicating an imitation substitute.',
  },
  {
    phrase: 'import quality',
    category: 'Misleading Claim',
    severity: 'warning',
    weight: 22,
    description: 'Frequent buzzword used by unauthorized sellers to disguise domestic replica copies.',
  },
  {
    phrase: '100% original guaranteed',
    category: 'Unverified Claim',
    severity: 'warning',
    weight: 18,
    description: 'Aggressive over-promising frequently placed by unauthorized sellers without brand authorization.',
  },

  // Evasion & Supply Chain Pretexts
  {
    phrase: 'surplus stock',
    category: 'Supply Chain Evasion',
    severity: 'warning',
    weight: 24,
    description: 'Fabricated inventory surplus narrative to justify deep discounts.',
  },
  {
    phrase: 'customs clearance',
    category: 'Supply Chain Evasion',
    severity: 'warning',
    weight: 22,
    description: 'Classic scam pretext attributing unrealistic pricing to seized port goods.',
  },
  {
    phrase: 'factory direct',
    category: 'Supply Chain Evasion',
    severity: 'warning',
    weight: 16,
    description: 'Claim of direct brand assembly line supply without legitimate distribution documentation.',
  },

  // Off-Platform Bypass & Policy Risks
  {
    phrase: 'whatsapp',
    category: 'Platform Bypass',
    severity: 'critical',
    weight: 28,
    description: 'Directs consumer off-platform to avoid buyer protection and counterfeit liability.',
  },
  {
    phrase: 'dm to order',
    category: 'Platform Bypass',
    severity: 'warning',
    weight: 20,
    description: 'Direct message payment solicitation circumventing platform payment escrow.',
  },
  {
    phrase: 'no return',
    category: 'Buyer Protection Risk',
    severity: 'warning',
    weight: 18,
    description: 'Strict refusal of returns leaves buyer with zero recourse on fake deliveries.',
  },
  {
    phrase: 'no returns',
    category: 'Buyer Protection Risk',
    severity: 'warning',
    weight: 18,
    description: 'No refund policy preventing return of misdescribed or counterfeit stock.',
  },
  {
    phrase: 'serial removed',
    category: 'Tampering Signal',
    severity: 'critical',
    weight: 32,
    description: 'Tampered batch or serial number prevents brand warranty validation.',
  },

  // Positive Authenticity Signals
  {
    phrase: 'authorized seller',
    category: 'Provenance Signal',
    severity: 'positive',
    weight: -16,
    description: 'Affiliation with brand official channel distribution.',
  },
  {
    phrase: 'brand warranty',
    category: 'Provenance Signal',
    severity: 'positive',
    weight: -18,
    description: 'Includes manufacturer warranty card honored by official service centers.',
  },
  {
    phrase: 'gst invoice',
    category: 'Tax & Invoicing',
    severity: 'positive',
    weight: -14,
    description: 'Formal tax invoice with registered business GSTIN verification.',
  },
  {
    phrase: '7 days replacement',
    category: 'Buyer Protection',
    severity: 'positive',
    weight: -12,
    description: 'Return policy guaranteed through standard platform protection.',
  },
  {
    phrase: 'f-assured',
    category: 'Platform Verification',
    severity: 'positive',
    weight: -15,
    description: 'Flipkart warehouse quality and authenticity fulfillment badge.',
  },
  {
    phrase: 'amazon fulfilled',
    category: 'Platform Verification',
    severity: 'positive',
    weight: -15,
    description: 'Amazon inventory storage and fulfillment guarantee.',
  },
];

export function resolveBenchmarkMsrp(
  brand: string,
  category: ProductCategory,
  userMsrp?: number,
  currency = 'INR'
): { benchmarkMsrp: number; benchmarkSource: string; effectiveCurrency: string } {
  // 1. User-provided MSRP has highest priority
  if (typeof userMsrp === 'number' && Number.isFinite(userMsrp) && userMsrp > 0) {
    return {
      benchmarkMsrp: Math.round(userMsrp * 100) / 100,
      benchmarkSource: 'User-specified reference benchmark',
      effectiveCurrency: currency,
    };
  }

  // 2. Specific brand matching in catalog
  const normalizedBrand = brand.trim().toLowerCase();
  if (normalizedBrand && normalizedBrand !== 'unbranded' && normalizedBrand !== 'generic') {
    const matched = BRAND_MSRP_CATALOG.find(
      (entry) =>
        entry.key === normalizedBrand ||
        normalizedBrand.includes(entry.key) ||
        entry.key.includes(normalizedBrand)
    );
    if (matched) {
      let targetMsrp = matched.typicalMsrp;
      if (currency === 'USD' && matched.typicalCurrency === 'INR') {
        targetMsrp = Math.round(targetMsrp / USD_TO_INR);
      } else if (currency === 'INR' && matched.typicalCurrency === 'USD') {
        targetMsrp = Math.round(targetMsrp * USD_TO_INR);
      }
      return {
        benchmarkMsrp: targetMsrp,
        benchmarkSource: `Brand catalog benchmark (${matched.label})`,
        effectiveCurrency: currency,
      };
    }
  }

  // 3. Category baseline fallback
  const effCategory = category === 'auto_detect' ? 'other' : category;
  const categoryEntry = CATEGORY_BENCHMARKS[effCategory] || CATEGORY_BENCHMARKS.other;
  let catMsrp = categoryEntry.typicalMsrp;
  if (currency === 'USD' && categoryEntry.typicalCurrency === 'INR') {
    catMsrp = Math.round(catMsrp / USD_TO_INR);
  } else if (currency === 'INR' && categoryEntry.typicalCurrency === 'USD') {
    catMsrp = Math.round(catMsrp * USD_TO_INR);
  }

  return {
    benchmarkMsrp: catMsrp,
    benchmarkSource: `Category baseline (${categoryEntry.label})`,
    effectiveCurrency: currency,
  };
}

export function evaluatePriceRisk(
  listedPrice: number,
  brand: string,
  category: ProductCategory,
  userMsrp?: number,
  currency = 'INR',
  isUnbranded = false,
  marketplace = ''
): PriceAnalysis {
  const { benchmarkMsrp, benchmarkSource } = resolveBenchmarkMsrp(
    brand,
    category,
    userMsrp,
    currency
  );
  const safeListed = Math.max(0.01, listedPrice);
  const rawDiscountPct = ((benchmarkMsrp - safeListed) / benchmarkMsrp) * 100;
  const discountPercent = Math.round(rawDiscountPct * 10) / 10;

  const isGeneric = isUnbranded || brand.trim().toLowerCase() === 'unbranded';

  // Verified Indian marketplaces routinely run 40-70% promotional sales on genuine products.
  // Scoring deep discounts as high-risk on Myntra/Amazon/Flipkart/Ajio causes false positives.
  const lowerMarket = marketplace.toLowerCase();
  const isVerifiedMarketplace =
    lowerMarket.includes('myntra') ||
    lowerMarket.includes('amazon') ||
    lowerMarket.includes('flipkart') ||
    lowerMarket.includes('ajio') ||
    lowerMarket.includes('tata cliq') ||
    lowerMarket.includes('nykaa') ||
    lowerMarket.includes('meesho');

  // If user provided their own MSRP (e.g. copied from product page MRP), treat it as the
  // authoritative benchmark — do NOT re-score as extreme anomaly.
  const userProvidedMsrp = userMsrp !== undefined && userMsrp !== null && Number.isFinite(Number(userMsrp)) && Number(userMsrp) > 0;

  let priceRiskScore = 0;
  let anomalyTier: PriceAnalysis['anomalyTier'] = 'normal';
  let explanation = '';

  const symbol = currency === 'INR' ? '₹' : currency === 'USD' ? '$' : `${currency} `;

  if (isGeneric) {
    // Everyday unbranded products (water bottles, basic t-shirts) naturally cost less
    if (safeListed >= 20) {
      priceRiskScore = 8;
      anomalyTier = 'unbranded_fair';
      explanation = `Priced at ${symbol}${safeListed.toLocaleString()} as an unbranded/utility product. Price reflects standard direct-to-consumer non-luxury manufacturing economics.`;
    } else {
      priceRiskScore = 35;
      anomalyTier = 'steep_discount';
      explanation = `Extremely low price of ${symbol}${safeListed.toLocaleString()} may reflect substandard or non-functional materials.`;
    }
  } else if (discountPercent >= 75) {
    if (isVerifiedMarketplace) {
      // On verified platforms, even 75%+ off can be a genuine end-of-season sale
      priceRiskScore = Math.min(45, Math.round(30 + (discountPercent - 75) * 0.5));
      anomalyTier = 'steep_discount';
      explanation = `Listed at ${discountPercent.toFixed(1)}% below MRP (${symbol}${benchmarkMsrp.toLocaleString()}) on ${marketplace}. ${marketplace} frequently runs deep promotional sales on genuine branded apparel. Verify via seller's official brand authorization.`;
    } else {
      priceRiskScore = Math.min(100, Math.round(82 + (discountPercent - 75) * 0.72));
      anomalyTier = 'extreme_anomaly';
      explanation = `Listed at ${discountPercent.toFixed(1)}% below benchmark MSRP (${symbol}${benchmarkMsrp.toLocaleString()}). Extreme underpricing on branded goods is a primary statistical hallmark of counterfeit copies.`;
    }
  } else if (discountPercent >= 50) {
    if (isVerifiedMarketplace) {
      // 50-75% off on Myntra/Amazon for apparel/footwear is routine during sales
      priceRiskScore = Math.round(15 + ((discountPercent - 50) / 25) * 15);
      anomalyTier = userProvidedMsrp ? 'normal' : 'steep_discount';
      explanation = `Listed at ${discountPercent.toFixed(1)}% below MRP (${symbol}${benchmarkMsrp.toLocaleString()}). Promotional discounts of this magnitude are common on ${marketplace} for genuine branded products during sale events.`;
    } else {
      priceRiskScore = Math.round(52 + ((discountPercent - 50) / 25) * 30);
      anomalyTier = 'steep_discount';
      explanation = `Listed at ${discountPercent.toFixed(1)}% below benchmark MSRP (${symbol}${benchmarkMsrp.toLocaleString()}). Markdown substantially exceeds authorized brand promotional discounts.`;
    }
  } else if (discountPercent >= 25) {
    priceRiskScore = Math.round(isVerifiedMarketplace ? 10 : 18 + ((discountPercent - 25) / 25) * 34);
    anomalyTier = 'steep_discount';
    explanation = `Moderate discount of ${discountPercent.toFixed(1)}% below benchmark MSRP (${symbol}${benchmarkMsrp.toLocaleString()}), typical of competitive secondary resale.`;
  } else if (discountPercent >= -15) {
    priceRiskScore = Math.max(4, Math.round(Math.max(0, discountPercent) * 0.7));
    anomalyTier = 'normal';
    explanation = `Price aligns with expected retail pricing (${symbol}${benchmarkMsrp.toLocaleString()} benchmark).`;
  } else {
    priceRiskScore = 15;
    anomalyTier = 'premium_markup';
    explanation = `Listed ${Math.abs(discountPercent).toFixed(1)}% above reference MSRP (${symbol}${benchmarkMsrp.toLocaleString()}), consistent with collector or limited-edition resale.`;
  }

  return {
    listedPrice: Math.round(safeListed * 100) / 100,
    benchmarkMsrp,
    benchmarkSource,
    currency,
    discountPercent,
    priceRiskScore,
    anomalyTier,
    explanation,
  };
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function extractContextSnippet(fullText: string, index: number, length: number): string {
  const start = Math.max(0, index - 24);
  const end = Math.min(fullText.length, index + length + 24);
  const prefix = start > 0 ? '...' : '';
  const suffix = end < fullText.length ? '...' : '';
  return `${prefix}${fullText.slice(start, end).trim()}${suffix}`;
}

export function evaluateKeywordRisk(
  title: string,
  description: string,
  sellerName = ''
): KeywordAnalysis {
  const combined = `${title} \n ${description} \n ${sellerName}`.trim();
  const riskMatches: KeywordMatch[] = [];
  const positiveSignals: KeywordMatch[] = [];

  let rawRisk = 0;

  for (const rule of KEYWORD_RISK_RULES) {
    const pattern = new RegExp(`(^|[^a-z0-9])${escapeRegExp(rule.phrase)}([^a-z0-9]|$)`, 'i');
    const match = pattern.exec(combined);
    if (match) {
      const matchStart = match.index + match[1].length;
      const snippet = extractContextSnippet(combined, matchStart, rule.phrase.length);
      const item: KeywordMatch = {
        phrase: rule.phrase,
        category: rule.category,
        severity: rule.severity,
        weight: rule.weight,
        context: snippet,
      };
      if (rule.severity === 'positive') {
        positiveSignals.push(item);
      } else {
        riskMatches.push(item);
      }
      rawRisk += rule.weight;
    }
  }

  const keywordRiskScore = Math.max(0, Math.min(100, Math.round(rawRisk)));

  let explanation = '';
  if (riskMatches.length === 0 && positiveSignals.length === 0) {
    explanation = 'No high-risk replica keywords or explicit provenance verification phrases detected in listing copy.';
  } else if (riskMatches.length > 0) {
    const criticalCount = riskMatches.filter((m) => m.severity === 'critical').length;
    explanation = `Detected ${riskMatches.length} risk keyword match${riskMatches.length > 1 ? 'es' : ''} (${criticalCount} critical flag${criticalCount > 1 ? 's' : ''}) contributing to listing deception risk.`;
  } else {
    explanation = `Detected ${positiveSignals.length} positive provenance/warranty signal${positiveSignals.length > 1 ? 's' : ''} with zero counterfeit keyword matches.`;
  }

  return {
    keywordRiskScore,
    riskMatches,
    positiveSignals,
    explanation,
  };
}

export function evaluateSellerRisk(
  sellerName = '',
  sellerRating?: number,
  marketplace = '',
  returnPolicy = ''
): SellerRiskAnalysis {
  const flags: string[] = [];
  const positiveSignals: string[] = [];
  let riskScore = 20; // baseline neutral

  const lowerSeller = sellerName.toLowerCase();
  const lowerMarket = marketplace.toLowerCase();
  const lowerReturn = returnPolicy.toLowerCase();

  // 1. Seller handle analysis
  if (!sellerName || lowerSeller.includes('unspecified') || lowerSeller.includes('anonymous')) {
    flags.push('Unidentified or anonymous seller');
    riskScore += 25;
  } else if (
    lowerSeller.includes('direct_official') ||
    lowerSeller.includes('official store') ||
    lowerSeller.includes('authorized')
  ) {
    positiveSignals.push('Official brand distribution handle');
    riskScore -= 20;
  } else if (
    lowerSeller.includes('clone') ||
    lowerSeller.includes('replica') ||
    lowerSeller.includes('lot88') ||
    lowerSeller.includes('factory_deals')
  ) {
    flags.push('High-risk seller handle containing replica or liquidation terminology');
    riskScore += 45;
  }

  // 2. Seller rating evaluation
  if (typeof sellerRating === 'number' && Number.isFinite(sellerRating)) {
    if (sellerRating < 3.2) {
      flags.push(`Extremely low seller rating (${sellerRating.toFixed(1)}/5 stars)`);
      riskScore += 40;
    } else if (sellerRating < 3.8) {
      flags.push(`Substandard seller rating (${sellerRating.toFixed(1)}/5 stars)`);
      riskScore += 20;
    } else if (sellerRating >= 4.4) {
      positiveSignals.push(`Strong seller rating (${sellerRating.toFixed(1)}/5 stars)`);
      riskScore -= 15;
    }
  } else {
    // On verified marketplaces, missing seller rating is not a concern — platform has its own vetting
    if (
      lowerMarket.includes('amazon') ||
      lowerMarket.includes('flipkart') ||
      lowerMarket.includes('myntra') ||
      lowerMarket.includes('ajio') ||
      lowerMarket.includes('tata cliq') ||
      lowerMarket.includes('nykaa')
    ) {
      positiveSignals.push('Platform-verified seller on established marketplace');
      riskScore -= 5;
    } else {
      flags.push('Seller rating and review history unavailable');
      riskScore += 10;
    }
  }

  // 3. Return policy & buyer protection
  if (lowerReturn.includes('no return') || lowerReturn.includes('no refund') || lowerReturn.includes('non-returnable')) {
    flags.push('No-return policy: buyer bears 100% loss risk if counterfeit');
    riskScore += 30;
  } else if (
    lowerReturn.includes('7 days') ||
    lowerReturn.includes('10 days') ||
    lowerReturn.includes('14 days') ||
    lowerReturn.includes('returnable') ||
    lowerReturn.includes('replacement')
  ) {
    positiveSignals.push('Standard consumer return window guaranteed');
    riskScore -= 15;
  }

  // 4. Marketplace escrow evaluation — verified Indian platforms get strong trust boost
  if (
    lowerMarket.includes('myntra') ||
    lowerMarket.includes('ajio') ||
    lowerMarket.includes('tata cliq') ||
    lowerMarket.includes('nykaa')
  ) {
    positiveSignals.push(`${marketplace} is a curated fashion marketplace with brand authentication programs`);
    riskScore -= 20;
  } else if (lowerMarket.includes('amazon') || lowerMarket.includes('flipkart')) {
    positiveSignals.push(`${marketplace} escrow & delivery buyer protection applies`);
    riskScore -= 15;
  } else if (lowerMarket.includes('meesho') || lowerMarket.includes('snapdeal')) {
    positiveSignals.push(`${marketplace} basic buyer protection applies`);
    riskScore -= 5;
  } else if (lowerMarket.includes('whatsapp') || lowerMarket.includes('direct') || lowerMarket.includes('telegram')) {
    flags.push('Off-platform unescrowed transaction channel');
    riskScore += 50;
  }

  riskScore = Math.max(5, Math.min(95, riskScore));

  let sellerTier: SellerRiskAnalysis['sellerTier'] = 'standard_reputable';
  if (riskScore >= 70) {
    sellerTier = 'high_risk_bypass';
  } else if (riskScore >= 45) {
    sellerTier = 'unverified_new';
  } else if (riskScore <= 20 && positiveSignals.length >= 2) {
    sellerTier = 'verified_official';
  }

  let explanation = '';
  if (flags.length === 0) {
    explanation = `Seller profile (${sellerName || 'Marketplace Seller'}) exhibits standard reputation signals with verified buyer protection.`;
  } else {
    explanation = `Detected ${flags.length} seller risk factor${flags.length > 1 ? 's' : ''}: ${flags.join('; ')}.`;
  }

  return {
    sellerRiskScore: riskScore,
    sellerTier,
    sellerName: sellerName || 'Independent Seller',
    sellerRating,
    marketplace: marketplace || 'Direct Listing',
    returnPolicy: returnPolicy || 'Standard Platform Policy',
    riskFlags: flags,
    positiveSignals,
    explanation,
  };
}

export function normalizeWeights(weights?: Partial<FusionWeights>): FusionWeights {
  const c = typeof weights?.crossModal === 'number' && weights.crossModal >= 0 ? weights.crossModal : DEFAULT_FUSION_WEIGHTS.crossModal;
  const p = typeof weights?.price === 'number' && weights.price >= 0 ? weights.price : DEFAULT_FUSION_WEIGHTS.price;
  const k = typeof weights?.keyword === 'number' && weights.keyword >= 0 ? weights.keyword : DEFAULT_FUSION_WEIGHTS.keyword;
  const s = typeof weights?.seller === 'number' && weights.seller >= 0 ? weights.seller : DEFAULT_FUSION_WEIGHTS.seller;
  const sum = c + p + k + s;
  if (sum <= 0) {
    return { ...DEFAULT_FUSION_WEIGHTS };
  }
  return {
    crossModal: Math.round((c / sum) * 1000) / 1000,
    price: Math.round((p / sum) * 1000) / 1000,
    keyword: Math.round((k / sum) * 1000) / 1000,
    seller: Math.round((s / sum) * 1000) / 1000,
  };
}

export function computeCompositeAssessment(
  crossModal: CrossModalAnalysis,
  priceAnalysis: PriceAnalysis,
  keywordAnalysis: KeywordAnalysis,
  sellerAnalysis: SellerRiskAnalysis,
  weights?: Partial<FusionWeights>
): {
  compositeRiskScore: number;
  authenticityConfidence: number;
  riskLevel: RiskLevel;
  verdictLabel: string;
  weightsUsed: FusionWeights;
} {
  const w = normalizeWeights(weights);

  // Severe mismatch override: if photograph depicts completely wrong item, risk cannot be low
  let effectiveCrossModalRisk = crossModal.mismatchRiskScore;
  if (!crossModal.imageTextConsistent) {
    effectiveCrossModalRisk = Math.max(82, crossModal.mismatchRiskScore);
  }

  const rawScore =
    effectiveCrossModalRisk * w.crossModal +
    priceAnalysis.priceRiskScore * w.price +
    keywordAnalysis.keywordRiskScore * w.keyword +
    sellerAnalysis.sellerRiskScore * w.seller;

  const compositeRiskScore = Math.max(0, Math.min(100, Math.round(rawScore)));
  const authenticityConfidence = Math.max(0, Math.min(100, 100 - compositeRiskScore));

  let riskLevel: RiskLevel = 'low';
  let verdictLabel = 'Low Risk — Verified Listing Consistency';

  if (!crossModal.imageTextConsistent) {
    riskLevel = 'high';
    verdictLabel = 'High Risk — Cross-Modal Deception Mismatch';
  } else if (compositeRiskScore >= 61) {
    riskLevel = 'high';
    verdictLabel = 'High Risk — Counterfeit / Suspicious Listing';
  } else if (compositeRiskScore >= 31) {
    riskLevel = 'moderate';
    verdictLabel = 'Moderate Risk — Exercise Caution / Secondary Review';
  }

  return {
    compositeRiskScore,
    authenticityConfidence,
    riskLevel,
    verdictLabel,
    weightsUsed: w,
  };
}
