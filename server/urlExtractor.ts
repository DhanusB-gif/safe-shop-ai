import type { ExtractedProductInfo, ProductCategory } from '../src/shared/types.ts';

function detectMarketplace(urlStr: string): string {
  try {
    const parsed = new URL(urlStr);
    const host = parsed.hostname.toLowerCase();
    if (host.includes('amazon')) return 'Amazon';
    if (host.includes('flipkart')) return 'Flipkart';
    if (host.includes('meesho')) return 'Meesho';
    if (host.includes('myntra')) return 'Myntra';
    if (host.includes('snapdeal')) return 'Snapdeal';
    if (host.includes('ajio')) return 'Ajio';
    if (host.includes('ebay')) return 'eBay';
    if (host.includes('aliexpress')) return 'AliExpress';
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return 'Direct Web Listing';
  }
}

function inferCategoryFromText(text: string): ProductCategory {
  const lower = text.toLowerCase();
  if (lower.includes('water bottle') || lower.includes('flask') || lower.includes('thermos') || lower.includes('sipper') || lower.includes('tumbler')) {
    return 'water_bottle';
  }
  if (lower.includes('iphone') || lower.includes('smartphone') || lower.includes('galaxy s') || lower.includes('oneplus') || lower.includes('redmi') || lower.includes('pixel') || lower.includes('mobile')) {
    return 'smartphone';
  }
  if (lower.includes('charger') || lower.includes('cable') || lower.includes('adapter') || lower.includes('power bank') || lower.includes('lightning') || lower.includes('usb-c')) {
    return 'charger_cable';
  }
  if (lower.includes('headphone') || lower.includes('earphone') || lower.includes('earbuds') || lower.includes('airpods') || lower.includes('audio') || lower.includes('speaker') || lower.includes('soundbar')) {
    return 'audio';
  }
  if (lower.includes('laptop') || lower.includes('notebook') || lower.includes('macbook') || lower.includes('computer') || lower.includes('pc') || lower.includes('tablet') || lower.includes('ipad') || lower.includes('monitor') || lower.includes('electronics')) {
    return 'electronics';
  }
  if (lower.includes('shoe') || lower.includes('sneaker') || lower.includes('boot') || lower.includes('sandal') || lower.includes('loafers') || lower.includes('footwear') || lower.includes('heels')) {
    return 'footwear';
  }
  if (lower.includes('watch') || lower.includes('chronograph') || lower.includes('timepiece') || lower.includes('rolex') || lower.includes('tag heuer') || lower.includes('smartwatch')) {
    return 'watches';
  }
  if (lower.includes('bag') || lower.includes('handbag') || lower.includes('purse') || lower.includes('tote') || lower.includes('backpack') || lower.includes('wallet') || lower.includes('luggage') || lower.includes('suitcase')) {
    return 'handbags';
  }
  if (lower.includes('perfume') || lower.includes('cologne') || lower.includes('fragrance') || lower.includes('eau de parfum') || lower.includes('edt')) {
    return 'fragrance';
  }
  if (lower.includes('serum') || lower.includes('cream') || lower.includes('lipstick') || lower.includes('makeup') || lower.includes('cosmetic') || lower.includes('skincare') || lower.includes('lotion')) {
    return 'cosmetics';
  }
  if (lower.includes('t-shirt') || lower.includes('shirt') || lower.includes('hoodie') || lower.includes('jacket') || lower.includes('jeans') || lower.includes('dress') || lower.includes('pants') || lower.includes('shorts') || lower.includes('apparel') || lower.includes('clothing') || lower.includes('bottomwear') || lower.includes('topwear') || lower.includes('kurta')) {
    return 'apparel';
  }
  if (lower.includes('kitchen') || lower.includes('blender') || lower.includes('cookware') || lower.includes('appliance') || lower.includes('mixer') || lower.includes('kettle') || lower.includes('fryer')) {
    return 'kitchen_home';
  }
  if (lower.includes('chair') || lower.includes('table') || lower.includes('desk') || lower.includes('sofa') || lower.includes('bed') || lower.includes('lamp') || lower.includes('furniture') || lower.includes('decor')) {
    return 'furniture_decor';
  }
  if (lower.includes('toy') || lower.includes('action figure') || lower.includes('lego') || lower.includes('board game') || lower.includes('puzzle') || lower.includes('gaming console')) {
    return 'toys_games';
  }
  if (lower.includes('book') || lower.includes('novel') || lower.includes('textbook') || lower.includes('notebook') || lower.includes('stationery')) {
    return 'books_stationery';
  }
  if (lower.includes('fitness') || lower.includes('yoga') || lower.includes('gym') || lower.includes('dumbbell') || lower.includes('treadmill') || lower.includes('sports')) {
    return 'sports_fitness';
  }
  if (lower.includes('snack') || lower.includes('tea') || lower.includes('coffee') || lower.includes('biscuit') || lower.includes('grocery') || lower.includes('beverage')) {
    return 'grocery_packaged';
  }
  if (lower.includes('necklace') || lower.includes('ring') || lower.includes('earring') || lower.includes('bracelet') || lower.includes('jewelry') || lower.includes('gold') || lower.includes('diamond')) {
    return 'jewelry';
  }
  return 'auto_detect';
}

function extractMetaTag(html: string, propertyOrName: string): string | null {
  const patterns = [
    new RegExp(`<meta[^>]+(?:property|name)=["']${propertyOrName}["'][^>]+content=["']([^"']+)["']`, 'i'),
    new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${propertyOrName}["']`, 'i'),
  ];
  for (const regex of patterns) {
    const match = regex.exec(html);
    if (match?.[1]) {
      return match[1].trim();
    }
  }
  return null;
}

export async function fetchImageAsBase64(imageUrl: string): Promise<{ imageBase64?: string; imageMimeType?: string }> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(imageUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        Accept: 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
      },
    }).finally(() => clearTimeout(timeout));

    if (!res.ok) return {};
    const arrayBuffer = await res.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const contentType = res.headers.get('content-type') || 'image/jpeg';
    const mimeType = contentType.split(';')[0].trim().toLowerCase();
    const imageBase64 = `data:${mimeType};base64,${buffer.toString('base64')}`;
    return { imageBase64, imageMimeType: mimeType };
  } catch (err) {
    console.warn('[SafeShop AI] Notice: Could not pre-fetch remote product image:', err instanceof Error ? err.message : err);
    return {};
  }
}

function extractDetailsFromUrlSlug(url: string): { title?: string; brand?: string; categorySuggestion?: ProductCategory } {
  try {
    const parsed = new URL(url);
    const pathParts = parsed.pathname.split('/').filter(Boolean);
    const slug = pathParts.reduce((longest, part) => (part.length > longest.length ? part : longest), '');
    if (slug && slug.includes('-') && slug.length > 5) {
      const words = slug
        .replace(/\.[a-zA-Z0-9]+$/, '')
        .split(/[-_]/)
        .filter((w) => !['dp', 'gp', 'product', 'p', 'buy', 'itm', 'in', 'en'].includes(w.toLowerCase()));
      const formattedTitle = words.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      const categorySuggestion = inferCategoryFromText(formattedTitle);
      const knownBrands = ['levis', 'apple', 'acer', 'milton', 'nike', 'adidas', 'puma', 'boat', 'sony', 'samsung', 'asus', 'hp', 'dell', 'lenovo', 'zara', 'fastrack', 'titan', 'casio'];
      const brandWord = words.find((w) => knownBrands.includes(w.toLowerCase()));
      const brand = brandWord ? brandWord.charAt(0).toUpperCase() + brandWord.slice(1) : undefined;
      return { title: formattedTitle, brand, categorySuggestion };
    }
  } catch {
    // Ignore URL parse error
  }
  return {};
}

export async function extractProductFromUrl(url: string): Promise<ExtractedProductInfo> {
  const marketplace = detectMarketplace(url);
  try {
    // Validate URL syntax
    const parsedUrl = new URL(url);
    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      return {
        url,
        marketplace,
        success: false,
        message: 'Invalid URL format. Please provide an http or https product web address.',
      };
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    }).finally(() => clearTimeout(timeout));

    if (!response.ok) {
      const slugInfo = extractDetailsFromUrlSlug(url);
      return {
        url,
        marketplace,
        title: slugInfo.title,
        brand: slugInfo.brand,
        categorySuggestion: slugInfo.categorySuggestion,
        sellerName: `${marketplace} Seller`,
        currency: url.includes('.in') || marketplace === 'Flipkart' || marketplace === 'Meesho' || marketplace === 'Myntra' ? 'INR' : 'USD',
        success: Boolean(slugInfo.title),
        message: slugInfo.title
          ? `Product details & category inferred from URL. Direct platform scraping returned status HTTP ${response.status} (anti-bot protection). Please verify details or upload a photo.`
          : `${marketplace} responded with status HTTP ${response.status}. Anti-bot verification or login may be required. Please enter details manually.`,
      };
    }

    const html = await response.text();

    // Check for CAPTCHA or bot check in response
    if (
      html.includes('api-services-support@amazon.com') ||
      html.includes('validateCaptcha') ||
      html.includes('robot check') ||
      html.includes('cf-browser-verification')
    ) {
      const slugInfo = extractDetailsFromUrlSlug(url);
      return {
        url,
        marketplace,
        title: slugInfo.title,
        brand: slugInfo.brand,
        categorySuggestion: slugInfo.categorySuggestion,
        sellerName: `${marketplace} Seller`,
        currency: url.includes('.in') || marketplace === 'Flipkart' || marketplace === 'Meesho' || marketplace === 'Myntra' ? 'INR' : 'USD',
        success: Boolean(slugInfo.title),
        message: slugInfo.title
          ? `Product title & category extracted from URL. Platform anti-bot challenge active — please upload image and verify pricing.`
          : `${marketplace} anti-bot challenge encountered. Automated scraping is restricted by the platform. Please upload the product photo and enter specifications manually.`,
      };
    }

    // 1. Extract OpenGraph & Twitter tags
    let title =
      extractMetaTag(html, 'og:title') ||
      extractMetaTag(html, 'twitter:title') ||
      html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1]?.trim() ||
      '';

    let description =
      extractMetaTag(html, 'og:description') ||
      extractMetaTag(html, 'twitter:description') ||
      extractMetaTag(html, 'description') ||
      '';

    let imageUrl: string | undefined =
      extractMetaTag(html, 'og:image') ||
      extractMetaTag(html, 'twitter:image') ||
      undefined;

    let price: number | undefined;
    const priceStr =
      extractMetaTag(html, 'product:price:amount') ||
      extractMetaTag(html, 'og:price:amount');
    if (priceStr && Number.isFinite(Number(priceStr))) {
      price = Number(priceStr);
    }

    let currency =
      extractMetaTag(html, 'product:price:currency') ||
      extractMetaTag(html, 'og:price:currency') ||
      (url.includes('.in') || marketplace === 'Flipkart' || marketplace === 'Meesho' || marketplace === 'Myntra' ? 'INR' : 'USD');

    // 2. Try JSON-LD parsing for richer structured data
    let brand: string | undefined;
    let sellerName: string | undefined;
    let rating: number | undefined;
    let reviewCount: number | undefined;

    const jsonLdMatches = html.match(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi);
    if (jsonLdMatches) {
      for (const block of jsonLdMatches) {
        try {
          const raw = block.replace(/<script[^>]*>/i, '').replace(/<\/script>/i, '').trim();
          const parsed = JSON.parse(raw);
          const entity = Array.isArray(parsed) ? parsed.find((p) => p['@type'] === 'Product') : parsed['@type'] === 'Product' ? parsed : null;
          if (entity) {
            if (!title && entity.name) title = entity.name;
            if (!description && entity.description) description = entity.description;
            if (entity.brand?.name) brand = entity.brand.name;
            if (entity.offers?.price && !price) price = Number(entity.offers.price);
            if (entity.offers?.priceCurrency && !currency) currency = entity.offers.priceCurrency;
            if (entity.aggregateRating?.ratingValue) rating = Number(entity.aggregateRating.ratingValue);
            if (entity.aggregateRating?.reviewCount) reviewCount = Number(entity.aggregateRating.reviewCount);
            if (entity.offers?.seller?.name) sellerName = entity.offers.seller.name;
            if (!imageUrl && entity.image) {
              if (Array.isArray(entity.image)) {
                imageUrl = typeof entity.image[0] === 'string' ? entity.image[0] : entity.image[0]?.url;
              } else if (typeof entity.image === 'string') {
                imageUrl = entity.image;
              } else if (entity.image?.url) {
                imageUrl = entity.image.url;
              }
            }
          }
        } catch {
          // Ignore individual malformed JSON-LD scripts
        }
      }
    }

    // 3. Fallback extraction for Amazon / Flipkart / Myntra specific HTML tags
    if (!imageUrl) {
      // Amazon landing image
      const amazonImgMatch = html.match(/data-a-dynamic-image=["']\{&quot;(https:\/\/[^&]+)&quot;/i) ||
                             html.match(/id=["']landingImage["'][^>]+src=["']([^"']+)["']/i);
      if (amazonImgMatch?.[1]) {
        imageUrl = amazonImgMatch[1];
      }
      // Flipkart image
      const flipkartImgMatch = html.match(/src=["'](https:\/\/rukminim\d?\.flixcart\.com\/image\/[^"']+)["']/i);
      if (flipkartImgMatch?.[1]) {
        imageUrl = flipkartImgMatch[1];
      }
      // Meesho image
      const meeshoImgMatch = html.match(/src=["'](https:\/\/images\.meesho\.com\/images\/products\/[^"']+)["']/i);
      if (meeshoImgMatch?.[1]) {
        imageUrl = meeshoImgMatch[1];
      }
      // Link rel image_src
      const linkImgMatch = html.match(/<link[^>]+rel=["']image_src["'][^>]+href=["']([^"']+)["']/i);
      if (linkImgMatch?.[1]) {
        imageUrl = linkImgMatch[1];
      }
      // Generic product image tag fallback
      if (!imageUrl) {
        const genericImgMatch = html.match(/<img[^>]+src=["'](https:\/\/[^"']+\.(?:jpg|jpeg|png|webp))["']/i);
        if (genericImgMatch?.[1] && !genericImgMatch[1].toLowerCase().includes('logo') && !genericImgMatch[1].toLowerCase().includes('icon') && !genericImgMatch[1].toLowerCase().includes('banner')) {
          imageUrl = genericImgMatch[1];
        }
      }
    }

    const slugInfo = extractDetailsFromUrlSlug(url);

    // Clean up title
    if (title) {
      title = title.replace(/\s*[-:|]\s*(?:Amazon(?:\.in)?|Flipkart|Meesho|Myntra|Buy Online|Official Online Store).*$/i, '').trim();
    }
    if (!title || title.toLowerCase() === 'site maintenance' || title.toLowerCase().includes('robot') || title.toLowerCase().includes('access denied')) {
      if (slugInfo.title) title = slugInfo.title;
    }

    // Price fallback regex if JSON-LD or meta tags didn't provide price
    if (!price) {
      const priceRegexMatch =
        html.match(/(?:discountedPrice|sellingPrice|finalPrice|specialPrice|offerPrice)["':\s]+([0-9.]+)/i) ||
        html.match(/(?:class=["'][^"']*price[^"']*["'][^>]*>|itemprop=["']price["'][^>]*>)\s*(?:₹|Rs\.?|\$)?\s*([0-9,]+(?:\.[0-9]{2})?)/i) ||
        html.match(/(?:₹|Rs\.?)\s*([0-9,]{2,10})/i);
      if (priceRegexMatch?.[1]) {
        const cleanPrice = Number(priceRegexMatch[1].replace(/,/g, ''));
        if (Number.isFinite(cleanPrice) && cleanPrice > 0) {
          price = cleanPrice;
        }
      }
    }

    // 4. Infer brand from URL path if not found (e.g. /levis/, /apple/, /acer/)
    if (!brand) {
      const pathSegments = parsedUrl.pathname.toLowerCase().split(/[/_-]/);
      const knownBrands = ['levis', 'levi', 'apple', 'acer', 'milton', 'nike', 'adidas', 'puma', 'boat', 'sony', 'samsung', 'asus', 'hp', 'dell', 'lenovo', 'zara', 'fastrack', 'titan', 'casio'];
      for (const segment of pathSegments) {
        if (knownBrands.includes(segment)) {
          brand = segment.charAt(0).toUpperCase() + segment.slice(1);
          break;
        }
      }
    }

    // 5. If imageUrl is found, fetch it on the server and convert to Base64 so browser can preview without CORS
    let imageBase64: string | undefined;
    let imageMimeType: string | undefined;
    if (imageUrl) {
      const fetched = await fetchImageAsBase64(imageUrl);
      imageBase64 = fetched.imageBase64;
      imageMimeType = fetched.imageMimeType;
    }

    const categorySuggestion = inferCategoryFromText(`${title} ${description}`);

    return {
      url,
      marketplace,
      title: title || undefined,
      brand: brand || undefined,
      description: description || undefined,
      price,
      currency,
      imageUrl,
      imageBase64,
      imageMimeType,
      sellerName: sellerName || `${marketplace} Seller`,
      rating,
      reviewCount,
      categorySuggestion,
      success: Boolean(title || description || imageUrl || price),
      message: title
        ? `Extracted listing data & product photo successfully from ${marketplace}.`
        : `Retrieved page from ${marketplace}, but minimal metadata was exposed.`,
    };
  } catch (err) {
    const slugInfo = extractDetailsFromUrlSlug(url);
    if (slugInfo.title) {
      return {
        url,
        marketplace,
        title: slugInfo.title,
        brand: slugInfo.brand,
        categorySuggestion: slugInfo.categorySuggestion,
        sellerName: `${marketplace} Seller`,
        currency: url.includes('.in') || marketplace === 'Flipkart' || marketplace === 'Meesho' || marketplace === 'Myntra' ? 'INR' : 'USD',
        success: true,
        message: `Extracted listing title & category from URL! Direct network connection was restricted by the host. Please upload product photo and verify price.`,
      };
    }
    const msg = err instanceof Error ? err.message : String(err);
    return {
      url,
      marketplace,
      success: false,
      message: `Failed to extract URL details (${msg}). You can still enter product details and upload an image manually.`,
    };
  }
}
