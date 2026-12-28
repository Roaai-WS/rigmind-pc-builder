import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import worker from '../functions/index.js';

const SAMPLE_ITEMS = {
  cpu: 'cpu-r5-7500f',
  mobo: 'mobo-maxsun-b650m-terminator',
  gpu: 'gpu-rx-9070-16g',
  ram: 'ram-team-32g-ddr5-6400-c32',
  ssd: 'ssd-wd-sn850x-1tb',
  psu: 'psu-msi-a750gl',
  cooler: 'cooler-thermalright-ax120-r-se',
  case: 'case-sama-m2',
};

async function call(path, init = {}, env = {}, context = {}) {
  const response = await worker.fetch(new Request(`https://rigmind.test${path}`, init), context, env);
  const text = await response.text();
  let body = null;
  try { body = text ? JSON.parse(text) : null; } catch { body = null; }
  return { response, body, text };
}

const postJson = (body) => ({
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(body),
});

async function withPriceServer(handler, run) {
  const server = http.createServer(async (req, res) => {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const raw = Buffer.concat(chunks).toString('utf8');
    let payload = null;
    try { payload = raw ? JSON.parse(raw) : null; } catch { payload = null; }
    handler(req, res, payload);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  try {
    await run(`http://127.0.0.1:${port}/query`, port);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

function readOffersPayload(payload, ids, headers) {
  const offers = {};
  for (const id of ids) {
    const item = payload.items.find((entry) => entry.id === id);
    const base = item.referencePrice;
    offers[id] = [
      { platform: 'jd', price: base * 0.96, shop: '京东自营', title: item.name, url: `https://search.jd.com/Search?keyword=${encodeURIComponent(item.keyword)}`, coupon: '满减券后' },
      { platform: 'pdd', price: base * 0.9, shop: '百亿补贴', title: item.name, url: `https://mobile.yangkeduo.com/search_result.html?search_key=${encodeURIComponent(item.keyword)}`, coupon: '平台券后' },
      { platform: 'taobao', price: base * 0.93, shop: '授权专卖店', title: item.name, url: `https://s.taobao.com/search?q=${encodeURIComponent(item.keyword)}` },
    ];
  }
  return offers;
}

test('health：参考价模式、目录计数、CORS 与无密钥泄露', async () => {
  const { response, body } = await call('/api/health');
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('access-control-allow-origin'), '*');
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.equal(body.ok, true);
  assert.equal(body.service, 'rigmind-api');
  assert.equal(body.pricing.mode, 'reference');
  assert.equal(body.pricing.liveEnabled, false);
  assert.equal(body.pricing.platforms, 6);
  assert.equal(body.counts.cpu, 53);
  assert.equal(body.counts.gpuDiscrete, 38);
  assert.ok(body.endpoints.includes('POST /api/recommend'));
  assert.ok(!JSON.stringify(body).includes('PRICE_API_KEY'));
});

test('health：第三参数 env 启用实时模式，且不泄露密钥', async () => {
  const { body, text } = await call('/api/health', {}, { PRICE_API_URL: 'https://price.example.com/query', PRICE_API_KEY: 'super-secret-key' });
  assert.equal(body.pricing.mode, 'live');
  assert.equal(body.pricing.liveEnabled, true);
  assert.equal(body.pricing.provider, 'custom-batch-aggregator');
  assert.ok(!text.includes('super-secret-key'));
  assert.ok(!text.includes('price.example.com'));
});

test('catalog：目录与性能目标元数据', async () => {
  const { response, body } = await call('/api/catalog');
  assert.equal(response.status, 200);
  assert.equal(body.ok, true);
  assert.equal(body.meta.snapshotDate, '2026-12-28');
  assert.equal(body.categories.length, 8);
  assert.equal(body.profiles.length, 6);
  assert.equal(body.parts.cpu.length, 53);
  assert.equal(body.parts.gpu.length, 48);
});

test('recommend：默认参数、别名参数、预算夹取与缓存', async () => {
  const first = await call('/api/recommend', postJson({}));
  assert.equal(first.response.status, 200);
  assert.equal(first.body.ok, true);
  assert.equal(first.body.input.budget, 8000);
  assert.equal(first.body.input.profileId, 'aaa2k');
  assert.equal(first.body.input.resolution, '1440p');
  assert.equal(first.body.feasible, true);
  assert.ok(first.body.plans.length >= 1 && first.body.plans.length <= 3);
  assert.ok(first.body.meta.poolSize >= 20 && first.body.meta.poolSize < 300, '边缘候选池应保持小规模');
  assert.ok(first.body.plans[0].itemIds.cpu);
  assert.ok(!('build' in first.body.plans[0]), 'API 不应返回完整配件对象');

  const second = await call('/api/recommend', postJson({ budget: 8000, profile: 'aaa2k', res: '1440p', pref: 'balanced' }));
  assert.equal(second.response.status, 200);
  assert.deepEqual(second.body.plans.map((plan) => [plan.key, plan.total]), first.body.plans.map((plan) => [plan.key, plan.total]));

  const clamped = await call('/api/recommend', postJson({ budget: 999999, profileId: 'aaa4k', resolution: '4k', preference: 'upgrade' }));
  assert.equal(clamped.body.input.budget, 40000);
  assert.equal(clamped.body.plans[0].key, 'max');
  assert.ok(clamped.body.plans[0].total <= 40000);

  const low = await call('/api/recommend', postJson({ budget: 2000, profileId: 'aaa4k', resolution: '4k', preference: 'balanced' }));
  assert.equal(low.body.feasible, false);
  assert.ok(low.body.minRequired > 2000);
  assert.ok(low.body.plans.every((plan) => plan.overBudget === true));
});

test('recommend：错误方法与非法请求体', async () => {
  const get = await call('/api/recommend');
  assert.equal(get.response.status, 405);
  assert.equal(get.body.error, 'METHOD_NOT_ALLOWED');

  const bad = await call('/api/recommend', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{oops' });
  assert.equal(bad.response.status, 400);
  assert.equal(bad.body.error, 'INVALID_JSON');

  const array = await call('/api/recommend', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '[]' });
  assert.equal(array.response.status, 400);

  const huge = await call('/api/recommend', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ pad: 'x'.repeat(5000) }) });
  assert.equal(huge.response.status, 413);
  assert.equal(huge.body.error, 'BODY_TOO_LARGE');
});

test('prices：参考价模式（GET/POST、核显、未知 ID、参数校验）', async () => {
  const get = await call('/api/prices?ids=gpu-rx-9070-16g,cpu-r5-7500f,gpu-igpu-780m,not-a-real-part');
  assert.equal(get.response.status, 200);
  assert.equal(get.body.ok, true);
  assert.equal(get.body.mode, 'reference');
  assert.equal(get.body.live, false);
  assert.equal(get.body.providerConfigured, false);
  assert.equal(get.body.asOf, '2026-12-28');
  assert.equal(get.body.offers['gpu-rx-9070-16g'].length, 6);
  assert.equal(get.body.offers['gpu-rx-9070-16g'][0].price, 3999);
  assert.equal(get.body.offers['gpu-rx-9070-16g'][0].lowest, true);
  assert.deepEqual(get.body.offers['gpu-igpu-780m'], []);
  assert.equal(get.body.modes['gpu-igpu-780m'], 'included');
  assert.deepEqual(get.body.unknownIds, ['not-a-real-part']);

  const post = await call('/api/prices', postJson({ ids: ['cpu-r5-7500f'] }));
  assert.equal(post.response.status, 200);
  assert.equal(post.body.offers['cpu-r5-7500f'][0].price, 999);
  assert.equal(post.body.offers['cpu-r5-7500f'].filter((offer) => offer.lowest).length, 1);

  const none = await call('/api/prices');
  assert.equal(none.response.status, 400);
  assert.equal(none.body.error, 'MISSING_IDS');

  const tooMany = await call('/api/prices?ids=' + Array.from({ length: 17 }, (_, i) => `x${i}`).join(','));
  assert.equal(tooMany.response.status, 400);
  assert.equal(tooMany.body.error, 'TOO_MANY_IDS');

  const unknown = await call('/api/prices?ids=nope');
  assert.equal(unknown.response.status, 400);
  assert.equal(unknown.body.error, 'NO_PRICED_PRODUCTS');
});

test('benchmark：兼容方案、不兼容方案与参数校验', async () => {
  const ok = await call('/api/benchmark', postJson({ items: SAMPLE_ITEMS, profileId: 'aaa2k', resolution: '1440p', budget: 8000 }));
  assert.equal(ok.response.status, 200);
  assert.equal(ok.body.ok, true);
  assert.equal(ok.body.total, 7952);
  assert.equal(ok.body.compat.ok, true);
  assert.equal(ok.body.compat.checks.length, 8);
  assert.equal(ok.body.benchmark.games.length, 5);
  assert.equal(ok.body.benchmark.profile, 'aaa2k');
  assert.ok(ok.body.rigScore > 30000);

  const rt = await call('/api/benchmark', postJson({ items: SAMPLE_ITEMS, profileId: 'aaa2k', resolution: '1440p', rt: true }));
  assert.equal(rt.response.status, 200);
  assert.equal(rt.body.benchmark.rt, true);

  const bad = await call('/api/benchmark', postJson({ items: { ...SAMPLE_ITEMS, gpu: 'gpu-rtx-5080-16g' } }));
  assert.equal(bad.response.status, 422);
  assert.equal(bad.body.ok, false);
  assert.equal(bad.body.error, 'INCOMPATIBLE_BUILD');
  assert.ok(bad.body.compat.errors.some((item) => item.code === 'PSU_TOO_SMALL'));

  const invalid = await call('/api/benchmark', postJson({ items: ['bad'] }));
  assert.equal(invalid.response.status, 400);
  assert.equal(invalid.body.error, 'INVALID_ITEMS');
});

test('prices：实时比价（第三参数 env、Bearer 鉴权、各平台最低价与低价排序）', async () => {
  let seenAuth = null;
  let seenPayload = null;
  await withPriceServer((req, res, payload) => {
    seenAuth = req.headers.authorization;
    seenPayload = payload;
    if (req.headers.authorization !== 'Bearer unit-secret') {
      res.writeHead(401, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: 'unauthorized' }));
      return;
    }
    const ids = payload.items.map((item) => item.id);
    // 同一平台返回两条，验证只保留平台最低价
    const offers = readOffersPayload(payload, ids, req.headers);
    offers[ids[0]].push({ platform: 'jd', price: offers[ids[0]][0].price + 123, shop: '京东第三方' });
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ data: { offers } }));
  }, async (url) => {
    const ids = ['gpu-rx-9070-16g', 'cpu-r5-7500f'];
    const env = { PRICE_API_URL: url, PRICE_API_KEY: 'unit-secret', PRICE_API_TIMEOUT_MS: 3000 };
    const { response, body } = await call('/api/prices', postJson({ ids }), env);
    assert.equal(response.status, 200);
    assert.equal(seenAuth, 'Bearer unit-secret');
    assert.deepEqual(seenPayload.platforms, ['jd', 'tmall', 'pdd', 'taobao', 'suning', 'douyin']);
    assert.equal(seenPayload.currency, 'CNY');
    assert.equal(seenPayload.items.length, 2);
    assert.equal(seenPayload.items[0].id, 'gpu-rx-9070-16g');
    assert.equal(body.mode, 'live');
    assert.equal(body.live, true);
    assert.equal(body.partial, false);
    assert.equal(body.providerConfigured, true);
    assert.equal(body.liveCount, 2);
    assert.equal(body.requested, 2);
    assert.equal(body.modes['gpu-rx-9070-16g'], 'live');
    assert.notEqual(body.asOf, '2026-12-28');

    const gpuOffers = body.offers['gpu-rx-9070-16g'];
    assert.equal(gpuOffers.length, 3, '同一平台只保留最低价');
    assert.equal(gpuOffers[0].platform, 'pdd');
    assert.equal(gpuOffers[0].price, Math.round(3999 * 0.9 * 100) / 100);
    assert.equal(gpuOffers.filter((offer) => offer.lowest).length, 1);
    assert.ok(gpuOffers.every((offer) => offer.live === true && offer.reference === false));
  });
});

test('prices：实时比价部分缺失时回退参考价并标记 partial', async () => {
  await withPriceServer((req, res, payload) => {
    const gpuId = 'gpu-rx-9070-16g';
    const offers = { [gpuId]: [{ platform: 'jd', price: 3888, shop: '京东自营', title: 'GPU', url: 'https://item.jd.com/1.html' }] };
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ offers }));
  }, async (url) => {
    const env = { PRICE_API_URL: url };
    const { body } = await call('/api/prices', postJson({ ids: ['gpu-rx-9070-16g', 'cpu-r5-7500f'] }), env);
    assert.equal(body.mode, 'live');
    assert.equal(body.partial, true);
    assert.equal(body.liveCount, 1);
    assert.equal(body.requested, 2);
    assert.equal(body.modes['gpu-rx-9070-16g'], 'live');
    assert.equal(body.modes['cpu-r5-7500f'], 'reference');
    assert.match(body.warning, /部分配件未取到实时报价/);
    assert.equal(body.offers['cpu-r5-7500f'][0].price, 999);
    assert.equal(body.offers['gpu-rx-9070-16g'][0].live, true);
  });
});

test('prices：聚合源失败、鉴权失败、空响应均安全回退参考价', async () => {
  const env = (url, key = '') => ({ PRICE_API_URL: url, PRICE_API_KEY: key, PRICE_API_TIMEOUT_MS: 3000 });
  await withPriceServer((req, res) => {
    res.writeHead(500, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'boom' }));
  }, async (url) => {
    const { response, body } = await call('/api/prices', postJson({ ids: ['cpu-r5-7500f'] }), env(url));
    assert.equal(response.status, 200);
    assert.equal(body.ok, true);
    assert.equal(body.mode, 'reference');
    assert.equal(body.providerConfigured, true);
    assert.equal(body.liveCount, 0);
    assert.match(body.warning, /实时比价源暂不可用/);
    assert.equal(body.offers['cpu-r5-7500f'][0].price, 999);
  });

  await withPriceServer((req, res) => {
    res.writeHead(401, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'unauthorized' }));
  }, async (url) => {
    const { body } = await call('/api/prices', postJson({ ids: ['cpu-r5-7500f'] }), env(url, 'wrong-key'));
    assert.equal(body.mode, 'reference');
    assert.match(body.warning, /实时比价源暂不可用/);
  });

  await withPriceServer((req, res) => {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ offers: {} }));
  }, async (url) => {
    const { body } = await call('/api/prices', postJson({ ids: ['cpu-r5-7500f'] }), env(url));
    assert.equal(body.mode, 'reference');
    assert.equal(body.providerConfigured, true);
    assert.match(body.warning, /实时比价源暂不可用/);
  });
});

test('prices：旧运行时把 env 放在第二个参数时也能读取实时配置', async () => {
  await withPriceServer((req, res, payload) => {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ results: [{ id: 'cpu-r5-7500f', offers: [{ platform: 'suning', price: 950, shop: '苏宁自营', url: 'javascript:alert(1)' }] }] }));
  }, async (url) => {
    const env = { PRICE_API_URL: url };
    const response = await worker.fetch(new Request('https://rigmind.test/api/prices?ids=cpu-r5-7500f'), env);
    const body = await response.json();
    assert.equal(body.mode, 'live');
    assert.equal(body.offers['cpu-r5-7500f'][0].price, 950);
    assert.match(body.offers['cpu-r5-7500f'][0].url, /^https:\/\/search\.suning\.com\//, '非法协议链接应回退到搜索页');
  });
});

test('路由、OPTIONS 预检与 404', async () => {
  const options = await call('/api/recommend', { method: 'OPTIONS' });
  assert.equal(options.response.status, 204);
  assert.equal(options.response.headers.get('access-control-allow-methods'), 'GET,POST,OPTIONS');

  const unknown = await call('/api/does-not-exist');
  assert.equal(unknown.response.status, 404);
  assert.equal(unknown.body.error, 'NOT_FOUND');

  const healthPost = await call('/api/health', { method: 'POST' });
  assert.equal(healthPost.response.status, 405);

  const staticPath = await call('/index.html');
  assert.equal(staticPath.response.status, 404);
  assert.equal(staticPath.body.ok, false);
});
