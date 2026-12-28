/**
 * 六平台比价：平台元数据、搜索链接、参考价快照生价
 * 参考价快照仅用于演示与预算估算，不代表平台实时行情；点击链接跳转平台实时搜索核价。
 */
import { SNAPSHOT_DATE } from './catalog.js';

export const PLATFORMS = [
  {
    id: 'jd', name: '京东', short: 'JD', color: '#d9271e', soft: '#fff0ee',
    shop: '京东自营', coupon: '自营到手价（含券）',
    search: (keyword) => `https://search.jd.com/Search?keyword=${encodeURIComponent(keyword)}&enc=utf-8`,
  },
  {
    id: 'tmall', name: '天猫', short: 'TM', color: '#e01f3d', soft: '#fff0f3',
    shop: '品牌旗舰店', coupon: '旗舰店券后价',
    search: (keyword) => `https://list.tmall.com/search_product.htm?q=${encodeURIComponent(keyword)}`,
  },
  {
    id: 'pdd', name: '拼多多', short: 'PDD', color: '#d92b22', soft: '#fff1ef',
    shop: '百亿补贴', coupon: '百亿补贴 / 平台券后',
    search: (keyword) => `https://mobile.yangkeduo.com/search_result.html?search_key=${encodeURIComponent(keyword)}`,
  },
  {
    id: 'taobao', name: '淘宝', short: 'TB', color: '#e85a00', soft: '#fff4eb',
    shop: '授权专卖店', coupon: '店铺券后价',
    search: (keyword) => `https://s.taobao.com/search?q=${encodeURIComponent(keyword)}`,
  },
  {
    id: 'suning', name: '苏宁易购', short: 'SN', color: '#e89b00', soft: '#fff8e8',
    shop: '苏宁自营', coupon: '自营到手价',
    search: (keyword) => `https://search.suning.com/${encodeURIComponent(keyword)}/`,
  },
  {
    id: 'douyin', name: '抖音商城', short: 'DY', color: '#1c1e26', soft: '#f0f1f4',
    shop: '品牌官方旗舰店', coupon: '商城券后价',
    search: (keyword) => `https://www.douyin.com/search/${encodeURIComponent(keyword)}?type=product`,
  },
];

export const PLATFORM_IDS = PLATFORMS.map((item) => item.id);
export const PLATFORM_MAP = Object.fromEntries(PLATFORMS.map((item) => [item.id, item]));

const SUFFIX = {
  cpu: 'CPU',
  mobo: '主板',
  gpu: '显卡',
  ram: '内存',
  ssd: '固态硬盘',
  psu: '电源',
  cooler: '散热器',
  case: '机箱',
};

export function getPlatform(platformId) {
  return PLATFORM_MAP[platformId] || null;
}

export function getSearchTerm(category, part) {
  if (!part) return '';
  if (category === 'gpu' && part.integrated) return '';
  return `${part.name} ${SUFFIX[category] || ''}`.trim();
}

export function buildSearchUrl(platformId, keyword) {
  const platform = PLATFORM_MAP[platformId];
  if (!platform || !keyword) return '';
  return platform.search(keyword);
}

export function hashString(input) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

const WINNER_TABLE = [
  'pdd', 'pdd', 'pdd', 'pdd', 'pdd', 'pdd', 'pdd', 'pdd', 'pdd', 'pdd', 'pdd',
  'jd', 'jd', 'jd', 'jd',
  'douyin', 'douyin',
  'taobao', 'taobao',
  'tmall',
];

const SPREAD_BASE = { jd: 0.016, tmall: 0.026, pdd: 0.012, taobao: 0.022, suning: 0.042, douyin: 0.016 };

/** 生成某一配件的六平台「参考价快照」；最低价恒等于目录参考价 */
export function getReferenceOffersFor(category, part) {
  if (!part || !(part.price > 0)) return [];
  const keyword = getSearchTerm(category, part);
  if (!keyword) return [];
  const seed = hashString(`${category}:${part.id}:${SNAPSHOT_DATE}`);
  const winner = WINNER_TABLE[seed % WINNER_TABLE.length];

  const offers = PLATFORMS.map((platform, index) => {
    const cell = hashString(`${part.id}:${platform.id}:${index}`) % 1000;
    let price = part.price;
    if (platform.id !== winner) {
      const spread = SPREAD_BASE[platform.id] + (cell / 1000) * 0.055;
      const raw = part.price * (1 + spread);
      price = Math.max(part.price + 1, Math.round(raw / 10) * 10 - 1);
    }
    return {
      platform: platform.id,
      platformName: platform.name,
      shop: platform.shop,
      title: part.name,
      price,
      url: platform.search(keyword),
      coupon: platform.coupon,
      live: false,
      reference: true,
      lowest: false,
    };
  });

  return sortOffers(offers);
}

/** 按价格升序排序，并只给最便宜的一条标记 lowest */
export function sortOffers(offers) {
  const order = new Map(PLATFORM_IDS.map((id, index) => [id, index]));
  const sorted = [...offers]
    .filter((offer) => offer && Number.isFinite(offer.price) && offer.price > 0)
    .sort((a, b) => a.price - b.price || (order.get(a.platform) ?? 99) - (order.get(b.platform) ?? 99))
    .map((offer) => ({ ...offer, lowest: false }));
  if (sorted.length) sorted[0].lowest = true;
  return sorted;
}

export function lowestOffer(offers) {
  if (!Array.isArray(offers) || !offers.length) return null;
  return offers.reduce((best, offer) => (offer.price < best.price ? offer : best), offers[0]);
}

export function formatYuan(value) {
  const number = Number(value) || 0;
  return `¥${Math.round(number).toLocaleString('en-US')}`;
}

export function formatNumber(value) {
  return Math.round(Number(value) || 0).toLocaleString('en-US');
}
