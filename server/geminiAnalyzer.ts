import { GoogleGenAI, Type, GenerateContentResponse } from '@google/genai';
import type { CrossModalAnalysis, ProductCategory, VisualFinding } from '../src/shared/types.ts';

const EMBEDDING_MODEL = 'gemini-embedding-2';
const VISION_MODEL = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Add a valid key in Settings > Secrets to run AI cross-modal analysis.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function computeCosineSimilarity(vecA: number[], vecB: number[]): number | null {
  if (!vecA.length || vecA.length !== vecB.length) {
    return null;
  }
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dot += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  if (denom === 0) {
    return null;
  }
  const sim = dot / denom;
  return Math.round(Math.max(-1, Math.min(1, sim)) * 1000) / 1000;
}

function isAuthOrFatalError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('API_KEY_INVALID') ||
    msg.includes('PERMISSION_DENIED') ||
    msg.includes('403') ||
    msg.includes('401') ||
    msg.includes('GEMINI_API_KEY is not configured')
  );
}

async function computeCrossModalEmbeddingSimilarity(
  ai: GoogleGenAI,
  imageBase64: string,
  imageMimeType: string,
  listingText: string
): Promise<number | null> {
  try {
    const [textEmbedRes, imageEmbedRes] = await Promise.all([
      ai.models.embedContent({
        model: EMBEDDING_MODEL,
        contents: listingText,
      }),
      ai.models.embedContent({
        model: EMBEDDING_MODEL,
        contents: [
          {
            inlineData: {
              data: imageBase64,
              mimeType: imageMimeType,
            },
          },
        ],
      }),
    ]);

    const textValues = textEmbedRes.embeddings?.[0]?.values;
    const imageValues = imageEmbedRes.embeddings?.[0]?.values;

    if (!textValues || !imageValues) {
      return null;
    }
    return computeCosineSimilarity(textValues, imageValues);
  } catch (err) {
    if (isAuthOrFatalError(err)) {
      throw err;
    }
    // If multimodal embedding fails for a specific payload, vision verification still proceeds
    console.warn('Multimodal embedding step skipped:', err instanceof Error ? err.message : err);
    return null;
  }
}

interface GeminiVisionInspectionPayload {
  detectedVisualBrand: string;
  detectedVisualProduct: string;
  imageTextConsistent: boolean;
  semanticAlignmentScore: number;
  visualCraftsmanshipRisk: number;
  summary: string;
  visualFindings: VisualFinding[];
  recommendations: string[];
}

export async function runCrossModalGeminiAnalysis(params: {
  imageBase64: string;
  imageMimeType: string;
  title: string;
  brand: string;
  category: ProductCategory;
  listedPrice: number;
  benchmarkMsrp: number;
  description: string;
}): Promise<{ crossModal: CrossModalAnalysis; aiRecommendations: string[] }> {
  const ai = getGeminiClient();

  const listingText = [
    `Title: ${params.title}`,
    `Claimed Brand: ${params.brand || 'Unspecified'}`,
    `Category: ${params.category}`,
    `Listed Price: $${params.listedPrice}`,
    `Reference MSRP: $${params.benchmarkMsrp}`,
    `Description: ${params.description}`,
  ].join('\n');

  const prompt = `You are a senior Trust & Safety counterfeit forensics analyst for SafeShop AI.
Analyze the attached product photograph alongside the marketplace listing metadata below.

${listingText}

Evaluate strictly:
1. Cross-modal image-text consistency: Does the photograph actually depict the exact product type, brand, model, color, and materials claimed in the title and description? If the image shows a completely different item or brand (for example, sneakers shown when headphones are listed, or mismatched emblem/silhouette), set imageTextConsistent to false and semanticAlignmentScore very low (0-25).
2. Visual craftsmanship and branding clues: Inspect logos, typography spacing, dial/hardware symmetry, leather grain/stitching, material finish, and studio-vs-stock photo indicators.
3. Provide 3-4 concrete visual findings, each categorized as consistent, suspicious, or mismatch.
4. Provide 2-4 concise, practical verification recommendations for a buyer or marketplace trust analyst.`;

  const [cosineSimilarity, visionResponse] = await Promise.all([
    computeCrossModalEmbeddingSimilarity(ai, params.imageBase64, params.imageMimeType, listingText),
    ai.models.generateContent({
      model: VISION_MODEL,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: params.imageMimeType,
              data: params.imageBase64,
            },
          },
          { text: prompt },
        ],
      },
      config: {
        systemInstruction:
          'Return strictly structured JSON matching the requested schema. Be objective, forensic, and concise.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            detectedVisualBrand: {
              type: Type.STRING,
              description: 'Brand or emblem visually observed in the image, or Unbranded/Unclear.',
            },
            detectedVisualProduct: {
              type: Type.STRING,
              description: 'Concise description of the actual item shown in the image.',
            },
            imageTextConsistent: {
              type: Type.BOOLEAN,
              description: 'True only if the image matches the claimed product type, brand, and key attributes.',
            },
            semanticAlignmentScore: {
              type: Type.INTEGER,
              description: '0 to 100 score representing how closely the visual evidence matches the listing text.',
            },
            visualCraftsmanshipRisk: {
              type: Type.INTEGER,
              description: '0 to 100 risk score based solely on visual anomalies, stock-image cues, or brand discrepancies.',
            },
            summary: {
              type: Type.STRING,
              description: '2-sentence objective summary of the cross-modal inspection.',
            },
            visualFindings: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  aspect: { type: Type.STRING },
                  status: { type: Type.STRING, enum: ['consistent', 'suspicious', 'mismatch'] },
                  detail: { type: Type.STRING },
                },
                required: ['aspect', 'status', 'detail'],
              },
            },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: [
            'detectedVisualBrand',
            'detectedVisualProduct',
            'imageTextConsistent',
            'semanticAlignmentScore',
            'visualCraftsmanshipRisk',
            'summary',
            'visualFindings',
            'recommendations',
          ],
        },
      },
    }) as Promise<GenerateContentResponse>,
  ]);

  const rawText = (visionResponse.text ?? '').trim();
  if (!rawText) {
    throw new Error('Model returned an empty inspection payload.');
  }

  let parsed: GeminiVisionInspectionPayload;
  try {
    parsed = JSON.parse(rawText) as GeminiVisionInspectionPayload;
  } catch {
    throw new Error('Failed to parse structured cross-modal inspection response.');
  }

  const semanticAlignmentScore = Math.max(0, Math.min(100, Math.round(parsed.semanticAlignmentScore)));
  const visualRisk = Math.max(0, Math.min(100, Math.round(parsed.visualCraftsmanshipRisk)));
  const alignmentRisk = 100 - semanticAlignmentScore;

  // Fuse vision semantic alignment risk with visual craftsmanship risk and embedding cosine signal
  let mismatchRiskScore = Math.round(alignmentRisk * 0.65 + visualRisk * 0.35);
  if (!parsed.imageTextConsistent) {
    mismatchRiskScore = Math.max(mismatchRiskScore, 78);
  }
  if (cosineSimilarity !== null && cosineSimilarity < 0.28) {
    mismatchRiskScore = Math.max(mismatchRiskScore, 70);
  }

  const normalizedFindings: VisualFinding[] = Array.isArray(parsed.visualFindings)
    ? parsed.visualFindings.slice(0, 5).map((f) => ({
        aspect: String(f.aspect || 'Visual Check'),
        status:
          f.status === 'consistent' || f.status === 'suspicious' || f.status === 'mismatch'
            ? f.status
            : 'suspicious',
        detail: String(f.detail || ''),
      }))
    : [];

  return {
    crossModal: {
      cosineSimilarity,
      semanticAlignmentScore,
      mismatchRiskScore: Math.max(0, Math.min(100, mismatchRiskScore)),
      detectedVisualBrand: String(parsed.detectedVisualBrand || 'Unspecified'),
      detectedVisualProduct: String(parsed.detectedVisualProduct || 'Product image'),
      detectedCategoryKey: params.category || 'other',
      imageTextConsistent: Boolean(parsed.imageTextConsistent),
      visualFindings: normalizedFindings,
      summary: String(parsed.summary || 'Cross-modal inspection complete.'),
      embeddingModelUsed: cosineSimilarity !== null ? EMBEDDING_MODEL : 'N/A (vision fallback)',
      visionModelUsed: VISION_MODEL,
    },
    aiRecommendations: Array.isArray(parsed.recommendations)
      ? parsed.recommendations.map((r) => String(r)).slice(0, 4)
      : [],
  };
}
