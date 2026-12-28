/**
 * 机算局 RIGMIND · 阿里云 ESA 边缘函数入口
 * 入口签名遵循 ESA 文档：fetch(request, context, env)，env 为第三个参数。
 * 同时兼容部分本地/旧运行时把 env 作为第二个参数传入的情况。
 */
import {
  PARTS, CATEGORIES, SNAPSHOT_DATE, CATALOG_VERSION, catalogCounts, findPart,
} from '../public/js/core/catalog.js';
import { PROFILE_LIST as PROFILES } from '../public/js/core/profiles.js';
import { generatePlans, resolveBuildFromIds, buildTotal, describeBuild, buildItemIds } from '../public/js/core/planner.js';
import { checkBuildCompat } from '../public/js/core/compat.js';
import { simulateBenchmark } from '../public/js/core/benchmark.js';
import { getReferenceOffersFor, sortOffers, PLATFORM_IDS } from '../public/js/core/pricing.js';
import { pricingConfig, fetchLiveOffers } from './price-provider.js';

const API_VERSION = CATALOG_VERSION;

// 边缘实例初始化时预热规划器：提前完成 JIT 编译与组合包 / 主板 / 支撑缓存构建，
// 避免第一个 /api/recommend 请求独自承担冷启动 CPU 而被资源限制终止。
try {
  [
    { budget: 8000, profileId: 'aaa2k', resolution: '1440p', preference: 'balanced' },
    { budget: 12000, profileId: 'aaa4k', resolution: '4k', preference: 'upgrade' },
    { budget: 16000, profileId: 'creator', resolution: '1440p', preference: 'balanced' },
    { budget: 6000, profileId: 'esports', resolution: '1080p', preference: 'balanced' },
    { budget: 5000, profileId: 'office', resolution: '1080p', preference: 'value' },
  ].forEach((input) => generatePlans(input));
} catch {
  // 预热失败不影响正常请求
}

class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const BASE_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store',
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET,POST,OPTIONS',
  'access-control-allow-headers': 'content-type,authorization',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: BASE_HEADERS });
}

export function resolveRuntimeEnv(context, env) {
  const hasPricingKeys = (obj) => obj && typeof obj === 'object' && (
    Object.prototype.hasOwnProperty.call(obj, 'PRICE_API_URL')
    || Object.prototype.hasOwnProperty.call(obj, 'PRICE_API_KEY')
  );
  if (hasPricingKeys(env)) return env;
  if (hasPricingKeys(context)) return context;
  if (env && typeof env === 'object' && Object.keys(env).length) return env;
  if (context && typeof context === 'object' && Object.keys(context).length && !context.waitUntil && !context.Assets) {
    return context;
  }
  return {};
}

async function readJsonBody(request, maxBytes = 8192) {
  const text = await request.text();
  if (text.length > maxBytes) throw new HttpError(413, 'BODY_TOO_LARGE', '请求体过大。');
  if (!text.trim()) return {};
  try {
    const parsed = JSON.parse(text);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new HttpError(400, 'INVALID_BODY', '请求体必须是 JSON 对象。');
    }
    return parsed;
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(400, 'INVALID_JSON', '请求体不是合法 JSON。');
  }
}

function allowMethods(request, methods) {
  if (!methods.includes(request.method)) {
    throw new HttpError(405, 'METHOD_NOT_ALLOWED', `该接口仅支持 ${methods.join(' / ')}。`);
  }
}

/* ------------------------------------------------------------------ */
/* 路由处理                                                            */
/* ------------------------------------------------------------------ */

function handleHealth(url, runtimeEnv) {
  const cfg = pricingConfig(runtimeEnv);
  const counts = catalogCounts();
  return json({
    ok: true,
    service: 'rigmind-api',
    version: API_VERSION,
    snapshotDate: SNAPSHOT_DATE,
    now: new Date().toISOString(),
    pricing: {
      mode: cfg.configured ? 'live' : 'reference',
      liveEnabled: cfg.configured,
      provider: cfg.configured ? 'custom-batch-aggregator' : 'reference-snapshot',
      platforms: PLATFORM_IDS.length,
      timeoutMs: cfg.timeoutMs,
    },
    counts,
    endpoints: [
      'GET /api/health',
      'GET /api/catalog',
      'POST /api/recommend',
      'POST /api/benchmark',
      'GET|POST /api/prices',
    ],
  });
}

function handleCatalog() {
  return json({
    ok: true,
    meta: {
      name: '机算局 RIGMIND',
      version: CATALOG_VERSION,
      snapshotDate: SNAPSHOT_DATE,
      currency: 'CNY',
      note: '参考价为公开市场参考快照，非实时行情；性能为模拟估算锚点。',
    },
    counts: catalogCounts(),
    categories: CATEGORIES,
    profiles: PROFILES.map((profile) => ({
      id: profile.id, name: profile.name, icon: profile.icon, desc: profile.desc,
      targetHint: profile.targetHint, defaultResolution: profile.defaultResolution,
      integratedOnly: profile.integratedOnly,
    })),
    parts: PARTS,
  });
}

const RECOMMEND_CACHE = new Map();
const RECOMMEND_CACHE_LIMIT = 64;

async function handleRecommend(request, url) {
  allowMethods(request, ['POST']);
  const body = await readJsonBody(request, 4096);
  const rawInput = {
    budget: body.budget,
    profileId: body.profileId ?? body.profile,
    resolution: body.resolution ?? body.res,
    preference: body.preference ?? body.pref,
  };
  // 相同输入的规划结果是确定性的：在边缘实例内做小容量缓存，降低重复请求的 CPU 消耗
  const cacheKey = JSON.stringify([rawInput.budget ?? null, rawInput.profileId ?? null, rawInput.resolution ?? null, rawInput.preference ?? null]);
  let result = RECOMMEND_CACHE.get(cacheKey);
  if (!result) {
    result = generatePlans(rawInput);
    if (RECOMMEND_CACHE.size >= RECOMMEND_CACHE_LIMIT) {
      RECOMMEND_CACHE.delete(RECOMMEND_CACHE.keys().next().value);
    }
    RECOMMEND_CACHE.set(cacheKey, result);
  }
  return json({
    ok: true,
    generatedAt: new Date().toISOString(),
    engine: { name: 'rigmind-planner', version: API_VERSION, mode: 'simulation' },
    input: result.input,
    feasible: result.feasible,
    minRequired: result.minRequired,
    plans: result.plans,
    meta: {
      snapshotDate: SNAPSHOT_DATE,
      poolSize: result.poolSize,
      planCount: result.plans.length,
      note: '方案按参考价计算；价格与性能均为估算，购买前请以平台实时价格为准。',
    },
  });
}

function parseIds(request, url, body) {
  let raw = [];
  if (request.method === 'GET') {
    raw = (url.searchParams.get('ids') || '').split(',');
  } else {
    if (Array.isArray(body.ids)) raw = body.ids;
    else if (typeof body.ids === 'string') raw = body.ids.split(',');
    else if (Array.isArray(body.items)) raw = body.items;
  }
  const seen = new Set();
  const ids = [];
  for (const item of raw) {
    const id = String(item || '').trim();
    if (id && !seen.has(id)) {
      seen.add(id);
      ids.push(id);
    }
  }
  return ids;
}

async function handlePrices(request, url, runtimeEnv) {
  allowMethods(request, ['GET', 'POST']);
  const body = request.method === 'POST' ? await readJsonBody(request, 4096) : {};
  const ids = parseIds(request, url, body);
  if (!ids.length) throw new HttpError(400, 'MISSING_IDS', '请通过 ids 参数提供配件 ID（最多 16 个）。');
  if (ids.length > 16) throw new HttpError(400, 'TOO_MANY_IDS', '单次最多查询 16 个配件。');

  const valid = [];
  const unknownIds = [];
  for (const id of ids) {
    const found = findPart(id);
    if (found) valid.push({ id, ...found });
    else unknownIds.push(id);
  }
  const products = valid.filter(({ part }) => part.price > 0);
  if (!products.length) throw new HttpError(400, 'NO_PRICED_PRODUCTS', '未找到可查询价格的配件。');

  const cfg = pricingConfig(runtimeEnv);
  let liveResult = null;
  if (cfg.configured) {
    liveResult = await fetchLiveOffers(products, runtimeEnv);
  }

  const offers = {};
  const modes = {};
  let liveCount = 0;
  for (const { id, category, part } of valid) {
    if (!(part.price > 0)) {
      offers[id] = [];
      modes[id] = 'included';
      continue;
    }
    const liveOffers = liveResult?.ok ? liveResult.offersByProduct?.[id] : null;
    if (Array.isArray(liveOffers) && liveOffers.length) {
      offers[id] = sortOffers(liveOffers);
      modes[id] = 'live';
      liveCount += 1;
    } else {
      offers[id] = getReferenceOffersFor(category, part);
      modes[id] = 'reference';
    }
  }

  const mode = liveCount > 0 ? 'live' : 'reference';
  const partial = liveCount > 0 && liveCount < products.length;
  let warning = null;
  if (cfg.configured && liveResult && !liveResult.ok) {
    warning = '实时比价源暂不可用，已回退参考价快照。';
  } else if (partial) {
    warning = '部分配件未取到实时报价，已用参考价补齐。';
  }

  const nowIso = new Date().toISOString();
  return json({
    ok: true,
    mode,
    live: mode === 'live',
    partial,
    providerConfigured: cfg.configured,
    asOf: mode === 'live' ? nowIso : SNAPSHOT_DATE,
    updatedAt: nowIso,
    snapshotDate: SNAPSHOT_DATE,
    requested: products.length,
    liveCount,
    unknownIds,
    warning,
    offers,
    modes,
  });
}

async function handleBenchmark(request) {
  allowMethods(request, ['POST']);
  const body = await readJsonBody(request, 8192);
  const build = resolveBuildFromIds(body.items || body.ids);
  if (!build) throw new HttpError(400, 'INVALID_ITEMS', 'items 需提供完整的 8 大件 ID 映射或 CSV。');
  const compat = checkBuildCompat(build);
  if (!compat.ok) {
    return json({
      ok: false,
      error: 'INCOMPATIBLE_BUILD',
      compat: { ok: false, errors: compat.errors, warnings: compat.warnings, checks: compat.checks },
    }, 422);
  }
  const profileId = body.profileId ?? body.profile;
  const resolution = body.resolution ?? body.res;
  const preference = body.preference ?? body.pref;
  const total = buildTotal(build);
  const desc = describeBuild(build, {
    budget: Number(body.budget) > 0 ? Number(body.budget) : total,
    profileId,
    resolution,
    preference,
    totalOverride: total,
  });
  const mode = ['native', 'upscale', 'upscale_fg'].includes(body.mode) ? body.mode : desc.view.mode;
  const rt = body.rt === undefined ? desc.view.rt : Boolean(body.rt);
  const bench = simulateBenchmark(build, {
    profileId: desc.profileId,
    resolution: body.benchmarkResolution || body.resolution || desc.resolution,
    mode,
    rt,
  });
  return json({
    ok: true,
    itemIds: buildItemIds(build),
    total,
    budget: desc.budget,
    diff: desc.diff,
    profileId: desc.profileId,
    target: {
      resolution: desc.resolution,
      mode: desc.view.mode,
      rt: desc.view.rt,
    },
    fitScore: desc.fitScore,
    fitLabel: desc.fit.label,
    targetMet: desc.targetMet,
    rigScore: desc.rigScore,
    keyMetric: desc.keyMetric,
    compat: {
      ok: true,
      warnings: compat.warnings,
      checks: compat.checks,
      requiredPsu: compat.requiredPsu,
      psuHeadroom: compat.psuHeadroom,
    },
    insights: desc.insights,
    benchmark: bench,
  });
}

async function handleApi(request, url, runtimeEnv) {
  const path = url.pathname.replace(/\/+$/, '') || '/';
  try {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: BASE_HEADERS });
    }
    switch (path) {
      case '/api/health': allowMethods(request, ['GET']); return handleHealth(url, runtimeEnv);
      case '/api/catalog': allowMethods(request, ['GET']); return handleCatalog();
      case '/api/recommend': return await handleRecommend(request, url);
      case '/api/prices': return await handlePrices(request, url, runtimeEnv);
      case '/api/benchmark': return await handleBenchmark(request);
      default: throw new HttpError(404, 'NOT_FOUND', '接口不存在。');
    }
  } catch (error) {
    if (error instanceof HttpError) {
      return json({ ok: false, error: error.code, message: error.message }, error.status);
    }
    return json({ ok: false, error: 'INTERNAL_ERROR', message: '服务暂时不可用，请稍后重试。' }, 500);
  }
}

export default {
  async fetch(request, context = {}, env = {}) {
    const url = new URL(request.url);
    const runtimeEnv = resolveRuntimeEnv(context, env);
    if (url.pathname.startsWith('/api/')) {
      return handleApi(request, url, runtimeEnv);
    }
    return json({ ok: false, error: 'NOT_FOUND', message: '静态资源由 ESA Pages 托管，API 位于 /api/*。' }, 404);
  },
};

export { handleApi };
