/**
 * 项目自检脚本：穷举 预算 × 性能目标 × 偏好 的规划结果，检查兼容性、预算与方案阶梯。
 * 用法：node scripts/verify.mjs
 */
import {
  PARTS, CATEGORY_KEYS, catalogCounts, specChips, SNAPSHOT_DATE,
} from '../public/js/core/catalog.js';
import { PROFILE_LIST, PREFERENCES } from '../public/js/core/profiles.js';
import { checkBuildCompat } from '../public/js/core/compat.js';
import { generatePlans, resolveBuildFromIds, buildIdString } from '../public/js/core/planner.js';
import { getReferenceOffersFor, PLATFORM_IDS } from '../public/js/core/pricing.js';

const BUDGETS = [2000, 3000, 4000, 5000, 6000, 8000, 10000, 12000, 16000, 20000, 25000, 30000, 40000];
const started = performance.now();
const issues = [];
let combos = 0;
let plansChecked = 0;
let feasibleCombos = 0;
let infeasibleCombos = 0;

const fail = (scope, message) => issues.push(`[${scope}] ${message}`);

const counts = catalogCounts();
for (const key of CATEGORY_KEYS) {
  for (const part of PARTS[key]) {
    if (!specChips(key, part).length) fail(part.id, '缺少规格标签');
    const offers = getReferenceOffersFor(key, part);
    if (part.price > 0) {
      if (offers.length !== PLATFORM_IDS.length) fail(part.id, `平台报价数量异常: ${offers.length}`);
      if (!offers.length || offers[0].price !== part.price) fail(part.id, '最低参考价不等于目录价');
      if (!offers.every((offer) => /^https:\/\//.test(offer.url))) fail(part.id, '存在非 https 的核价链接');
    } else if (offers.length !== 0) {
      fail(part.id, '核显不应生成报价');
    }
  }
}

for (const budget of BUDGETS) {
  for (const profile of PROFILE_LIST) {
    for (const preference of PREFERENCES) {
      combos += 1;
      const scope = `${budget}/${profile.id}/${preference.id}`;
      let result;
      try {
        result = generatePlans({ budget, profileId: profile.id, resolution: profile.defaultResolution, preference: preference.id });
      } catch (error) {
        fail(scope, `规划器异常: ${error?.message || error}`);
        continue;
      }
      if (result.feasible) feasibleCombos += 1; else infeasibleCombos += 1;
      if (!result.plans.length) {
        fail(scope, '没有任何兜底方案');
        continue;
      }
      if (result.plans.length > 3) fail(scope, '方案数量超过 3');
      const expectedKeys = ['max', 'sweet', 'saver'].slice(0, result.plans.length);
      if (!result.plans.every((plan, index) => plan.key === expectedKeys[index])) fail(scope, '方案 key 顺序异常');
      const seen = new Set();
      let previous = Infinity;
      for (const plan of result.plans) {
        plansChecked += 1;
        const build = resolveBuildFromIds(plan.itemIds);
        if (!build) { fail(scope, `${plan.key} 配件 ID 无法解析`); continue; }
        const key = buildIdString(build);
        if (seen.has(key)) fail(scope, `${plan.key} 与其他方案重复`);
        seen.add(key);
        const compat = checkBuildCompat(build);
        if (!compat.ok) fail(scope, `${plan.key} 兼容性失败: ${compat.errors.map((item) => item.message).join('; ')}`);
        if (plan.total > previous) fail(scope, '方案价格阶梯倒挂');
        previous = plan.total;
        if (plan.overBudget !== (plan.total > budget)) fail(scope, `${plan.key} overBudget 标记不一致`);
        if (!plan.overBudget && plan.total > budget) fail(scope, `${plan.key} 超出预算 ${plan.total} > ${budget}`);
        if (result.feasible && plan.overBudget) fail(scope, '可行结果中包含超预算方案');
        if (profile.integratedOnly && !build.gpu.integrated) fail(scope, `${plan.key} 办公方案使用了独显`);
        if (!profile.integratedOnly && build.gpu.integrated) fail(scope, `${plan.key} 非办公方案使用了核显`);
        if (!(plan.fitPct > 0) || !Number.isFinite(plan.rigScore)) fail(scope, `${plan.key} 指标异常`);
      }
      if (!result.feasible && !(result.minRequired > budget)) fail(scope, '不可行结果缺少有效门槛价');
    }
  }
}

const elapsed = Math.round(performance.now() - started);
const status = issues.length === 0 ? 'PASS' : 'FAIL';
console.log('机算局 RIGMIND · 规划与兼容自检报告');
console.log('='.repeat(48));
console.log(`状态          : ${status}`);
console.log(`数据快照      : ${SNAPSHOT_DATE}`);
console.log(`目录规模      : ${counts.total} 件（CPU ${counts.cpu} / 主板 ${counts.mobo} / 独显 ${counts.gpuDiscrete} + 核显 ${counts.gpu - counts.gpuDiscrete} / 内存 ${counts.ram} / SSD ${counts.ssd} / 电源 ${counts.psu} / 散热 ${counts.cooler} / 机箱 ${counts.case}）`);
console.log(`预算档位      : ${BUDGETS.map((value) => value.toLocaleString('en-US')).join(', ')}`);
console.log(`组合覆盖      : ${combos} 组（${PROFILE_LIST.length} 性能目标 × ${PREFERENCES.length} 偏好 × ${BUDGETS.length} 预算）`);
console.log(`方案检查      : ${plansChecked} 套（可行 ${feasibleCombos} 组 / 低于门槛 ${infeasibleCombos} 组）`);
console.log(`兼容性检查    : 每套 8 项，全部方案共 ${plansChecked * 8} 项`);
console.log(`问题计数      : ${issues.length}`);
console.log(`耗时          : ${elapsed} ms`);
console.log('='.repeat(48));
if (issues.length) {
  for (const item of issues.slice(0, 30)) console.log(`- ${item}`);
  if (issues.length > 30) console.log(`... 其余 ${issues.length - 30} 条省略`);
  process.exitCode = 1;
} else {
  console.log('结论          : 所有方案均通过兼容性、预算约束、价格阶梯与方案唯一性检查。');
}
