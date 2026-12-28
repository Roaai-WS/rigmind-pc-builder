import test from 'node:test';
import assert from 'node:assert/strict';

import {
  PARTS, CATEGORIES, CATEGORY_KEYS, PART_INDEX, getPart, specChips, catalogCounts, SNAPSHOT_DATE,
} from '../public/js/core/catalog.js';
import {
  PROFILES, PROFILE_LIST, PREFERENCES, RESOLUTIONS, getDefaultView, normalizeResolution,
} from '../public/js/core/profiles.js';
import { checkBuildCompat, requiredPsuWattage } from '../public/js/core/compat.js';
import {
  simulateBenchmark, simulateGameFps, computeFit, ramIndex, fitVerdict, getUpscaleCapability,
} from '../public/js/core/benchmark.js';
import {
  generatePlans, resolveBuildFromIds, buildIdString, describeBuild, evaluateSwap, listSwapCandidates,
} from '../public/js/core/planner.js';
import {
  PLATFORM_IDS, PLATFORMS, getReferenceOffersFor, sortOffers, lowestOffer,
} from '../public/js/core/pricing.js';
import { encodeShareParams, decodeShareParams } from '../public/js/core/urlstate.js';

const SAMPLE_IDS = {
  cpu: 'cpu-r5-7500f',
  mobo: 'mobo-maxsun-b650m-terminator',
  gpu: 'gpu-rx-9070-16g',
  ram: 'ram-team-32g-ddr5-6400-c32',
  ssd: 'ssd-wd-sn850x-1tb',
  psu: 'psu-msi-a750gl',
  cooler: 'cooler-thermalright-ax120-r-se',
  case: 'case-sama-m2',
};

const sample = () => resolveBuildFromIds(SAMPLE_IDS);

test('硬件目录：数量、唯一 ID 与字段完整性', () => {
  const counts = catalogCounts();
  assert.equal(counts.total, 398);
  assert.equal(counts.cpu, 59);
  assert.equal(counts.gpuDiscrete, 41);
  assert.equal(counts.gpu, 51);
  assert.equal(counts.mobo, 83);
  assert.equal(SNAPSHOT_DATE, '2026-12-28');
  assert.equal(CATEGORIES.length, 8);
  assert.equal(PART_INDEX.size, counts.total);
  const seen = new Set();
  for (const key of CATEGORY_KEYS) {
    assert.ok(PARTS[key].length > 0, `${key} 为空`);
    for (const part of PARTS[key]) {
      assert.ok(part.id && !seen.has(part.id), `重复或空 ID: ${part.id}`);
      seen.add(part.id);
      assert.ok(part.name && typeof part.name === 'string');
      assert.ok(Number.isFinite(part.price) && part.price >= 0, `${part.id} 价格异常`);
      assert.ok(Array.isArray(part.tags));
      assert.ok(specChips(key, part).length >= 3, `${part.id} 缺少规格标签`);
      assert.equal(getPart(key, part.id)?.id, part.id);
    }
  }
});

test('硬件目录：每个 CPU 都有可用主板/散热，内存被同类型主板支持，核显映射一一对应', () => {
  for (const cpu of PARTS.cpu) {
    for (const ramType of cpu.ramTypes) {
      const boards = PARTS.mobo.filter((mobo) => mobo.socket === cpu.socket && mobo.ramType === ramType);
      assert.ok(boards.length > 0, `${cpu.id} 缺少 ${ramType} 主板`);
      for (const ram of PARTS.ram.filter((item) => item.type === ramType)) {
        assert.ok(
          boards.some((mobo) => mobo.ramSlots >= ram.sticks && mobo.maxMemory >= ram.capacity),
          `${cpu.id} 没有任何 ${ramType} 主板能容纳 ${ram.id}`,
        );
      }
    }
    assert.ok(
      PARTS.cooler.some((cooler) => (
        cooler.sockets.includes(cpu.socket) && cooler.tdp >= cpu.peak && (!cooler.stockOnly || cpu.coolerIncluded)
      )),
      `${cpu.id} 缺少可用散热器`,
    );
  }
  const seenBrands = new Map();
  for (const key of CATEGORY_KEYS) {
    if (key === 'gpu') continue;
    seenBrands.set(key, new Set(PARTS[key].map((part) => part.brand)));
  }
  assert.ok(seenBrands.get('mobo').size >= 10, '主板应覆盖一二三线品牌');
  assert.ok(seenBrands.get('ram').size >= 15, '内存应覆盖一二三线品牌');
  assert.ok(seenBrands.get('ssd').size >= 20, '固态应覆盖一二三线品牌');
  assert.ok(seenBrands.get('psu').size >= 20, '电源应覆盖一二三线品牌');
  assert.ok(seenBrands.get('cooler').size >= 18, '散热应覆盖一二三线品牌');
  assert.ok(seenBrands.get('case').size >= 18, '机箱应覆盖一二三线品牌');
  const aibSet = new Set(PARTS.gpu.filter((part) => !part.integrated).flatMap((part) => part.aibs || []));
  assert.ok(aibSet.size >= 18, '显卡应覆盖主流 AIB 品牌');
  for (const gpu of PARTS.gpu.filter((part) => !part.integrated)) {
    assert.ok(Array.isArray(gpu.aibs) && gpu.aibs.length >= 5, `${gpu.id} 缺少 AIB 品牌覆盖`);
  }
  const igpuOwner = new Map();
  for (const gpu of PARTS.gpu.filter((item) => item.integrated)) {
    assert.ok(Array.isArray(gpu.igpuFor) && gpu.igpuFor.length > 0, `${gpu.id} 缺少 igpuFor`);
    for (const cpuId of gpu.igpuFor) {
      assert.ok(getPart('cpu', cpuId), `${gpu.id} 引用了不存在的 CPU: ${cpuId}`);
      assert.ok(!igpuOwner.has(cpuId), `${cpuId} 同时对应多个核显`);
      igpuOwner.set(cpuId, gpu.id);
    }
  }
  for (const cpu of PARTS.cpu) {
    if (cpu.displayOnlyIgpu || cpu.igpuLabel) {
      assert.ok(igpuOwner.has(cpu.id), `${cpu.id} 标注了核显但目录缺少对应核显条目`);
    } else {
      assert.ok(!igpuOwner.has(cpu.id), `${cpu.id} 无核显却出现在 igpuFor 中`);
    }
  }
});

test('兼容性：样例配置 8/8 通过', () => {
  const build = sample();
  const compat = checkBuildCompat(build);
  assert.equal(compat.ok, true);
  assert.equal(compat.checks.length, 8);
  assert.ok(compat.checks.every((item) => item.ok));
  assert.equal(requiredPsuWattage(build), 700);
  assert.equal(compat.checks.filter((item) => item.ok).length, 8);
});

test('兼容性：接口、内存、供电、机箱、散热与电源规则均能拦截', () => {
  const base = sample();

  const wrongSocket = { ...base, cpu: getPart('cpu', 'cpu-i5-14600kf') };
  let compat = checkBuildCompat(wrongSocket);
  assert.equal(compat.ok, false);
  assert.ok(compat.errors.some((item) => item.code === 'SOCKET_MISMATCH'));

  const am4InAm5 = {
    ...base,
    cpu: getPart('cpu', 'cpu-r5-5600g'),
    gpu: getPart('gpu', 'gpu-igpu-vega7'),
  };
  compat = checkBuildCompat(am4InAm5);
  assert.ok(compat.errors.some((item) => item.code === 'SOCKET_MISMATCH'));
  assert.ok(compat.errors.some((item) => item.code === 'CPU_RAM_TYPE'));

  const weakVrm = {
    ...base,
    cpu: getPart('cpu', 'cpu-i5-14600kf'),
    mobo: getPart('mobo', 'mobo-asus-prime-h610m-k-d4'),
    ram: getPart('ram', 'ram-kingston-16g-ddr4-3200'),
  };
  compat = checkBuildCompat(weakVrm);
  assert.ok(compat.errors.some((item) => item.code === 'VRM_TOO_WEAK'));

  const wrongRam = { ...base, ram: getPart('ram', 'ram-kingston-16g-ddr4-3200') };
  compat = checkBuildCompat(wrongRam);
  assert.ok(compat.errors.some((item) => item.code === 'RAM_TYPE_MISMATCH'));

  const noStock = { ...base, cooler: getPart('cooler', 'cooler-stock') };
  compat = checkBuildCompat(noStock);
  assert.ok(compat.errors.some((item) => item.code === 'NO_STOCK_COOLER'));

  const weakCooler = { ...base, cpu: getPart('cpu', 'cpu-r9-9950x3d') };
  compat = checkBuildCompat(weakCooler);
  assert.ok(compat.errors.some((item) => item.code === 'COOLER_TDP'));

  const tinyCase = {
    ...base,
    cpu: getPart('cpu', 'cpu-r9-9950x3d'),
    gpu: getPart('gpu', 'gpu-rtx-5090-32g'),
    psu: getPart('psu', 'psu-corsair-rm1000e'),
    cooler: getPart('cooler', 'cooler-thermalright-frozen-magic-360'),
    case: getPart('case', 'case-sama-m2'),
  };
  compat = checkBuildCompat(tinyCase);
  assert.ok(compat.errors.some((item) => item.code === 'GPU_TOO_LONG'));
  assert.ok(compat.errors.some((item) => item.code === 'RADIATOR_TOO_BIG'));

  const weakPsu = { ...base, psu: getPart('psu', 'psu-greatwall-500w') };
  compat = checkBuildCompat(weakPsu);
  assert.ok(compat.errors.some((item) => item.code === 'PSU_TOO_SMALL'));

  const noAtx3 = {
    ...base,
    gpu: getPart('gpu', 'gpu-rtx-5070-ti-16g'),
    psu: { ...getPart('psu', 'psu-msi-a750gl'), atx3: false },
  };
  compat = checkBuildCompat(noAtx3);
  assert.ok(compat.errors.some((item) => item.code === 'NEED_ATX3'));

  const wrongIpgpu = { ...base, gpu: getPart('gpu', 'gpu-igpu-780m') };
  compat = checkBuildCompat(wrongIpgpu);
  assert.ok(compat.errors.some((item) => item.code === 'IGPU_MISMATCH'));

  const incomplete = checkBuildCompat({ cpu: base.cpu });
  assert.equal(incomplete.ok, false);
  assert.equal(incomplete.errors[0].code, 'INCOMPLETE');
});

test('模拟跑分：结构、锚点、单调性与 1% Low 合理性', () => {
  const build = sample();
  const sim = simulateBenchmark(build, { profileId: 'aaa2k', resolution: '1440p', mode: 'native', rt: false });

  assert.equal(sim.profile, 'aaa2k');
  assert.equal(sim.games.length, 5);
  assert.equal(sim.subScores.length, 5);
  assert.ok(sim.fitScore > 85 && sim.fitScore < 96, `样例拟合分异常: ${sim.fitScore}`);
  assert.ok(sim.rigScore > 30000 && sim.rigScore < 40000, `样例综合分异常: ${sim.rigScore}`);
  assert.ok(sim.summary.avgAaa > 60 && sim.summary.avgAaa < 160);
  for (const game of sim.games) {
    assert.ok(game.fps > 0);
    assert.ok(game.low1 > 0 && game.low1 <= game.fps, `${game.name} 1% Low 不合理`);
  }
  assert.ok(sim.productivity.videoExportMin > 0);
  assert.ok(sim.productivity.compileSec > 0);
  assert.ok(sim.bottleneck.score >= 0 && sim.bottleneck.score <= 100);

  // 光追只降低 3A 帧率，不影响电竞网游
  const rtOn = simulateBenchmark(build, { profileId: 'aaa2k', resolution: '1440p', mode: 'native', rt: true });
  const wukongNative = sim.games.find((g) => g.id === 'wukong').fps;
  const wukongRt = rtOn.games.find((g) => g.id === 'wukong').fps;
  assert.ok(wukongRt < wukongNative, '光追应降低 3A 帧率');
  const cs2Native = sim.games.find((g) => g.id === 'cs2').fps;
  const cs2Rt = rtOn.games.find((g) => g.id === 'cs2').fps;
  assert.equal(cs2Native, cs2Rt, '电竞网游不应受光追开关影响');

  // 超分与帧生成
  const up = simulateBenchmark(build, { profileId: 'aaa2k', resolution: '1440p', mode: 'upscale', rt: false });
  const fg = simulateBenchmark(build, { profileId: 'aaa2k', resolution: '1440p', mode: 'upscale_fg', rt: false });
  assert.equal(up.mode, 'upscale');
  assert.equal(fg.mode, 'upscale_fg');
  assert.ok(up.summary.avgAaa > sim.summary.avgAaa);
  assert.ok(fg.summary.avgAaa > up.summary.avgAaa);
  const fgWukong = fg.games.find((g) => g.id === 'wukong');
  const upWukong = up.games.find((g) => g.id === 'wukong');
  assert.ok(fgWukong.low1 <= upWukong.low1 * 1.25, '帧生成不应把 1% Low 按插帧倍率放大');

  // FSR 3 显卡不支持帧生成模拟，应自动回退
  const fsr3Build = { ...build, gpu: getPart('gpu', 'gpu-rx-7800-xt-16g') };
  const fallback = simulateBenchmark(fsr3Build, { profileId: 'aaa2k', resolution: '1440p', mode: 'upscale_fg', rt: false });
  assert.equal(fallback.mode, 'upscale');
  assert.equal(fallback.frameGenFallback, true);
  assert.equal(getUpscaleCapability(fsr3Build.gpu).frameGen, false);

  // 更强显卡帧率更高
  const stronger = { ...build, gpu: getPart('gpu', 'gpu-rtx-5090-32g'), psu: getPart('psu', 'psu-corsair-rm1000e') };
  const strongSim = simulateBenchmark(stronger, { profileId: 'aaa4k', resolution: '4k', mode: 'native', rt: false });
  assert.ok(strongSim.summary.avgAaa > sim.summary.avgAaa);
});

test('模拟跑分：核显办公方案与内存指数', () => {
  assert.equal(ramIndex(getPart('ram', 'ram-kingston-32g-ddr5-6000-c36')), 100);
  assert.ok(ramIndex(getPart('ram', 'ram-gskill-64g-ddr5-6000-c30')) > 150);
  assert.ok(ramIndex(getPart('ram', 'ram-crucial-16g-ddr5-5600')) < 60);

  const officeIds = {
    cpu: 'cpu-r7-8700g', mobo: 'mobo-maxsun-b650m-terminator', gpu: 'gpu-igpu-780m',
    ram: 'ram-gskill-32g-ddr5-6000-c30', ssd: 'ssd-zhitai-tiplus7100-1tb',
    psu: 'psu-greatwall-500w', cooler: 'cooler-stock', case: 'case-sama-m2',
  };
  const officeBuild = resolveBuildFromIds(officeIds);
  assert.equal(checkBuildCompat(officeBuild).ok, true);
  const sim = simulateBenchmark(officeBuild, { profileId: 'office', resolution: '1080p', mode: 'native', rt: false });
  assert.equal(sim.bottleneck.key, 'integrated');
  assert.equal(sim.supported.frameGen, false);
  assert.equal(sim.supported.rt, false);
  assert.ok(sim.fitScore > 95);
  assert.ok(sim.summary.avgAaa < 30);
  assert.equal(fitVerdict(100).key, 'exceed');
  assert.equal(fitVerdict(90).key, 'met');
  assert.equal(fitVerdict(80).key, 'near');
  assert.equal(fitVerdict(60).key, 'miss');
});

test('规划器：预算/目标/偏好矩阵全部通过兼容与预算约束', () => {
  const budgets = [2000, 3000, 4000, 6000, 8000, 12000, 20000, 30000];
  const cases = [];
  for (const budget of budgets) {
    for (const profile of PROFILE_LIST) {
      cases.push({ budget, profileId: profile.id, preference: 'balanced' });
    }
  }
  for (const preference of PREFERENCES) cases.push({ budget: 8000, profileId: 'aaa2k', preference: preference.id });

  let totalPlans = 0;
  for (const input of cases) {
    const result = generatePlans(input);
    assert.ok(Array.isArray(result.plans) && result.plans.length >= 1 && result.plans.length <= 3, `${input.budget}/${input.profileId} 方案数量异常`);
    assert.ok(['max', 'sweet', 'saver'].slice(0, result.plans.length).every((key, index) => result.plans[index].key === key), '方案 key 顺序异常');
    const seenBuilds = new Set();
    let previousTotal = Infinity;
    for (const plan of result.plans) {
      totalPlans += 1;
      const build = resolveBuildFromIds(plan.itemIds);
      assert.ok(build, '方案配件无法解析');
      const buildKey = buildIdString(build);
      assert.ok(!seenBuilds.has(buildKey), '同一结果中出现重复方案');
      seenBuilds.add(buildKey);
      const compat = checkBuildCompat(build);
      assert.equal(compat.ok, true, `${input.budget}/${input.profileId}/${plan.key} 不兼容: ${compat.errors.map((e) => e.message).join('; ')}`);
      assert.ok(plan.total <= previousTotal, `${input.budget}/${input.profileId} 价格阶梯倒挂`);
      previousTotal = plan.total;
      if (PROFILES[input.profileId].integratedOnly) {
        assert.equal(build.gpu.integrated, true, '办公方案应使用核显');
      } else {
        assert.equal(build.gpu.integrated, false, '非办公方案应使用独立显卡');
      }
      if (plan.overBudget) {
        assert.ok(plan.total > input.budget);
      } else {
        assert.ok(plan.total <= input.budget, `${input.budget}/${input.profileId} 超出预算: ${plan.total}`);
        assert.equal(result.feasible, true);
      }
      assert.ok(Number.isFinite(plan.fitPct) && plan.fitPct > 0);
      assert.ok(Number.isFinite(plan.rigScore) && plan.rigScore > 0);
      assert.ok(Array.isArray(plan.insights) && plan.insights.length === 3);
    }
    if (!result.feasible) {
      assert.ok(result.minRequired > input.budget, '不可行时门槛价应高于预算');
    }
  }
  assert.ok(totalPlans > 90, '矩阵覆盖的方案数量过少');
});

test('规划器：典型场景符合直觉（预算内、核显、旗舰、偏好差异）', () => {
  const lowOffice = generatePlans({ budget: 2000, profileId: 'office', preference: 'value' });
  assert.equal(lowOffice.feasible, true);
  assert.ok(lowOffice.plans[0].total <= 2000);
  assert.equal(resolveBuildFromIds(lowOffice.plans[0].itemIds).gpu.integrated, true);

  const gamingLow = generatePlans({ budget: 2000, profileId: 'aaa4k', preference: 'balanced' });
  assert.equal(gamingLow.feasible, false);
  assert.ok(gamingLow.plans.every((plan) => plan.overBudget));

  const high = generatePlans({ budget: 30000, profileId: 'aaa4k', preference: 'balanced' });
  assert.equal(high.feasible, true);
  assert.equal(high.plans[0].key, 'max');
  const highBuild = resolveBuildFromIds(high.plans[0].itemIds);
  assert.equal(highBuild.gpu.id, 'gpu-rtx-5090-32g');
  assert.ok(high.plans[0].total <= 30000);

  const esports6000 = generatePlans({ budget: 6000, profileId: 'esports', preference: 'balanced' });
  assert.equal(esports6000.feasible, true);
  assert.ok(esports6000.plans[0].fitPct >= 88, `6000 电竞方案拟合分偏低: ${esports6000.plans[0].fitPct}`);
  assert.ok(esports6000.plans[0].keyMetric.raw >= 240, '6000 电竞方案 CS2 应达到 240 FPS 以上');

  const valuePlan = generatePlans({ budget: 12000, profileId: 'aaa2k', preference: 'value' });
  const upgradePlan = generatePlans({ budget: 12000, profileId: 'aaa2k', preference: 'upgrade' });
  const valueBuild = resolveBuildFromIds(valuePlan.plans[0].itemIds);
  const upgradeBuild = resolveBuildFromIds(upgradePlan.plans[0].itemIds);
  assert.ok(['AM5', 'LGA1851'].includes(upgradeBuild.cpu.socket), '未来升级偏好应倾向新平台');
  assert.ok(upgradeBuild.mobo.wifi && upgradeBuild.mobo.ramSlots >= 4);
  assert.ok(valuePlan.plans[0].total <= 12000);
  assert.notEqual(buildIdString(valueBuild), buildIdString(upgradeBuild), '性价比与升级偏好应产生不同配置');
  assert.equal(generatePlans({ budget: 500, profileId: 'invalid', resolution: 'bad', preference: 'nope' }).input.budget, 2000);
  assert.equal(generatePlans({ budget: 8000, profileId: 'invalid' }).input.profileId, 'aaa2k');
});

test('规划器：边缘精简模式（lite）同样满足预算、兼容与阶梯约束', () => {
  const cases = [
    { budget: 8000, profileId: 'aaa2k', resolution: '1440p', preference: 'balanced' },
    { budget: 16000, profileId: 'creator', resolution: '1440p', preference: 'upgrade' },
    { budget: 5000, profileId: 'office', resolution: '1080p', preference: 'value' },
    { budget: 3000, profileId: 'esports', resolution: '1080p', preference: 'value' },
  ];
  for (const input of cases) {
    const result = generatePlans(input, { lite: true });
    assert.ok(result.plans.length >= 1 && result.plans.length <= 3);
    let previous = Infinity;
    for (const plan of result.plans) {
      const build = resolveBuildFromIds(plan.itemIds);
      assert.ok(build, '精简模式方案无法解析');
      assert.equal(checkBuildCompat(build).ok, true, '精简模式方案必须兼容');
      assert.ok(plan.total <= previous, '精简模式价格阶梯倒挂');
      previous = plan.total;
      if (!plan.overBudget) assert.ok(plan.total <= input.budget);
    }
  }
});

test('方案描述、换件评估与候选过滤', () => {
  const build = sample();
  const desc = describeBuild(build, { budget: 8000, profileId: 'aaa2k', resolution: '1440p', preference: 'balanced' });
  assert.equal(desc.total, 8000 - 48);
  assert.equal(desc.overBudget, false);
  assert.equal(desc.diff, 48);
  assert.equal(desc.insights.length, 3);
  assert.equal(desc.view.mode, 'native');

  const candidates = listSwapCandidates(build, 'gpu');
  assert.equal(candidates.length, 41, '7500F 无核显，显卡候选应只含 41 款独显');
  const officeBuild = resolveBuildFromIds({
    cpu: 'cpu-r7-8700g', mobo: 'mobo-maxsun-b650m-terminator', gpu: 'gpu-igpu-780m',
    ram: 'ram-kingston-32g-ddr5-6000-c36', ssd: 'ssd-zhitai-tiplus7100-1tb',
    psu: 'psu-greatwall-500w', cooler: 'cooler-stock', case: 'case-sama-m2',
  });
  assert.equal(listSwapCandidates(officeBuild, 'gpu').filter((gpu) => gpu.integrated).length, 1);

  const context = { budget: 8000, profileId: 'aaa2k', resolution: '1440p', preference: 'balanced' };
  const betterGpu = evaluateSwap(build, 'gpu', getPart('gpu', 'gpu-rx-9070-xt-16g'), context);
  assert.equal(betterGpu.compat.ok, true);
  assert.ok(betterGpu.desc.rigScore > desc.rigScore);

  const tooStrong = evaluateSwap(build, 'gpu', getPart('gpu', 'gpu-rtx-5080-16g'), context);
  assert.equal(tooStrong.compat.ok, false);
  assert.ok(tooStrong.compat.errors.some((item) => item.code === 'PSU_TOO_SMALL'));
});

test('参考价快照：六平台、排序、最低价一致且链接可核价', () => {
  for (const key of CATEGORY_KEYS) {
    for (const part of PARTS[key]) {
      const offers = getReferenceOffersFor(key, part);
      if (!(part.price > 0)) {
        assert.equal(offers.length, 0, `${part.id} 不应生成报价`);
        continue;
      }
      assert.equal(offers.length, 6, `${part.id} 应生成 6 平台报价`);
      assert.deepEqual(offers.map((offer) => offer.platform).sort(), [...PLATFORM_IDS].sort());
      assert.equal(offers[0].price, part.price, `${part.id} 最低参考价应等于目录价`);
      assert.equal(offers.filter((offer) => offer.lowest).length, 1);
      assert.equal(offers[0].lowest, true);
      for (let i = 1; i < offers.length; i += 1) assert.ok(offers[i].price >= offers[i - 1].price);
      for (const offer of offers) {
        assert.ok(/^https:\/\//.test(offer.url), `${part.id} 链接不是 https`);
        assert.equal(offer.live, false);
        assert.equal(offer.reference, true);
      }
    }
  }
  const part = getPart('gpu', 'gpu-rx-9070-16g');
  assert.deepEqual(getReferenceOffersFor('gpu', part), getReferenceOffersFor('gpu', part), '参考价应确定性生成');

  const manual = sortOffers([
    { platform: 'jd', price: 100 }, { platform: 'pdd', price: 90 }, { platform: 'tmall', price: 110 },
  ]);
  assert.equal(manual[0].platform, 'pdd');
  assert.equal(manual[0].lowest, true);
  assert.equal(manual.filter((item) => item.lowest).length, 1);
  assert.equal(lowestOffer(manual).price, 90);
  assert.equal(PLATFORMS.length, 6);
});

test('分享链接参数：输入与自定义配置的编码解码往返', () => {
  const build = sample();
  const query = encodeShareParams({
    budget: 9200, profileId: 'aaa2k', resolution: '1440p', preference: 'upgrade', build,
  });
  const decoded = decodeShareParams(`?${query}`);
  assert.equal(decoded.budget, 9200);
  assert.equal(decoded.profileId, 'aaa2k');
  assert.equal(decoded.resolution, '1440p');
  assert.equal(decoded.preference, 'upgrade');
  assert.equal(buildIdString(resolveBuildFromIds(decoded.buildCsv)), buildIdString(build));
  assert.equal(resolveBuildFromIds('bad,ids'), null);
  assert.equal(resolveBuildFromIds({ cpu: 'nope' }), null);
  assert.equal(normalizeResolution('8k', 'aaa4k'), '4k');
  assert.deepEqual(getDefaultView('aaa4k', '4k'), { resolution: '4k', mode: 'upscale', rt: true });
  assert.deepEqual(getDefaultView('esports', '1080p'), { resolution: '1080p', mode: 'native', rt: false });
});
