import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import express, { Request, Response } from 'express';
import JSZip from 'jszip';
import { createServer as createViteServer } from 'vite';
import type { AnalysisRequest, AnalysisResult, ProductCategory } from './src/shared/types.ts';
import {
  BRAND_MSRP_CATALOG,
  CATEGORY_BENCHMARKS,
  DEFAULT_FUSION_WEIGHTS,
  KEYWORD_RISK_RULES,
  computeCompositeAssessment,
  evaluateKeywordRisk,
  evaluatePriceRisk,
  evaluateSellerRisk,
  resolveBenchmarkMsrp,
} from './server/riskEngine.ts';
import { autoDetectCategory, getClipPipeline, runCrossModalClipAnalysis } from './server/clipAnalyzer.ts';
import { extractProductFromUrl } from './server/urlExtractor.ts';

const PORT = 3000;
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const SAMPLE_IMAGES_DIR = path.resolve(process.cwd(), 'src', 'assets', 'images');
const ALLOWED_SAMPLE_FILENAMES = new Set([
  'sample_water_bottle.jpg',
  'sample_iphone_titanium.jpg',
  'sample_usb_charger.jpg',
  'sample_luxury_watch_1795285019117.jpg',
  'sample_designer_sneakers_1795285019648.jpg',
  'sample_wireless_headphones_1795285019154.jpg',
  'sample_leather_handbag_1795285019544.jpg',
]);

const DATA_DIR = path.resolve(process.cwd(), 'data');
const HISTORY_FILE = path.resolve(DATA_DIR, 'inspections.json');
const MAX_HISTORY_ITEMS = 100;
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

function getLocalIpAddress(): string {
  try {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
      for (const iface of interfaces[name] || []) {
        if (iface.family === 'IPv4' && !iface.internal) {
          return iface.address;
        }
      }
    }
  } catch {
    // Fallback quietly
  }
  return 'localhost';
}

function loadHistory(): AnalysisResult[] {
  try {
    if (!fs.existsSync(HISTORY_FILE)) {
      return [];
    }
    const raw = fs.readFileSync(HISTORY_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AnalysisResult[]) : [];
  } catch {
    return [];
  }
}

function saveHistory(items: AnalysisResult[]): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(HISTORY_FILE, JSON.stringify(items.slice(0, MAX_HISTORY_ITEMS), null, 2), 'utf-8');
  } catch (err) {
    console.warn('Unable to persist inspection history:', err instanceof Error ? err.message : err);
  }
}

let inspectionHistory: AnalysisResult[] = loadHistory();

function resolveSampleImage(samplePath: string): { buffer: Buffer; mimeType: string; publicPath: string } {
  const filename = path.basename(samplePath);
  if (!ALLOWED_SAMPLE_FILENAMES.has(filename)) {
    throw new Error(`Requested sample image (${filename}) is not in the allowed sample catalog.`);
  }
  const resolved = path.resolve(SAMPLE_IMAGES_DIR, filename);
  if (!resolved.startsWith(SAMPLE_IMAGES_DIR + path.sep)) {
    throw new Error('Invalid sample image path.');
  }
  if (!fs.existsSync(resolved)) {
    throw new Error(`Sample image asset not found on disk: ${filename}`);
  }
  const buffer = fs.readFileSync(resolved);
  return {
    buffer,
    mimeType: 'image/jpeg',
    publicPath: `/src/assets/images/${filename}`,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  // Pre-warm local OpenAI CLIP model in background
  void getClipPipeline().catch((err) => {
    console.warn('[SafeShop AI] CLIP pre-warm warning:', err instanceof Error ? err.message : err);
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'SafeShop AI — Universal Product Risk Detection',
      model: 'OpenAI CLIP ViT-B/32',
      localIp: getLocalIpAddress(),
    });
  });

  app.get('/api/network-info', (_req: Request, res: Response) => {
    const localIp = getLocalIpAddress();
    res.json({
      localIp,
      port: PORT,
      localUrl: `http://localhost:${PORT}`,
      networkUrl: `http://${localIp}:${PORT}`,
    });
  });

  app.post('/api/extract-url', async (req: Request, res: Response) => {
    try {
      const url = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
      if (!url) {
        res.status(400).json({ success: false, message: 'A valid product URL is required.' });
        return;
      }
      const extracted = await extractProductFromUrl(url);
      res.json(extracted);
    } catch (err) {
      res.status(500).json({
        success: false,
        message: err instanceof Error ? err.message : 'URL extraction failed',
      });
    }
  });

  app.post('/api/detect-category', async (req: Request, res: Response) => {
    try {
      const { imageBase64, imageMimeType, sampleImagePath } = req.body || {};
      let buffer: Buffer;
      let mime = imageMimeType || 'image/jpeg';

      if (typeof imageBase64 === 'string' && imageBase64.trim().length > 0) {
        const cleaned = imageBase64.replace(/^data:image\/[a-zA-Z+]+;base64,/, '').trim();
        buffer = Buffer.from(cleaned, 'base64');
      } else if (typeof sampleImagePath === 'string' && sampleImagePath.trim().length > 0) {
        const sample = resolveSampleImage(sampleImagePath.trim());
        buffer = sample.buffer;
        mime = sample.mimeType;
      } else {
        res.status(400).json({ error: 'An image upload or sample path is required for category detection.' });
        return;
      }

      const detection = await autoDetectCategory(buffer, mime);
      res.json(detection);
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Category detection failed' });
    }
  });

  app.get('/api/download-project', async (_req: Request, res: Response) => {
    try {
      const rootDir = path.resolve(process.cwd());
      const excludedDirs = new Set(['node_modules', 'dist', '.git', 'data', '.next']);
      const excludedFiles = new Set(['.env', '.env.local', '.DS_Store', 'package-lock.json']);
      const zip = new JSZip();
      const folder = zip.folder('safeshop-ai');

      if (!folder) {
        throw new Error('Unable to initialize ZIP archive.');
      }

      const walkAndAdd = (currentDir: string) => {
        const entries = fs.readdirSync(currentDir, { withFileTypes: true });
        for (const entry of entries) {
          if (entry.name.startsWith('.env') && entry.name !== '.env.example') {
            continue;
          }
          const fullPath = path.resolve(currentDir, entry.name);
          if (!fullPath.startsWith(rootDir + path.sep)) {
            continue;
          }
          if (entry.isDirectory()) {
            if (excludedDirs.has(entry.name)) {
              continue;
            }
            walkAndAdd(fullPath);
          } else if (entry.isFile()) {
            if (excludedFiles.has(entry.name) || entry.name.endsWith('.log')) {
              continue;
            }
            const relPath = path.relative(rootDir, fullPath).split(path.sep).join('/');
            folder.file(relPath, fs.readFileSync(fullPath));
          }
        }
      };

      walkAndAdd(rootDir);

      const zipBuffer = await zip.generateAsync({
        type: 'nodebuffer',
        compression: 'DEFLATE',
        compressionOptions: { level: 6 },
      });

      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="safeshop-ai-project.zip"');
      res.setHeader('Content-Length', String(zipBuffer.length));
      res.send(zipBuffer);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to package project ZIP.';
      res.status(500).json({ error: msg });
    }
  });

  app.get('/api/rules', (_req: Request, res: Response) => {
    res.json({
      defaultWeights: DEFAULT_FUSION_WEIGHTS,
      categoryBenchmarks: Object.values(CATEGORY_BENCHMARKS),
      brandCatalog: BRAND_MSRP_CATALOG,
      keywordRules: KEYWORD_RISK_RULES,
    });
  });

  app.get('/api/history', (_req: Request, res: Response) => {
    res.json({ items: inspectionHistory });
  });

  app.delete('/api/history/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const before = inspectionHistory.length;
    inspectionHistory = inspectionHistory.filter((item) => item.id !== id);
    if (inspectionHistory.length !== before) {
      saveHistory(inspectionHistory);
    }
    res.json({ deleted: before !== inspectionHistory.length });
  });

  app.post('/api/analyze', async (req: Request, res: Response) => {
    try {
      const body = req.body as Partial<AnalysisRequest>;

      const title = typeof body.title === 'string' ? body.title.trim() : '';
      const brand = typeof body.brand === 'string' ? body.brand.trim() : '';
      const description = typeof body.description === 'string' ? body.description.trim() : '';
      const sellerName = typeof body.sellerName === 'string' ? body.sellerName.trim() : 'Independent Seller';
      const marketplace = typeof body.marketplace === 'string' ? body.marketplace.trim() : 'Direct Listing';
      const currency = typeof body.currency === 'string' && body.currency.trim() ? body.currency.trim().toUpperCase() : 'INR';
      const returnPolicy = typeof body.returnPolicy === 'string' ? body.returnPolicy.trim() : 'Standard Platform Policy';
      const sellerRating = typeof body.sellerRating === 'number' && Number.isFinite(body.sellerRating) ? body.sellerRating : undefined;
      const productUrl = typeof body.productUrl === 'string' ? body.productUrl.trim() : undefined;
      const isUnbranded = Boolean(body.isUnbranded || brand.toLowerCase() === 'unbranded');

      const category: ProductCategory =
        typeof body.category === 'string' ? (body.category as ProductCategory) : 'auto_detect';

      const listedPrice = Number(body.listedPrice);
      const referenceMsrp =
        body.referenceMsrp !== undefined && body.referenceMsrp !== null && String(body.referenceMsrp).trim() !== ''
          ? Number(body.referenceMsrp)
          : undefined;

      if (!title || title.length > 240) {
        res.status(400).json({ error: 'Product title is required (1–240 characters).' });
        return;
      }
      if (!description || description.length > 5000) {
        res.status(400).json({ error: 'Product description is required (1–5000 characters).' });
        return;
      }
      if (!Number.isFinite(listedPrice) || listedPrice <= 0 || listedPrice > 100_000_000) {
        res.status(400).json({ error: 'Listed price must be a valid positive number.' });
        return;
      }
      if (referenceMsrp !== undefined && (!Number.isFinite(referenceMsrp) || referenceMsrp <= 0 || referenceMsrp > 100_000_000)) {
        res.status(400).json({ error: 'Reference MSRP must be a valid positive number when provided.' });
        return;
      }

      let imageBuffer: Buffer;
      let imageMimeType = '';
      let imagePreviewUrl = '';

      if (typeof body.imageBase64 === 'string' && body.imageBase64.trim().length > 0) {
        const mime = typeof body.imageMimeType === 'string' ? body.imageMimeType.trim().toLowerCase() : '';
        if (!ALLOWED_MIME_TYPES.has(mime)) {
          res.status(400).json({ error: 'Unsupported image type. Please upload JPEG, PNG, or WebP.' });
          return;
        }
        const cleaned = body.imageBase64.replace(/^data:image\/[a-zA-Z+]+;base64,/, '').trim();
        const byteLength = Buffer.byteLength(cleaned, 'base64');
        if (byteLength === 0 || byteLength > MAX_IMAGE_BYTES) {
          res.status(400).json({ error: 'Uploaded image must be under 10 MB.' });
          return;
        }
        imageBuffer = Buffer.from(cleaned, 'base64');
        imageMimeType = mime;
        imagePreviewUrl = `data:${mime};base64,${cleaned}`;
      } else if (typeof body.sampleImagePath === 'string' && body.sampleImagePath.trim().length > 0) {
        const sample = resolveSampleImage(body.sampleImagePath.trim());
        imageBuffer = sample.buffer;
        imageMimeType = sample.mimeType;
        imagePreviewUrl = sample.publicPath;
      } else {
        res.status(400).json({ error: 'A product image upload or sample selection is required.' });
        return;
      }

      // 1. Dynamic price, keyword, and seller risk scoring
      const priceAnalysis = evaluatePriceRisk(listedPrice, brand, category, referenceMsrp, currency, isUnbranded);
      const keywordAnalysis = evaluateKeywordRisk(title, description, sellerName);
      const sellerAnalysis = evaluateSellerRisk(sellerName, sellerRating, marketplace, returnPolicy);

      // 2. Multimodal OpenAI CLIP cross-modal inspection + zero-shot category/authenticity classification
      const { crossModal, aiRecommendations } = await runCrossModalClipAnalysis({
        imageBuffer,
        imageMimeType,
        title,
        brand,
        category,
        listedPrice,
        benchmarkMsrp: priceAnalysis.benchmarkMsrp,
        description,
        isUnbranded,
      });

      // 3. Intelligent 4-Pillar Risk Fusion Assessment
      const assessment = computeCompositeAssessment(
        crossModal,
        priceAnalysis,
        keywordAnalysis,
        sellerAnalysis,
        body.weights
      );

      // 4. Combine deterministic rule recommendations + AI forensic recommendations
      const currSymbol = currency === 'INR' ? '₹' : currency === 'USD' ? '$' : `${currency} `;
      const ruleRecommendations: string[] = [];

      if (priceAnalysis.anomalyTier === 'extreme_anomaly') {
        ruleRecommendations.push(
          `Extreme price anomaly: listed price is ${priceAnalysis.discountPercent.toFixed(1)}% below benchmark MSRP (${currSymbol}${priceAnalysis.benchmarkMsrp.toLocaleString()}). Verify seller authentication documentation.`
        );
      }
      if (keywordAnalysis.riskMatches.some((m) => m.severity === 'critical')) {
        ruleRecommendations.push(
          'Block or escalate listing: critical replica / bypass terminology detected in listing text copy.'
        );
      }
      if (!crossModal.imageTextConsistent) {
        ruleRecommendations.push(
          `Cross-modal discrepancy: image depicts "${crossModal.detectedVisualProduct}" while listing claims "${title.slice(0, 45)}". Request live physical proof.`
        );
      }
      if (sellerAnalysis.sellerTier === 'high_risk_bypass') {
        ruleRecommendations.push(
          'Caution: seller profile or off-platform contact instructions indicate evasion of marketplace buyer protection.'
        );
      }

      const combinedRecommendations = Array.from(
        new Set([...ruleRecommendations, ...aiRecommendations])
      ).slice(0, 5);

      const result: AnalysisResult = {
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        input: {
          title,
          brand: brand || (isUnbranded ? 'Unbranded' : 'Unspecified'),
          category: crossModal.detectedCategoryKey || category,
          listedPrice: priceAnalysis.listedPrice,
          effectiveMsrp: priceAnalysis.benchmarkMsrp,
          currency,
          description,
          sellerName,
          sellerRating,
          marketplace,
          productUrl,
          imagePreviewUrl,
        },
        compositeRiskScore: assessment.compositeRiskScore,
        authenticityConfidence: assessment.authenticityConfidence,
        riskLevel: assessment.riskLevel,
        verdictLabel: assessment.verdictLabel,
        crossModal,
        priceAnalysis,
        keywordAnalysis,
        sellerAnalysis,
        weightsUsed: assessment.weightsUsed,
        recommendations: combinedRecommendations,
      };

      // Persist clean record without multi-MB base64 blobs on disk
      const recordForHistory: AnalysisResult = {
        ...result,
        input: {
          ...result.input,
          imagePreviewUrl: imagePreviewUrl.startsWith('data:') ? '' : imagePreviewUrl,
        },
      };
      inspectionHistory = [recordForHistory, ...inspectionHistory].slice(0, MAX_HISTORY_ITEMS);
      saveHistory(inspectionHistory);

      res.json(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unexpected server error during authenticity analysis.';
      console.error('Analysis error:', message);
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const localIp = getLocalIpAddress();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`\n======================================================`);
    console.log(`SafeShop AI server is running!`);
    console.log(`> Local:   http://localhost:${PORT}`);
    console.log(`> Network: http://${localIp}:${PORT} (Open on other laptops/phones)`);
    console.log(`======================================================\n`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start SafeShop AI server:', err);
  process.exit(1);
});
