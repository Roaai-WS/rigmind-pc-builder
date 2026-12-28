/**
 * 一键装机规划器
 * 1) 枚举 CPU × 内存 × 显卡 × 支撑平台（smart / plus 两档） × SSD；
 * 2) 用兼容性规则保证每套方案 8/8 通过；
 * 3) 依据目标拟合分、预算上限与装机偏好挑出 3 套差异化方案。
 * 纯计算、无运行时依赖，浏览器和 ESA 边缘函数共用。
 */
import { PARTS, CATEGORY_KEYS, getPart } from './catalog.js';
import {
  BUDGET_MIN, BUDGET_MAX, DEFAULT_INPUT, getProfile, normalizePreference,
  normalizeResolution, getDefaultView, resolutionMeta, PROFILE_LIST,
} from './profiles.js';
import { requiredPsuWattage, checkBuildCompat } from './compat.js';
import { fitVerdict, simulateBenchmark, ramIndex } from './benchmark.js';

const PLAN_META = {
  max: { name: '满血推荐', badge: '首选推荐', tagline: '预算内，把目标性能拉满' },
  sweet: { name: '甜点均衡', badge: '均衡之选', tagline: '少花一点，核心体验不掉档' },
  saver: { name: '省钱轻装', badge: '省钱之选', tagline: '收紧预算，把核心性能留住' },
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/* ------------------------------------------------------------------ */
/* 单套配置工具                                                        */
/* ------------------------------------------------------------------ */

export function buildTotal(build) {
  return CATEGORY_KEYS.reduce((sum, key) => sum + (build[key]?.price || 0), 0);
}

export function buildIdString(build) {
  return CATEGORY_KEYS.map((key) => build[key].id).join(',');
}

export function buildItemIds(build) {
  const out = {};
  for (const key of CATEGORY_KEYS) out[key] = build[key].id;
  return out;
}

export function buildKey(build) {
  return buildIdString(build);
}

/** 从 {cpu:'...', ...} 或 CSV 字符串解析为配件对象；无效返回 null */
export function resolveBuildFromIds(source) {
  if (!source) return null;
  if (typeof source === 'object' && !Array.isArray(source)) {
    const build = {};
    for (const key of CATEGORY_KEYS) {
      const part = getPart(key, source[key]);
      if (!part) return null;
      build[key] = part;
    }
    return build;
  }
  const ids = Array.isArray(source) ? source : String(source).split(',');
  if (ids.length !== CATEGORY_KEYS.length) return null;
  const build = {};
  for (let i = 0; i < CATEGORY_KEYS.length; i += 1) {
    const key = CATEGORY_KEYS[i];
    const part = getPart(key, String(ids[i] || '').trim());
    if (!part) return null;
    build[key] = part;
  }
  return build;
}

/* ------------------------------------------------------------------ */
/* 枚举与支撑配件选择                                                  */
/* ------------------------------------------------------------------ */

function plusCoolerScore(cpu, cooler) {
  const isAio = cooler.radiator > 0;
  if (cpu.peak >= 180) {
    return (isAio ? 1000 : 0) + (cooler.radiator === 360 ? 200 : 0) + cooler.tdp * 0.2 - cooler.price * 0.05 - cooler.noise * 2;
  }
  if (cpu.peak >= 140) {
    if (cooler.type.includes('双塔')) return 500 + (40 - cooler.noise) * 10 + cooler.tdp * 0.5 - cooler.price * 0.2;
    if (isAio) return 300 + cooler.tdp * 0.5 - cooler.price * 0.3;
    return cooler.tdp * 0.5 - cooler.price * 0.3;
  }
  return (40 - cooler.noise) * 20 - cooler.price * 0.25 + cooler.tdp * 0.1;
}

function plusCaseScore(pcCase) {
  return pcCase.airflow * 10 + pcCase.includedFans * 2
    + (pcCase.formFactors.includes('ATX') ? 4 : 0) - pcCase.price * 0.01;
}

/* 支撑配件预排序：避免在每次 chooseSupport 里重复 filter / sort */
const COOLERS_BY_PRICE = [...PARTS.cooler].sort((a, b) => a.price - b.price || a.noise - b.noise);
const CASES_BY_PRICE = [...PARTS.case].sort((a, b) => a.price - b.price || b.airflow - a.airflow);
const CASES_BY_PLUS = [...PARTS.case].sort((a, b) => plusCaseScore(b) - plusCaseScore(a) || a.price - b.price);
const PSUS_BY_POWER = [...PARTS.psu].sort((a, b) => a.wattage - b.wattage || a.price - b.price);
const PSUS_BY_PRICE = [...PARTS.psu].sort((a, b) => a.price - b.price || b.wattage - a.wattage);
const PLUS_COOLER_ORDER = new Map();

function plusCoolersForPeak(peak) {
  let order = PLUS_COOLER_ORDER.get(peak);
  if (!order) {
    order = [...PARTS.cooler].sort((a, b) => plusCoolerScore({ peak }, b) - plusCoolerScore({ peak }, a) || a.price - b.price);
    PLUS_COOLER_ORDER.set(peak, order);
  }
  return order;
}

/** 在给定 CPU / 主板 / 显卡下，选出散热、机箱、电源的支撑组合（纯函数，按属性缓存） */
function computeSupport(cpu, mobo, gpu, policy) {
  const reqPsu = requiredPsuWattage({ cpu, gpu });
  const needAtx3 = gpu.tdp >= 300;
  let psu = null;
  if (policy === 'smart') {
    for (const candidate of PSUS_BY_POWER) {
      if (candidate.wattage >= reqPsu && (!needAtx3 || candidate.atx3)) {
        psu = candidate;
        break;
      }
    }
  } else {
    const upgradedMin = Math.min(1200, reqPsu + 100);
    for (const candidate of PSUS_BY_PRICE) {
      if (candidate.wattage >= upgradedMin && (!needAtx3 || candidate.atx3)) {
        psu = candidate;
        break;
      }
    }
    if (!psu) {
      for (const candidate of PSUS_BY_PRICE) {
        if (candidate.wattage >= reqPsu && (!needAtx3 || candidate.atx3)) {
          psu = candidate;
          break;
        }
      }
    }
  }
  if (!psu) return null;

  const coolerOrder = policy === 'smart' ? COOLERS_BY_PRICE : plusCoolersForPeak(cpu.peak);
  const caseOrder = policy === 'smart' ? CASES_BY_PRICE : CASES_BY_PLUS;
  let cooler = null;
  let pcCase = null;
  for (const candidate of coolerOrder) {
    if (!candidate.sockets.includes(cpu.socket)) continue;
    if (candidate.tdp < cpu.peak) continue;
    if (candidate.stockOnly && !cpu.coolerIncluded) continue;
    for (const chassis of caseOrder) {
      if (!chassis.formFactors.includes(mobo.formFactor)) continue;
      if (!gpu.integrated && chassis.maxGpuLen < gpu.length) continue;
      if (candidate.radiator > 0 ? chassis.maxRad < candidate.radiator : chassis.maxCoolerHeight < candidate.height) continue;
      cooler = candidate;
      pcCase = chassis;
      break;
    }
    if (cooler) break;
  }
  if (!cooler) return null;
  return { mobo, cooler, case: pcCase, psu };
}

/* 支撑组合只与 (cpu, mobo, gpu, policy) 有关，跨请求复用同一份缓存 */
const SUPPORT_CACHE = new Map();

function chooseSupport(cpu, mobo, gpu, policy) {
  const key = `${cpu.id}|${mobo.id}|${gpu.id}|${policy}`;
  let support = SUPPORT_CACHE.get(key);
  if (support === undefined) {
    support = computeSupport(cpu, mobo, gpu, policy);
    SUPPORT_CACHE.set(key, support);
  }
  return support;
}

/**
 * 「木桶」平衡惩罚：运行在排序分上，不改变展示的目标拟合分。
 * 防止预算极限时把旗舰显卡和入门 CPU / 入门主板硬凑在一起。
 */
function balancePenalty(build, profileId, resolution) {
  const { cpu, gpu, ram } = build;
  if (profileId === 'office' || gpu.integrated) return 0;
  const gpuRel = Math.max(0.5, gpu.ts / 13800);
  // 单条内存 = 单通道，会明显拖累独显游戏帧率，只建议在极低预算时出现
  const singleChannelPenalty = ram.sticks < 2 ? 6 : 0;

  if (profileId === 'creator') {
    const expectedMulti = 12000 * Math.pow(gpuRel, 0.6);
    return singleChannelPenalty + Math.max(0, expectedMulti * 0.85 - cpu.cbM) / 1000 * 2.5;
  }

  const table = {
    esports: { '1080p': [72, 18], '1440p': [72, 15], '4k': [72, 14] },
    aaa2k: { '1080p': [72, 18], '1440p': [72, 16], '4k': [70, 13] },
    aaa4k: { '1080p': [72, 18], '1440p': [72, 16], '4k': [70, 13] },
    balanced: { '1080p': [72, 17], '1440p': [72, 15], '4k': [70, 13] },
  };
  const row = table[profileId] || table.aaa2k;
  const [base, slope] = row[resolution] || row['1440p'];
  const ideal = base + slope * Math.pow(gpuRel, 0.7);
  return singleChannelPenalty + Math.max(0, ideal * 0.92 - cpu.game);
}

function preferenceBonus(build, profileId, preference) {
  const { cpu, mobo, psu, cooler, case: pcCase, ssd } = build;
  if (preference === 'upgrade') {
    let bonus = 0;
    if (cpu.socket === 'AM5' || cpu.socket === 'LGA1851') bonus += 1.5;
    if (mobo.ramSlots >= 4 && mobo.wifi) bonus += 1.0;
    if (psu.wattage - requiredPsuWattage(build) >= 100) bonus += 0.8;
    if (pcCase.formFactors.includes('ATX')) bonus += 0.7;
    if (ssd?.iface === 'PCIe 5.0') bonus += 0.3;
    return bonus;
  }
  if (preference === 'balanced') {
    let bonus = 0;
    if (cooler.noise <= 32) bonus += 0.8;
    if (mobo.wifi) bonus += 0.6;
    if (psu.wattage - requiredPsuWattage(build) >= 100) bonus += 0.4;
    if (pcCase.includedFans >= 2) bonus += 0.4;
    return bonus;
  }
  return 0;
}

/** 将候选插入「按比较器排序」的小容量 Top 列表（最差项在末尾） */
function offerTop(bucket, item, compare, limit) {
  const size = bucket.length;
  if (size >= limit && compare(item, bucket[size - 1]) >= 0) return;
  let lo = 0;
  let hi = size;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (compare(bucket[mid], item) <= 0) lo = mid + 1;
    else hi = mid;
  }
  bucket.splice(lo, 0, item);
  if (bucket.length > limit) bucket.length = limit;
}

/**
 * 内存 + 固态组合包：同一内存类型下把 ram × ssd 合并为 (price, fitAdd, bonusAdd, singleChannel)。
 * 只保留帕累托前沿——价格更低、拟合更高、加成更高且不增加单通道惩罚的组合才会留下，
 * 被支配的组合在任何预算 / 方案桶里都不可能胜出。
 */
const MEMORY_BUNDLE_CACHE = new Map();

function buildMemoryBundles(profile, preference, ramType) {
  const cacheKey = `${profile.id}|${preference}|${ramType}`;
  let cached = MEMORY_BUNDLE_CACHE.get(cacheKey);
  if (cached) return cached;

  const { weights, ref } = profile;
  const clampRatio = (value, limit) => Math.min(1.25, Math.max(0, value / (limit || 1)));
  const wRam = weights.ramIndex || 0;
  const wSsdScore = weights.ssdScore || 0;
  const wSsdCap = weights.ssdCapacity || 0;
  const round3 = (value) => Math.round(value * 1000) / 1000;

  const ssdFactors = PARTS.ssd.map((ssd) => ({
    ssd,
    price: ssd.price,
    fitAdd: round3(
      wSsdScore * clampRatio(ssd.score, ref.ssdScore)
      + wSsdCap * clampRatio(ssd.capacity, ref.ssdCapacity),
    ),
    bonusAdd: preference === 'upgrade' && ssd.iface === 'PCIe 5.0' ? 0.3 : 0,
  }));

  const list = [];
  for (const ram of PARTS.ram) {
    if (ram.type !== ramType) continue;
    const ramFit = round3(wRam * clampRatio(ramIndex(ram), ref.ramIndex));
    const singleChannel = ram.sticks < 2;
    for (const factor of ssdFactors) {
      list.push({
        ram,
        ssd: factor.ssd,
        price: ram.price + factor.price,
        fitAdd: ramFit + factor.fitAdd,
        bonusAdd: factor.bonusAdd,
        singleChannel,
      });
    }
  }
  list.sort((a, b) => (
    a.price - b.price
    || b.fitAdd - a.fitAdd
    || b.bonusAdd - a.bonusAdd
    || (a.singleChannel - b.singleChannel)
  ));

  // 帕累托前沿：A 支配 B 当且仅当 A 不贵于 B，且拟合 / 加成不差、单通道惩罚不重。
  // FIT_EPS 允许用最多 2 个拟合分（满分 125）的近似损失换掉更贵的组合，
  // 把前沿从 40~50 个压到 10 个左右，显著降低 ESA 边缘 CPU 消耗。
  const FIT_EPS = 0.02;
  const frontier = [];
  for (const candidate of list) {
    let dominated = false;
    for (const kept of frontier) {
      if (kept.price <= candidate.price
        && kept.fitAdd >= candidate.fitAdd - FIT_EPS
        && kept.bonusAdd >= candidate.bonusAdd - 1e-9
        && (!kept.singleChannel || candidate.singleChannel)) {
        dominated = true;
        break;
      }
    }
    if (!dominated) frontier.push(candidate);
  }
  MEMORY_BUNDLE_CACHE.set(cacheKey, frontier);
  return frontier;
}

/** 按主板插槽 / 容量上限裁剪后的组合包（同样跨请求缓存） */
const MEMORY_MOBO_CACHE = new Map();

function memoryBundlesForMobo(profile, preference, ramType, mobo) {
  const cacheKey = `${profile.id}|${preference}|${ramType}|${mobo.id}`;
  let list = MEMORY_MOBO_CACHE.get(cacheKey);
  if (!list) {
    list = buildMemoryBundles(profile, preference, ramType).filter((bundle) => (
      bundle.ram.sticks <= mobo.ramSlots && bundle.ram.capacity <= mobo.maxMemory
    ));
    MEMORY_MOBO_CACHE.set(cacheKey, list);
  }
  return list;
}

/* 主板选择只与 (cpu, ramType, 策略) 有关：静态数据，跨请求缓存 */
const MOBO_PICK_CACHE = new Map();

function pickMobos(cpu, ramType) {
  const key = `${cpu.id}|${ramType}`;
  let pick = MOBO_PICK_CACHE.get(key);
  if (pick !== undefined) return pick;
  const mobos = PARTS.mobo.filter((mobo) => (
    mobo.socket === cpu.socket
    && mobo.ramType === ramType
    && cpu.ramTypes.includes(mobo.ramType)
    && !(cpu.peak >= 130 && mobo.vrmTier < 2)
  ));
  if (!mobos.length) {
    MOBO_PICK_CACHE.set(key, null);
    return null;
  }
  let smartMobo = mobos[0];
  for (const mobo of mobos) {
    if (mobo.price < smartMobo.price || (mobo.price === smartMobo.price && mobo.vrmTier > smartMobo.vrmTier)) {
      smartMobo = mobo;
    }
  }
  let plusMobo = null;
  for (const mobo of mobos) {
    if (!mobo.wifi || mobo.ramSlots < 4) continue;
    if (!plusMobo || mobo.price < plusMobo.price || (mobo.price === plusMobo.price && mobo.vrmTier > plusMobo.vrmTier)) {
      plusMobo = mobo;
    }
  }
  if (!plusMobo) {
    for (const mobo of mobos) {
      if (!plusMobo || mobo.vrmTier > plusMobo.vrmTier || (mobo.vrmTier === plusMobo.vrmTier && mobo.price < plusMobo.price)) {
        plusMobo = mobo;
      }
    }
  }
  pick = { smartMobo, plusMobo };
  MOBO_PICK_CACHE.set(key, pick);
  return pick;
}

// 支撑配件（电源 + 散热 + 机箱）的最低可能花费，用于在调用 chooseSupport 前做安全剪枝
const MIN_SUPPORT_PRICE = PSUS_BY_PRICE[0].price + COOLERS_BY_PRICE[0].price + CASES_BY_PRICE[0].price;

/**
 * 边缘函数精简候选集：ESA 免费版对单次请求 CPU 极敏感，穷举全量 398 件目录会触发资源限制。
 * 这里只收敛「CPU × 显卡」两端，主板 / 内存 / 固态 / 电源 / 散热 / 机箱仍扫描全量目录；
 * 列表由全量规划矩阵（234 组预算×目标×偏好）中实际入选的主力型号减去长尾型号得到，
 * 浏览器与本地运行默认仍使用全量目录（lite = false）。
 */
const LITE_CPU_IDS = new Set([
  'cpu-r5-5600', 'cpu-r5-5600x', 'cpu-r5-5500gt', 'cpu-r5-5700x',
  'cpu-r5-7500f', 'cpu-r5-8400f', 'cpu-r5-9600', 'cpu-r5-9600x', 'cpu-r7-9700x',
  'cpu-r7-9800x3d', 'cpu-r9-9900x', 'cpu-r9-9900x3d', 'cpu-r9-9950x', 'cpu-r9-9950x3d',
  'cpu-i3-12100f', 'cpu-i5-12400f', 'cpu-i5-12490f', 'cpu-i5-14600kf', 'cpu-i7-13700kf',
  'cpu-i7-14700kf', 'cpu-i9-13900k', 'cpu-i9-14900k', 'cpu-ultra7-265kf', 'cpu-ultra9-285k',
]);
const LITE_GPU_IDS = new Set([
  'gpu-rx-6500-xt-4g', 'gpu-arc-a380-6g', 'gpu-rx-6600-8g', 'gpu-arc-b570-10g', 'gpu-arc-b580-12g',
  'gpu-rtx-4060-8g', 'gpu-rx-9060-xt-16g', 'gpu-rtx-5060-ti-16g', 'gpu-rx-7700-xt-12g',
  'gpu-rx-7900-gre-16g', 'gpu-rx-9070-gre-12g', 'gpu-rx-9070-16g', 'gpu-rx-9070-xt-16g',
  'gpu-rx-7900-xt-20g', 'gpu-rx-7900-xtx-24g', 'gpu-rtx-5070-ti-16g', 'gpu-rtx-5070-ti-super-24g',
  'gpu-rtx-5080-16g', 'gpu-rtx-5080-super-24g', 'gpu-rtx-5090-32g',
]);

/**
 * 枚举候选池（按唯一配置去重）
 * 边缘函数 CPU 上限只有 100ms：不穷举全部组合，而是在扫描时
 * 1) 用「内存 + 固态」帕累托组合包把内层循环缩小约一个数量级；
 * 2) 支撑配件选择预排序并缓存；
 * 3) 只保留「预算内最优 / 甜点 / 省钱 / 临近预算 / 最便宜」几组 Top 候选。
 */
export function enumerateBuilds({ budget, profileId, preference, resolution, priceCap, lite = false }) {
  const profile = getProfile(profileId);
  const targetResolution = normalizeResolution(resolution, profile.id);
  // 可行预算只需扫描 ≤ 预算的配置；低于门槛时才扩大到预算附近。
  const maxPoolPrice = priceCap ?? Math.max(Math.round(budget * 1.5), 5200);
  const igpuCpuIds = new Set(
    PARTS.gpu.filter((gpu) => gpu.integrated).flatMap((gpu) => gpu.igpuFor || []),
  );
  const useLite = lite && !profile.integratedOnly;
  const gpuPool = PARTS.gpu.filter((gpu) => (profile.integratedOnly ? gpu.integrated : !gpu.integrated)
    && (!useLite || LITE_GPU_IDS.has(gpu.id)));
  const cpuPool = PARTS.cpu.filter((cpu) => (!profile.integratedOnly || igpuCpuIds.has(cpu.id))
    && (!useLite || LITE_CPU_IDS.has(cpu.id)));

  const weights = profile.weights;
  const ref = profile.ref;
  const ratioCache = new Map();
  const getRatio = (key, value) => {
    const cacheKey = `${key}:${value}`;
    let result = ratioCache.get(cacheKey);
    if (result === undefined) {
      result = Math.min(1.25, Math.max(0, value / (ref[key] || 1)));
      ratioCache.set(cacheKey, result);
    }
    return result;
  };

  // 显卡按目标拟合权重预计算，循环内只做加法
  const gpuWeightedById = new Map();
  for (const gpu of gpuPool) {
    const gpuWeighted = (weights.gpuTs || 0) * getRatio('gpuTs', gpu.ts)
      + (weights.gpuRt || 0) * getRatio('gpuRt', gpu.rt || 0)
      + (weights.vram || 0) * getRatio('vram', gpu.vram || 0);
    gpuWeightedById.set(gpu.id, gpuWeighted);
  }
  const twoStickRam = { sticks: 2 };

  // Top 候选桶：控制内存与排序开销，同时覆盖三档方案与门槛兜底
  const cap92 = budget * 0.92;
  const cap82 = budget * 0.82;
  const inv28 = 28 / budget;
  const inv10 = 10 / budget;
  const nearCapGuess = Math.min(maxPoolPrice, Math.max(Math.round(budget * 2.4), 5200));
  const LIMIT = {
    rankBudget: 20, value92: 36, rank92: 16, value82: 28, rank82: 10, near: 24, cheap: 6,
  };
  const buckets = {
    rankBudget: [], value92: [], rank92: [], value82: [], rank82: [], near: [], cheap: [],
  };
  const cmpRank = (a, b) => b.rank - a.rank || a.total - b.total || b.fit - a.fit;
  const cmpCheap = (a, b) => a.total - b.total || b.rank - a.rank;
  const cmpValue92 = (a, b) => b.value92 - a.value92 || a.total - b.total;
  const cmpValue82 = (a, b) => b.value82 - a.value82 || a.total - b.total;

  for (const cpu of cpuPool) {
    const cpuWeighted = (weights.cpuGaming || 0) * getRatio('cpuGaming', cpu.game)
      + (weights.cpuSingle || 0) * getRatio('cpuSingle', cpu.cb1)
      + (weights.cpuMulti || 0) * getRatio('cpuMulti', cpu.cbM);

    for (const ramType of cpu.ramTypes) {
      const moboPick = pickMobos(cpu, ramType);
      if (!moboPick) continue;
      const smartMobo = moboPick.smartMobo;
      const plusMobo = moboPick.plusMobo;
      // 两种支撑策略的组合包在这里只取一次，避免在 GPU × 策略的内层循环里反复查缓存
      const smartBundles = memoryBundlesForMobo(profile, preference, ramType, smartMobo);
      const plusBundles = memoryBundlesForMobo(profile, preference, ramType, plusMobo);

      // 非办公目标下所有 CPU 共用同一份独显列表，无需为每个 CPU 重新过滤
      const gpuOptions = profile.integratedOnly
        ? gpuPool.filter((gpu) => (gpu.igpuFor || []).includes(cpu.id))
        : gpuPool;

      for (const gpu of gpuOptions) {
        const baseWeighted = cpuWeighted + (gpuWeightedById.get(gpu.id) || 0);
        const expectedMulti = gpu.integrated ? 0 : 12000 * Math.pow(Math.max(0.5, gpu.ts / 13800), 0.6);
        const creatorPenalty = profile.id === 'creator'
          ? Math.max(0, expectedMulti * 0.85 - cpu.cbM) / 1000 * 2.5
          : null;

        for (const policy of ['smart', 'plus']) {
          const mobo = policy === 'smart' ? smartMobo : plusMobo;
          const bundles = policy === 'smart' ? smartBundles : plusBundles;
          if (!bundles.length) continue;
          // 用全局最低支撑价先做一次安全剪枝，避免为必然超预算的显卡计算支撑组合
          if (cpu.price + mobo.price + gpu.price + MIN_SUPPORT_PRICE + bundles[0].price > maxPoolPrice) continue;
          const support = chooseSupport(cpu, mobo, gpu, policy);
          if (!support) continue;

          const basePrice = cpu.price + mobo.price + gpu.price
            + support.psu.price + support.cooler.price + support.case.price;
          if (basePrice + bundles[0].price > maxPoolPrice) continue;

          const baseBuild = {
            cpu, mobo, gpu, ram: twoStickRam, psu: support.psu, cooler: support.cooler, case: support.case,
          };
          const penaltyBase = creatorPenalty !== null
            ? creatorPenalty
            : balancePenalty(baseBuild, profile.id, targetResolution);
          const bonusBase = preferenceBonus(baseBuild, profile.id, preference);

          for (let b = 0; b < bundles.length; b += 1) {
            const bundle = bundles[b];
            const total = basePrice + bundle.price;
            if (total > maxPoolPrice) break;
            const fitRaw = (baseWeighted + bundle.fitAdd) * 100;
            const rawPenalty = penaltyBase + (bundle.singleChannel ? 6 : 0);
            const rawRank = fitRaw + bonusBase + bundle.bonusAdd - rawPenalty;
            const withinBudget = total <= budget;
            const within92 = total <= cap92;
            const within82 = total <= cap82;
            const withinNear = total <= nearCapGuess;

            // 先做标量比较，只有可能进入 Top 桶的候选才创建对象
            let qualifies = buckets.cheap.length < LIMIT.cheap;
            if (!qualifies) {
              const lastCheap = buckets.cheap[buckets.cheap.length - 1];
              qualifies = total < lastCheap.total || (total === lastCheap.total && rawRank > lastCheap.rank);
            }
            if (!qualifies && withinBudget) {
              const last = buckets.rankBudget[LIMIT.rankBudget - 1];
              qualifies = !last || rawRank > last.rank || (rawRank === last.rank && total < last.total);
            }
            if (!qualifies && within92) {
              const v = rawRank - total * inv28;
              const lastV = buckets.value92[LIMIT.value92 - 1];
              const lastR = buckets.rank92[LIMIT.rank92 - 1];
              qualifies = !lastV || v > lastV.value92 || (v === lastV.value92 && total < lastV.total)
                || !lastR || rawRank > lastR.rank || (rawRank === lastR.rank && total < lastR.total);
            }
            if (!qualifies && within82) {
              const v = rawRank - total * inv10;
              const lastV = buckets.value82[LIMIT.value82 - 1];
              const lastR = buckets.rank82[LIMIT.rank82 - 1];
              qualifies = !lastV || v > lastV.value82 || (v === lastV.value82 && total < lastV.total)
                || !lastR || rawRank > lastR.rank || (rawRank === lastR.rank && total < lastR.total);
            }
            if (!qualifies && withinNear) {
              const lastN = buckets.near[LIMIT.near - 1];
              qualifies = !lastN || rawRank > lastN.rank || (rawRank === lastN.rank && total < lastN.total);
            }
            if (!qualifies) continue;

            const candidate = {
              cpu, mobo, gpu, ram: bundle.ram, ssd: bundle.ssd, psu: support.psu, cooler: support.cooler, case: support.case,
              total,
              fit: Math.round(fitRaw * 10) / 10,
              bonus: bonusBase + bundle.bonusAdd,
              penalty: Math.round(rawPenalty * 100) / 100,
              rank: Math.round(rawRank * 100) / 100,
              value92: within92 ? rawRank - total * inv28 : 0,
              value82: within82 ? rawRank - total * inv10 : 0,
            };
            offerTop(buckets.cheap, candidate, cmpCheap, LIMIT.cheap);
            if (withinBudget) offerTop(buckets.rankBudget, candidate, cmpRank, LIMIT.rankBudget);
            if (within92) {
              offerTop(buckets.value92, candidate, cmpValue92, LIMIT.value92);
              offerTop(buckets.rank92, candidate, cmpRank, LIMIT.rank92);
            }
            if (within82) {
              offerTop(buckets.value82, candidate, cmpValue82, LIMIT.value82);
              offerTop(buckets.rank82, candidate, cmpRank, LIMIT.rank82);
            }
            if (withinNear) offerTop(buckets.near, candidate, cmpRank, LIMIT.near);
          }
        }
      }
    }
  }

  // 仅对入选候选生成 build 对象与唯一 key
  const resultMap = new Map();
  for (const bucket of Object.values(buckets)) {
    for (const item of bucket) {
      const build = {
        cpu: item.cpu, mobo: item.mobo, gpu: item.gpu, ram: item.ram, ssd: item.ssd, psu: item.psu, cooler: item.cooler, case: item.case,
      };
      const key = buildKey(build);
      if (resultMap.has(key)) continue;
      resultMap.set(key, {
        key, build, total: item.total, fit: item.fit, bonus: item.bonus, penalty: item.penalty, rank: item.rank,
      });
    }
  }
  return [...resultMap.values()];
}

/* ------------------------------------------------------------------ */
/* 方案描述（API 与前端共用）                                          */
/* ------------------------------------------------------------------ */

function buildAdviceLine(build, sim, context) {
  const { cpu, gpu, mobo, ram, ssd, psu } = build;
  const { profile, preference, resolution, overBudget } = context;
  if (profile.id === 'office' && gpu.integrated) {
    return `采用 ${cpu.name} 核显方案，无独立显卡，${ram.capacity}GB 内存 + ${ssd.capacityLabel} 固态，功耗与噪音更易控制。`;
  }
  if (preference === 'upgrade' && (cpu.socket === 'AM5' || cpu.socket === 'LGA1851')) {
    return `${cpu.socket} 新平台 + ${mobo.ramSlots} 槽主板 + ${psu.wattage}W 电源（余量 ${sim.summary.psuHeadroom}W），为后续升级留出空间。`;
  }
  if (ram.sticks < 2) {
    return `${ram.capacity}GB 单通道内存会限制部分游戏帧率，建议后续再加装一条同规格内存组成双通道。`;
  }
  if (profile.id === 'creator') {
    return `${cpu.cores} 核处理器 + ${ram.capacity}GB 内存 + ${ssd.capacityLabel} 固态，4K 视频导出约 ${sim.productivity.videoExportMin} 分钟。`;
  }
  if (overBudget) {
    return `当前总价已超出预算，电源余量 ${sim.summary.psuHeadroom}W；可换回更便宜的配件，或提高预算解锁这一档性能。`;
  }
  if (sim.bottleneck.tone === 'warn' || sim.bottleneck.tone === 'ok') {
    return `${sim.bottleneck.advice} 电源余量 ${sim.summary.psuHeadroom}W。`;
  }
  const resShort = resolutionMeta(resolution).short;
  return `在 ${resShort} 分辨率下${sim.bottleneck.label}，电源余量 ${sim.summary.psuHeadroom}W，整机功耗约 ${sim.summary.corePeak}W。`;
}

/**
 * 描述一套配置：总价、目标拟合、关键指标与点评
 * @param {object} build 8 大件对象
 * @param {object} context { budget, profileId, resolution, preference, totalOverride, overBudget }
 */
export function describeBuild(build, context = {}) {
  const budget = Number(context.budget) || DEFAULT_INPUT.budget;
  const profile = getProfile(context.profileId);
  const preference = normalizePreference(context.preference);
  const resolution = normalizeResolution(context.resolution, profile.id);
  const view = getDefaultView(profile.id, resolution);
  const total = context.totalOverride !== undefined ? Number(context.totalOverride) : buildTotal(build);
  const overBudget = context.overBudget !== undefined ? Boolean(context.overBudget) : total > budget;

  const sim = simulateBenchmark(build, {
    profileId: profile.id,
    resolution: view.resolution,
    mode: view.mode,
    rt: view.rt,
  });
  const diff = budget - total;
  const budgetPct = budget > 0 ? Math.round((total / budget) * 100) : 0;

  const fitLine = sim.fitScore >= 100
    ? `核心组合超越「${profile.name}」参考线（${sim.fitScore}%），RIG 综合分 ${sim.rigScore.toLocaleString('en-US')}。`
    : sim.fitScore >= 88
      ? `核心组合达到「${profile.name}」目标（${sim.fitScore}%），RIG 综合分 ${sim.rigScore.toLocaleString('en-US')}。`
      : sim.fitScore >= 75
        ? `核心组合接近「${profile.name}」目标（${sim.fitScore}%），RIG 综合分 ${sim.rigScore.toLocaleString('en-US')}。`
        : `距离「${profile.name}」目标仍有差距（${sim.fitScore}%），可提高预算或降低性能目标。`;

  const budgetLine = diff >= 0
    ? `总价 ¥${total.toLocaleString('en-US')}，占预算 ${budgetPct}%，还结余 ¥${diff.toLocaleString('en-US')}。`
    : `总价 ¥${total.toLocaleString('en-US')}，占预算 ${budgetPct}%，超出预算 ¥${Math.abs(diff).toLocaleString('en-US')}。`;

  const adviceLine = buildAdviceLine(build, sim, { profile, preference, resolution, overBudget });

  return {
    build,
    itemIds: buildItemIds(build),
    profileId: profile.id,
    resolution,
    view,
    total,
    overBudget,
    budget,
    diff,
    budgetPct,
    fitScore: sim.fitScore,
    fit: fitVerdict(sim.fitScore),
    targetMet: sim.targetMet,
    rigScore: sim.rigScore,
    keyMetric: sim.keyMetric,
    summary: sim.summary,
    insights: [fitLine, budgetLine, adviceLine],
    sim,
  };
}

function serializePlan(entry, planKey, baseContext) {
  const meta = PLAN_META[planKey];
  const desc = describeBuild(entry.build, {
    ...baseContext,
    totalOverride: entry.total,
    overBudget: entry.total > baseContext.budget,
  });
  const over = desc.overBudget;
  const badge = over
    ? (planKey === 'max' ? '最接近方案' : planKey === 'sweet' ? '省钱备选' : '门槛方案')
    : meta.badge;
  return {
    key: planKey,
    name: meta.name,
    badge,
    tagline: meta.tagline,
    total: desc.total,
    overBudget: over,
    itemIds: desc.itemIds,
    fitPct: desc.fitScore,
    fitLabel: desc.fit.label,
    targetMet: desc.targetMet,
    rigScore: desc.rigScore,
    keyMetric: desc.keyMetric,
    summary: {
      avgAaa: desc.summary.avgAaa,
      avgEsports: desc.summary.avgEsports,
      corePeak: desc.summary.corePeak,
      requiredPsu: desc.summary.requiredPsu,
      psuHeadroom: desc.summary.psuHeadroom,
    },
    insights: desc.insights,
  };
}

/* ------------------------------------------------------------------ */
/* 方案选择                                                            */
/* ------------------------------------------------------------------ */

const byRank = (a, b) => b.rank - a.rank || a.total - b.total || a.fit - b.fit;
const valueScore = (entry, budget, coef) => entry.rank - coef * (entry.total / budget);

/**
 * 生成 3 套方案
 * @param {object} input { budget, profileId, resolution, preference }
 * @param {object} options { lite } lite=true 时仅用边缘精简候选集（浏览器 / 测试默认 false）
 */
export function generatePlans(input = {}, options = {}) {
  const lite = Boolean(options?.lite);
  const budget = clamp(Math.round(Number(input.budget) || DEFAULT_INPUT.budget), BUDGET_MIN, BUDGET_MAX);
  const profile = getProfile(input.profileId);
  const preference = normalizePreference(input.preference);
  const resolution = normalizeResolution(input.resolution, profile.id);
  const safeInput = { budget, profileId: profile.id, resolution, preference };

  const enumBase = { profileId: profile.id, preference, resolution, lite };
  const wideCap = Math.max(Math.round(budget * 2.4), 5200);
  let pool = enumerateBuilds({ ...enumBase, budget, priceCap: budget < 3500 ? wideCap : budget });
  let feasible = pool.filter((entry) => entry.total <= budget).sort(byRank);
  if (!feasible.length && budget >= 3500) {
    // 预算高于常见门槛却没找到可行方案（极少数目标）：扩大候选范围再找临近方案
    const widePool = enumerateBuilds({ ...enumBase, budget, priceCap: wideCap });
    if (widePool.length) pool = widePool;
    feasible = pool.filter((entry) => entry.total <= budget).sort(byRank);
  }

  const context = { budget, profileId: profile.id, resolution, preference };

  if (!feasible.length) {
    // 预算不足：给出门槛价与预算附近最接近目标的方案
    const cheapest = [...pool].sort((a, b) => a.total - b.total || b.rank - a.rank)[0];
    if (!cheapest) {
      return {
        feasible: false, input: safeInput, poolSize: pool.length, minRequired: null, plans: [],
      };
    }
    const nearCap = Math.max(budget * 2.4, cheapest.total * 1.4);
    const near = pool.filter((entry) => entry.total <= nearCap).sort((a, b) => b.fit - a.fit || byRank(a, b));
    const chosen = [];
    const take = (entry) => {
      if (entry && chosen.length < 3 && !chosen.some((item) => item.key === entry.key)) chosen.push(entry);
    };
    take(near[0] || cheapest);
    const second = [...(near.length ? near : pool)]
      .filter((entry) => entry.key !== chosen[0]?.key && entry.total < chosen[0].total)
      .sort((a, b) => valueScore(b, nearCap, 24) - valueScore(a, nearCap, 24) || a.total - b.total);
    take(second[0]);
    const third = [...pool]
      .filter((entry) => !chosen.some((item) => item.key === entry.key))
      .sort((a, b) => a.total - b.total || b.rank - a.rank);
    take(third[0]);

    const keys = ['max', 'sweet', 'saver'];
    const plans = chosen.map((entry, index) => serializePlan(entry, keys[index], context));
    return {
      feasible: false, input: safeInput, poolSize: pool.length, minRequired: cheapest.total, plans,
    };
  }

  const chosen = [];
  const has = (entry) => chosen.some((item) => item.entry.key === entry.key);

  // 方案 A：满血推荐 —— 预算内综合拟合（含偏好加成、木桶惩罚）最高
  const first = feasible[0];
  chosen.push({ entry: first, key: 'max' });

  // 方案 B：甜点均衡 —— 预算 ≤92%、价格低于 A，拟合 ≥A 的 82%，取「性能 - 花费」最优值
  const sweetBase = feasible.filter((entry) => (
    !has(entry) && entry.total <= Math.min(budget * 0.92, first.total - 1)
  ));
  let secondPool = sweetBase.filter((entry) => entry.fit >= first.fit * 0.82 && entry.total >= first.total * 0.70);
  if (!secondPool.length) secondPool = sweetBase.filter((entry) => entry.fit >= first.fit * 0.82);
  if (!secondPool.length) secondPool = sweetBase.filter((entry) => entry.total >= first.total * 0.70);
  if (!secondPool.length) secondPool = sweetBase;
  const second = [...secondPool]
    .sort((a, b) => valueScore(b, budget, 28) - valueScore(a, budget, 28) || a.total - b.total)[0] || null;
  if (second) chosen.push({ entry: second, key: 'sweet' });

  // 方案 C：省钱轻装 —— 预算 ≤82%、价格严格低于 B，兼顾核心性能的最省钱选择
  const saverCap = Math.min(budget * 0.82, (second ? second.total : first.total) - 1);
  const saverPool = feasible.filter((entry) => !has(entry) && entry.total <= saverCap);
  const third = [...saverPool]
    .sort((a, b) => valueScore(b, budget, 10) - valueScore(a, budget, 10) || byRank(a, b))[0] || null;
  if (third) chosen.push({ entry: third, key: 'saver' });

  const plans = chosen.map(({ entry, key }) => serializePlan(entry, key, context));
  return {
    feasible: true,
    input: safeInput,
    poolSize: pool.length,
    minRequired: plans.length ? Math.min(...plans.map((plan) => plan.total)) : null,
    plans,
  };
}

/* ------------------------------------------------------------------ */
/* 换件评估                                                            */
/* ------------------------------------------------------------------ */

/**
 * 评估把 build 中 category 替换为 candidate 后的兼容性与性能变化
 * @returns {{ build: object, compat: object, desc: object }}
 */
export function evaluateSwap(build, category, candidate, context = {}) {
  const nextBuild = { ...build, [category]: candidate };
  const compat = checkBuildCompat(nextBuild);
  const desc = describeBuild(nextBuild, context);
  return { build: nextBuild, compat, desc };
}

/** 某类别的可换件列表：显卡类别只保留独显，以及集成在当前 CPU 上的核显 */
export function listSwapCandidates(build, category) {
  if (category !== 'gpu') return [...PARTS[category]];
  return PARTS.gpu.filter((gpu) => !gpu.integrated || (gpu.igpuFor || []).includes(build.cpu.id));
}

export { PROFILE_LIST };
