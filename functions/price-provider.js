/**
 * 实时比价适配器（仅运行在 ESA 边缘函数 / 本地 dev server）
 * 通过一个批量聚合端点拿到六平台到手价，整次请求只消耗 1 个 fetch 子请求，
 * 符合 ESA 函数「单次最多 4 个子请求、网关等待 10 秒」的限制。
 *
 * 约定：POST PRICE_API_URL
 * 请求体：{ items: [{ id, name, category, keyword, referencePrice }], platforms: [...], currency: 'CNY' }
 * 鉴权：Authorization: Bearer <PRICE_API_KEY>（配置了 key 时）
 * 响应体（任选其一）：
 *   1) { offers: { "<productId>": [{ platform, price, shop, title, url, coupon }] } }
 *   2) { results: [{ id, offers: [...] }] } / { data: { offers: ... } }
 */
import {
  PLATFORM_IDS, getPlatform, getSearchTerm, sortOffers,
} from '../public/js/core/pricing.js';

const PLATFORM_ALIASES = {
  jd: 'jd', jingdong: 'jd', '京东': 'jd',
  tmall: 'tmall', tm: 'tmall', tianmao: 'tmall', '天猫': 'tmall',
  pdd: 'pdd', pinduoduo: 'pdd', '拼多多': 'pdd',
  taobao: 'taobao', tb: 'taobao', '淘宝': 'taobao',
  suning: 'suning', sn: 'suning', '苏宁': 'suning', '苏宁易购': 'suning',
  douyin: 'douyin', dy: 'douyin', '抖音': 'douyin', '抖音商城': 'douyin',
};

export function pricingConfig(runtimeEnv = {}) {
  const rawUrl = typeof runtimeEnv.PRICE_API_URL === 'string' ? runtimeEnv.PRICE_API_URL.trim() : '';
  let url = '';
  if (/^https?:\/\//i.test(rawUrl)) {
    try {
      const parsed = new URL(rawUrl);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') url = parsed.toString();
    } catch { url = ''; }
  }
  const key = typeof runtimeEnv.PRICE_API_KEY === 'string' ? runtimeEnv.PRICE_API_KEY.trim() : '';
  const timeoutRaw = Number(runtimeEnv.PRICE_API_TIMEOUT_MS);
  const timeoutMs = Number.isFinite(timeoutRaw) ? Math.min(8500, Math.max(1200, timeoutRaw)) : 6500;
  return { configured: Boolean(url), url, key, timeoutMs };
}

export function normalizePlatform(raw) {
  const text = String(raw || '').trim().toLowerCase();
  return PLATFORM_ALIASES[text] || PLATFORM_ALIASES[String(raw || '').trim()] || null;
}

function normalizeOffer(raw, category, part) {
  if (!raw || typeof raw !== 'object') return null;
  const platform = normalizePlatform(raw.platform || raw.platformId || raw.site || raw.source);
  if (!platform) return null;
  const platformMeta = getPlatform(platform);
  const rawPrice = raw.price ?? raw.finalPrice ?? raw.final_price ?? raw.promoPrice
    ?? raw.promo_price ?? raw.couponPrice ?? raw.coupon_price ?? raw.lowPrice;
  const price = Math.round(Number(rawPrice) * 100) / 100;
  if (!Number.isFinite(price) || price <= 0 || price > 500000) return null;

  const keyword = getSearchTerm(category, part);
  let url = typeof raw.url === 'string' ? raw.url.trim() : '';
  if (!/^https?:\/\//i.test(url)) url = platformMeta.search(keyword || part.name);

  const title = String(raw.title || raw.name || part.name).slice(0, 160);
  const shop = String(raw.shop || raw.seller || raw.seller_nick || raw.mall || platformMeta.shop).slice(0, 80);
  const coupon = String(raw.coupon || raw.promo || raw.promoInfo || raw.couponInfo || '').slice(0, 60);

  return {
    platform,
    platformName: platformMeta.name,
    shop,
    title,
    price,
    url,
    coupon,
    live: true,
    reference: false,
    lowest: false,
  };
}

function extractOffersMap(payload) {
  const root = payload && typeof payload === 'object' && !Array.isArray(payload)
    ? (payload.data && typeof payload.data === 'object' && !Array.isArray(payload.data) ? payload.data : payload)
    : payload;
  if (!root) return {};

  if (root.offers && !Array.isArray(root.offers) && typeof root.offers === 'object') return root.offers;

  const list = Array.isArray(root.results) ? root.results
    : Array.isArray(root.items) ? root.items
      : Array.isArray(payload?.results) ? payload.results
        : Array.isArray(root) ? root
          : null;
  if (list) {
    const map = {};
    for (const entry of list) {
      if (!entry || typeof entry !== 'object') continue;
      const id = entry.productId || entry.product_id || entry.id;
      if (!id) continue;
      if (Array.isArray(entry.offers)) {
        map[id] = entry.offers;
      } else if (entry.platform || entry.price !== undefined) {
        if (!map[id]) map[id] = [];
        map[id].push(entry);
      }
    }
    return map;
  }
  return {};
}

/** 将实时响应归一化为每个商品一条「各平台最低到手价」列表 */
export function normalizeLivePayload(payload, products) {
  const rawMap = extractOffersMap(payload);
  const offersByProduct = {};
  let liveCount = 0;

  for (const { category, part } of products) {
    const rawOffers = Array.isArray(rawMap[part.id]) ? rawMap[part.id] : [];
    // 每个平台只保留最低的一条，确保列表是「各平台最低价」
    const byPlatform = new Map();
    for (const raw of rawOffers) {
      const offer = normalizeOffer(raw, category, part);
      if (!offer) continue;
      const existing = byPlatform.get(offer.platform);
      if (!existing || offer.price < existing.price) byPlatform.set(offer.platform, offer);
    }
    const sorted = sortOffers([...byPlatform.values()]);
    if (sorted.length) {
      offersByProduct[part.id] = sorted;
      liveCount += 1;
    }
  }
  return { offersByProduct, liveCount };
}

/**
 * 请求实时比价源
 * @returns {{ ok: boolean, offersByProduct: object, liveCount: number, error?: string }}
 */
export async function fetchLiveOffers(products, runtimeEnv) {
  const cfg = pricingConfig(runtimeEnv);
  if (!cfg.configured) {
    return { ok: false, offersByProduct: {}, liveCount: 0, error: 'PRICE_API_NOT_CONFIGURED' };
  }
  const payload = {
    items: products.map(({ category, part }) => ({
      id: part.id,
      name: part.name,
      category,
      keyword: getSearchTerm(category, part),
      referencePrice: part.price,
    })),
    platforms: PLATFORM_IDS,
    currency: 'CNY',
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), cfg.timeoutMs);
  try {
    const headers = { 'content-type': 'application/json', accept: 'application/json' };
    if (cfg.key) headers.authorization = `Bearer ${cfg.key}`;
    const response = await fetch(cfg.url, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (!response.ok) {
      return { ok: false, offersByProduct: {}, liveCount: 0, error: `PRICE_API_HTTP_${response.status}` };
    }
    const data = await response.json();
    const { offersByProduct, liveCount } = normalizeLivePayload(data, products);
    if (!liveCount) {
      return { ok: false, offersByProduct: {}, liveCount: 0, error: 'PRICE_API_EMPTY' };
    }
    return { ok: true, offersByProduct, liveCount };
  } catch (error) {
    const reason = error?.name === 'AbortError' ? 'PRICE_API_TIMEOUT' : 'PRICE_API_UNREACHABLE';
    return { ok: false, offersByProduct: {}, liveCount: 0, error: reason };
  } finally {
    clearTimeout(timer);
  }
}
