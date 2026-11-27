# SafeShop AI — Universal E-Commerce Product Risk Detection System

SafeShop AI is an AI-powered counterfeit and suspicious product detection workbench. It uses OpenAI's **CLIP (Contrastive Language-Image Pre-Training)** multimodal vision-language model combined with deterministic price anomaly benchmarks, listing NLP keyword scoring, and seller risk analysis.

It is designed to screen **ANY product** listed on **ANY e-commerce platform** — from an ordinary Milton water bottle to an Apple iPhone, from Meesho to Amazon and Flipkart.

## Key Capabilities

- **Universal OpenAI CLIP Vision-Language Model**:
  - Computes 512-dimensional multimodal embeddings (`image_embeds` and `text_embeds`) directly from product photos and listing text.
  - Zero-shot automatic category recognition across 20+ universal categories (water bottles, smartphones, chargers, audio, clothing, footwear, watches, handbags, cosmetics, kitchen appliances, furniture, and more).
  - Calculates true cross-modal cosine similarity ($S = \frac{v_{img} \cdot v_{txt}}{\|v_{img}\| \|v_{txt}\|}$) to detect deceptive image-text mismatches.
  - Runs **100% locally** via ONNX Runtime without requiring external paid API keys.
- **Product URL Scanner**:
  - Paste any product link from Amazon, Flipkart, Meesho, Myntra, Snapdeal, or Ajio.
  - Automatically extracts available listing title, brand, price, currency, description, and marketplace metadata.
- **Dynamic Price Anomaly Engine**:
  - Compares listed prices against category and brand benchmarks in both **INR (₹)** and **USD ($)**.
  - Intelligently recognizes unbranded utility merchandise (e.g. ₹199 steel water bottles) without falsely penalizing them as counterfeit copies.
- **NLP & Listing Keyword Risk Engine**:
  - Scans listing copy for replica phrases ("first copy", "master copy", "1:1", "superclone", "aaa+"), evasion terms ("customs surplus", "surplus stock"), and off-platform bypass ("WhatsApp to order", "COD no return").
  - Recognizes positive provenance signals ("authorized dealer", "brand warranty", "GST invoice", "F-Assured", "Amazon Fulfilled").
- **Seller & Marketplace Reputation Analysis**:
  - Evaluates seller rating thresholds, return policies, and platform escrow protection.
- **Multi-View Workbench**:
  - **Universal Product Inspector**: URL scanner, image drag-and-drop, category auto-detection, and 4-pillar risk breakdown.
  - **Batch Audit**: Sequential multi-listing screening queue with sortable audit ledger and CSV export.
  - **Detection Rules & Catalog**: 4-pillar risk fusion customizer, live keyword rule tester, and reference MSRP catalog.
  - **Inspection History**: Persistent inspection log with search, risk-level filtering, detail modal, and CSV export.

## Opening on Other Laptops & Devices

SafeShop AI is bound to `0.0.0.0:3000` so any phone, tablet, or other laptop on the same Wi-Fi network can access the full website:

1. Connect the other laptop or smartphone to the same Wi-Fi / Hotspot.
2. Open any browser (Chrome, Edge, Safari, Firefox).
3. Navigate to:
   ```
   http://192.168.16.91:3000
   ```
*(You can also click the **"Open on Other Devices"** button in the header bar of the app to view and copy your LAN URL).*

## Local Setup & Startup

1. Install Node.js (v20 or newer).
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the application:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000` on your machine, or `http://192.168.16.91:3000` from another laptop on the same Wi-Fi.

## Production Build

```bash
npm run build
npm run start
```
