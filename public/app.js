/**
 * 机算局 RIGMIND · 前端应用控制器
 * 纯原生 ES Module，无框架、无外部依赖；核心算法来自 ./js/core/*（与 ESA 边缘函数共用）。
 */
import {
  CATEGORIES, CATEGORY_KEYS, SNAPSHOT_DATE, catalogCounts, getPart, specChips,
} from './js/core/catalog.js';
import {
  PROFILE_LIST, RESOLUTIONS, PREFERENCES, BUDGET_MIN, BUDGET_MAX, DEFAULT_INPUT,
  getProfile, getDefaultView, normalizeResolution, normalizePreference, resolutionMeta,
} from './js/core/profiles.js';
import {
  PLATFORM_MAP, getReferenceOffersFor, sortOffers, lowestOffer,
} from './js/core/pricing.js';
import { checkBuildCompat } from './js/core/compat.js';
import { simulateBenchmark } from './js/core/benchmark.js';
import {
  generatePlans, resolveBuildFromIds, buildIdString, describeBuild, evaluateSwap, listSwapCandidates,
} from './js/core/planner.js';
import { decodeShareParams, encodeShareParams } from './js/core/urlstate.js';

/* -------------------------------------------------------------------------- */
/* 基础工具                                                                    */
/* -------------------------------------------------------------------------- */

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const ESCAPE_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ESCAPE_MAP[ch]);

function icon(name, extraClass = '') {
  return `<svg class="icon ${extraClass}" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
}

function amountText(value) {
  const number = Math.round((Number(value) || 0) * 100) / 100;
  const hasDecimals = Math.abs(number - Math.round(number)) > 0.004;
  return hasDecimals
    ? number.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : Math.round(number).toLocaleString('en-US');
}

function money(value) {
  return `¥${amountText(value)}`;
}

function signedMoney(value) {
  const abs = money(Math.abs(value));
  if (value > 0.004) return `+${abs}`;
  if (value < -0.004) return `-${abs}`;
  return '¥0';
}

function formatFit(score) {
  const rounded = Math.round(score * 10) / 10;
  return Number.isInteger(rounded) ? `${rounded}%` : `${rounded.toFixed(1)}%`;
}

function formatNumber(value) {
  const rounded = Math.round(Number(value) || 0);
  return rounded.toLocaleString('en-US');
}

function formatDateTime(value) {
  if (!value) return '--';
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(value))) return value;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

async function fetchJson(url, options = {}, timeoutMs = 6000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    const text = await response.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch { data = null; }
    if (!response.ok) {
      const error = new Error(data?.message || `HTTP_${response.status}`);
      error.status = response.status;
      error.data = data;
      throw error;
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

function budgetMood(budget) {
  if (budget < 3500) return '入门办公 / 轻网游档';
  if (budget < 6000) return '1080P 电竞甜点档';
  if (budget < 9000) return '2K 高画质主流档';
  if (budget < 14000) return '2K 高刷 / 4K 入门档';
  if (budget < 24000) return '4K 光追高配档';
  return '旗舰发烧级档';
}

function shortKeyLabel(metric) {
  if (!metric) return '';
  if (metric.key === 'export') return '4K 导出（10min）';
  if (metric.key === 'multi') return 'CPU 多核跑分';
  return metric.label.replace(' · ', ' ').replace(' 3A 均帧', ' 3A 均帧');
}

function keyMetricValue(metric) {
  if (!metric) return '';
  if (metric.key === 'multi') return formatNumber(Number(metric.value));
  return String(metric.value);
}

/* -------------------------------------------------------------------------- */
/* 应用状态                                                                    */
/* -------------------------------------------------------------------------- */

const state = {
  input: { ...DEFAULT_INPUT },
  plans: [],
  planFeasible: true,
  minRequired: null,
  activePlanIndex: 0,
  build: null,
  modified: false,
  total: 0,
  desc: null,
  compat: null,
  expandedCategory: null,
  benchView: { resolution: '1440p', mode: 'native', rt: false },
  price: {
    mode: 'reference', // reference | live | local
    providerConfigured: false,
    partial: false,
    liveCount: 0,
    requested: 0,
    updatedAt: null,
    byProduct: {},
    loading: false,
    warning: null,
    requestId: 0,
  },
  apiAvailable: true,
  health: null,
  loading: false,
  swap: {
    open: false,
    category: null,
    selectedId: null,
    query: '',
    onlyCompatible: true,
    items: [],
  },
};

/* -------------------------------------------------------------------------- */
/* 价格辅助                                                                    */
/* -------------------------------------------------------------------------- */

function offersFor(category, part) {
  if (!part || !(part.price > 0)) return [];
  const entry = state.price.byProduct[part.id];
  if (entry?.offers?.length) return entry.offers;
  const reference = getReferenceOffersFor(category, part);
  state.price.byProduct[part.id] = { offers: reference, mode: 'reference' };
  return reference;
}

function priceEntryFor(category, part) {
  if (!part || !(part.price > 0)) return { offers: [], mode: 'included' };
  const entry = state.price.byProduct[part.id];
  if (entry?.offers?.length) return entry;
  const offers = offersFor(category, part);
  return { offers, mode: 'reference' };
}

function effectivePrice(category, part) {
  if (!part || !(part.price > 0)) return 0;
  const entry = priceEntryFor(category, part);
  if (entry.mode === 'live' && entry.offers.length) return lowestOffer(entry.offers).price;
  return part.price;
}

function currentTotal(build = state.build) {
  if (!build) return 0;
  return CATEGORY_KEYS.reduce((sum, key) => sum + effectivePrice(key, build[key]), 0);
}

function updateModePill() {
  const pill = $('#mode-pill');
  const text = $('#mode-pill-text');
  if (!pill || !text) return;
  const p = state.price;
  if (!state.apiAvailable || p.mode === 'local') {
    pill.dataset.mode = 'local';
    text.textContent = '本地计算 · 参考价';
    pill.title = '边缘接口暂不可用，已使用浏览器内置引擎完成计算，价格为参考快照。';
  } else if (p.mode === 'live' && p.providerConfigured) {
    pill.dataset.mode = 'live';
    text.textContent = '实时比价';
    pill.title = '已接入实时比价聚合源，比价面板展示各平台当天最低到手价。';
  } else {
    pill.dataset.mode = 'reference';
    text.textContent = '参考价快照';
    pill.title = '当前未配置实时比价源，价格为参考快照；点击任意配件可跳转平台实时核价。';
  }
}

function updateDataCallout() {
  const el = $('#data-mode-callout');
  if (!el) return;
  if (state.price.mode === 'live' && state.price.providerConfigured) {
    el.classList.add('is-live');
    el.innerHTML = `<strong>当前价格模式：实时比价${state.price.partial ? '（部分回退）' : ''}</strong><span>已接入聚合源。比价面板展示各平台当天最低到手价；未取到实时报价的配件会明确标注为参考价。</span>`;
  } else if (!state.apiAvailable) {
    el.classList.remove('is-live');
    el.innerHTML = '<strong>当前价格模式：本地参考价快照</strong><span>边缘接口暂不可用，已由浏览器内置引擎完成方案与跑分计算；价格为 2026-12-28 的参考快照，非实时行情。</span>';
  } else {
    el.classList.remove('is-live');
    el.innerHTML = '<strong>当前价格模式：参考价快照</strong><span>未配置实时比价源，页面中的价格为 2026-12-28 的参考快照，非当天实时行情；每个配件都可跳转六平台实时搜索核价。</span>';
  }
}

/* -------------------------------------------------------------------------- */
/* 输入区渲染与同步                                                            */
/* -------------------------------------------------------------------------- */

function renderProfileGrid() {
  const grid = $('#profile-grid');
  grid.innerHTML = PROFILE_LIST.map((profile) => `
    <button type="button" class="profile-option" role="radio" aria-checked="false" data-action="select-profile" data-id="${profile.id}">
      <span class="p-icon">${icon(profile.icon)}</span>
      <span class="p-text"><strong>${esc(profile.name)}</strong><small>${esc(profile.desc)}</small></span>
      <span class="p-check">${icon('check')}</span>
    </button>
  `).join('');
}

function renderSegments() {
  $('#res-seg').innerHTML = RESOLUTIONS.map((res) => (
    `<button type="button" role="radio" aria-checked="false" data-action="select-res" data-id="${res.id}">${res.label}</button>`
  )).join('');
  $('#pref-seg').innerHTML = PREFERENCES.map((pref) => (
    `<button type="button" role="radio" aria-checked="false" data-action="select-pref" data-id="${pref.id}" title="${esc(pref.desc)}">${pref.label}</button>`
  )).join('');
}

function syncInputUI({ syncBudgetInput = true } = {}) {
  const { budget, profileId, resolution, preference } = state.input;
  const profile = getProfile(profileId);
  const safeBudget = clamp(Math.round(Number(budget) || DEFAULT_INPUT.budget), BUDGET_MIN, BUDGET_MAX);
  const budgetInput = $('#budget-input');
  const range = $('#budget-range');
  if (syncBudgetInput) budgetInput.value = safeBudget;
  range.value = safeBudget;
  const pct = ((safeBudget - BUDGET_MIN) / (BUDGET_MAX - BUDGET_MIN)) * 100;
  range.style.setProperty('--pct', `${pct}%`);
  $('#budget-hint').textContent = budgetMood(safeBudget);
  $$('#budget-presets button').forEach((btn) => {
    btn.classList.toggle('is-active', Number(btn.dataset.value) === safeBudget);
  });

  $$('#profile-grid .profile-option').forEach((btn) => {
    const active = btn.dataset.id === profile.id;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-checked', String(active));
  });
  $('#profile-hint').textContent = profile.targetHint;

  $$('#res-seg button').forEach((btn) => {
    const active = btn.dataset.id === resolution;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-checked', String(active));
  });
  $$('#pref-seg button').forEach((btn) => {
    const active = btn.dataset.id === preference;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-checked', String(active));
  });
}

function setBudget(value, { updateInput = true } = {}) {
  const safe = clamp(Math.round(Number(value) || DEFAULT_INPUT.budget), BUDGET_MIN, BUDGET_MAX);
  state.input.budget = safe;
  syncInputUI({ syncBudgetInput: updateInput });
}

function setGenerateLoading(loading) {
  const btn = $('#generate-btn');
  if (!btn) return;
  state.loading = loading;
  btn.classList.toggle('is-loading', loading);
  btn.disabled = loading;
  if (loading) {
    btn.innerHTML = `<span class="cta-label">正在校验兼容性并推演方案...</span><span class="cta-icon">${icon('refresh')}</span>`;
  } else {
    btn.innerHTML = `<span class="cta-label">一键生成装机方案</span><span class="cta-icon">${icon('arrow-right')}</span>`;
  }
}

/* -------------------------------------------------------------------------- */
/* 结果：价格提示条 / 方案卡 / 配置清单 / 跑分台 / 摘要                        */
/* -------------------------------------------------------------------------- */

function recomputeCurrent() {
  if (!state.build) return;
  state.total = currentTotal(state.build);
  const { budget, profileId, resolution, preference } = state.input;
  state.desc = describeBuild(state.build, {
    budget, profileId, resolution, preference,
    totalOverride: state.total,
    overBudget: state.total > budget,
  });
  state.compat = checkBuildCompat(state.build);
}

function renderContext() {
  const el = $('#result-context');
  if (!el) return;
  const profile = getProfile(state.input.profileId);
  const res = resolutionMeta(state.input.resolution);
  el.textContent = `预算 ${money(state.input.budget)} · ${profile.name} · ${res.label}${state.modified ? ' · 已微调' : ''}`;
}

function renderPriceBanner() {
  const slot = $('#price-banner');
  if (!slot) return;
  const p = state.price;
  const isLive = p.mode === 'live' && p.providerConfigured && state.apiAvailable;
  const isLocal = !state.apiAvailable || p.mode === 'local';
  if (isLive) {
    const status = p.loading && !p.updatedAt
      ? '正在获取各平台实时到手价...'
      : p.updatedAt
        ? `已更新 ${p.liveCount}/${p.requested} 件配件 · 各平台当天最低到手价（含券后估算）`
        : '实时比价已启用，点击右侧按钮刷新当天最低价。';
    const warning = p.warning ? `<span> ${esc(p.warning)}</span>` : '';
    slot.innerHTML = `
      <div class="price-banner" data-mode="live">
        <span class="price-banner-icon">${icon('shield')}</span>
        <div class="price-banner-text"><strong>实时比价已接入</strong>${esc(status)}${warning}</div>
        <div class="price-banner-actions">
          <span class="price-banner-meta">${p.updatedAt ? `更新于 ${formatDateTime(p.updatedAt)}` : '等待首次刷新'}</span>
          <button class="btn-refresh ${p.loading ? 'is-loading' : ''}" type="button" data-action="refresh-prices" ${p.loading ? 'disabled' : ''}>${icon('refresh')}${p.loading ? '获取中' : '刷新比价'}</button>
        </div>
      </div>`;
    return;
  }
  if (isLocal) {
    slot.innerHTML = `
      <div class="price-banner" data-mode="local">
        <span class="price-banner-icon">${icon('info')}</span>
        <div class="price-banner-text"><strong>本地计算 · 参考价快照</strong>边缘接口暂不可用，已用浏览器内置引擎生成方案；价格为 ${SNAPSHOT_DATE} 参考快照，非实时行情。</div>
        <div class="price-banner-actions">
          <span class="price-banner-meta">本地引擎 v1.0.0</span>
          <button class="btn-refresh ${p.loading ? 'is-loading' : ''}" type="button" data-action="refresh-prices" ${p.loading ? 'disabled' : ''}>${icon('refresh')}${p.loading ? '连接中' : '重试比价'}</button>
        </div>
      </div>`;
    return;
  }
  const fellBack = p.providerConfigured && Boolean(p.warning);
  slot.innerHTML = `
    <div class="price-banner" data-mode="reference">
      <span class="price-banner-icon">${icon(fellBack ? 'refresh' : 'info')}</span>
      <div class="price-banner-text"><strong>${fellBack ? '实时比价暂不可用 · 已回退参考价快照' : `参考价快照 · ${SNAPSHOT_DATE}`}</strong>${fellBack ? esc(p.warning) : '当前未配置实时比价源，页面价格为预算参考而非当天最低价。点击任意配件展开六平台比价并跳转实时搜索核价；接入聚合源后自动显示当天到手价。'}</div>
      <div class="price-banner-actions">
        <button class="btn-refresh ${p.loading ? 'is-loading' : ''}" type="button" data-action="refresh-prices" ${p.loading ? 'disabled' : ''}>${icon('refresh')}${p.loading ? '查询中' : '刷新比价'}</button>
      </div>
    </div>`;
}

function renderBudgetAlert() {
  const slot = $('#budget-alert');
  if (!slot) return;
  const profile = getProfile(state.input.profileId);
  const { budget } = state.input;
  let html = '';
  if (!state.planFeasible) {
    const min = state.minRequired;
    if (min) {
      const gap = Math.max(0, min - budget);
      const suggestion = Math.ceil(min / 500) * 500;
      html = `<div class="budget-alert">${icon('info')}<div><strong>预算低于最低装机门槛，暂时配不出「${esc(profile.name)}」方案</strong>当前预算 ${money(budget)}，而目录内最便宜的可行整机约 ${money(min)}，还差 ${money(gap)}。下方为预算附近最接近目标的方案（均超出预算，仅供参考）；可以把预算调到 ${money(suggestion)} 以上，或把性能目标改为「学习办公」。</div></div>`;
    } else {
      html = `<div class="budget-alert">${icon('info')}<div><strong>暂时没有可用方案</strong>请调整预算或性能目标后重试。</div></div>`;
    }
  } else if (state.desc?.overBudget) {
    html = `<div class="budget-alert">${icon('info')}<div><strong>当前微调后的配置已超出预算 ${money(state.total - budget)}</strong>可以换回更便宜的配件，或直接提高预算；跑分与兼容性已按新配置重算。</div></div>`;
  }
  const customNote = state.activePlanIndex < 0
    ? `<div class="custom-note">${icon('swap')}<span>当前展示的是自定义配置（来自手动换件或分享链接），未对应上方任何一套推荐方案。点击任意方案可切回规划器推荐。</span></div>`
    : '';
  slot.innerHTML = customNote + html;
}

function planViewModel(plan, index) {
  if (index === state.activePlanIndex) {
    return {
      plan, desc: state.desc, total: state.total, modified: state.modified,
    };
  }
  const total = currentTotal(plan.build);
  const desc = describeBuild(plan.build, {
    budget: state.input.budget,
    profileId: state.input.profileId,
    resolution: state.input.resolution,
    preference: state.input.preference,
    totalOverride: total,
    overBudget: total > state.input.budget,
  });
  return {
    plan, desc, total, modified: false,
  };
}

function renderPlans() {
  const grid = $('#plan-grid');
  if (!grid) return;
  if (!state.plans.length) {
    grid.dataset.count = '0';
    grid.innerHTML = '<div class="plan-empty">暂无可用方案，请调整预算或性能目标后重新生成。</div>';
    return;
  }
  grid.dataset.count = String(Math.min(3, state.plans.length));
  grid.innerHTML = state.plans.map((plan, index) => {
    const vm = planViewModel(plan, index);
    const { desc, total, modified } = vm;
    const isActive = index === state.activePlanIndex;
    const diff = state.input.budget - total;
    const over = total > state.input.budget;
    const badge = over ? (plan.key === 'max' ? '最接近方案' : plan.key === 'sweet' ? '省钱备选' : '门槛方案') : plan.badge;
    const saveText = over ? `超出预算 ${money(-diff)}` : `预算结余 ${money(diff)}`;
    const fit = desc.fitScore;
    const metric = desc.keyMetric;
    return `
      <button type="button" class="plan-card ${isActive ? 'is-active' : ''}" data-action="select-plan" data-index="${index}" aria-pressed="${isActive}">
        <span class="plan-top">
          <span class="plan-badge ${over ? 'is-over' : ''}">${esc(badge)}</span>
          <span class="plan-radio">${icon('check')}</span>
        </span>
        <h3 class="plan-name">${esc(plan.name)}</h3>
        <p class="plan-tagline">${esc(plan.tagline)}</p>
        ${modified ? '<span class="modified-tag">已微调</span>' : ''}
        <span class="plan-price"><span class="cur">¥</span><strong>${amountText(total)}</strong><span class="plan-save ${over ? 'is-over' : ''}">${saveText}</span></span>
        <span class="plan-fit">
          <span class="fit-label"><span>目标达成度</span><strong>${formatFit(fit)}</strong></span>
          <span class="fit-bar"><i style="width:${clamp(fit, 0, 100)}%"></i></span>
        </span>
        <span class="plan-metrics">
          <span class="plan-metric"><span>RIG 模拟跑分</span><strong>${formatNumber(desc.rigScore)}</strong></span>
          <span class="plan-metric"><span>${esc(shortKeyLabel(metric))}</span><strong>${esc(keyMetricValue(metric))}<small>${esc(metric.unit)}</small></strong></span>
        </span>
      </button>`;
  }).join('');
}

function renderOfferCard(offer) {
  const platform = PLATFORM_MAP[offer.platform] || { name: offer.platformName || offer.platform, short: '--', color: '#333' };
  const live = Boolean(offer.live);
  const flag = offer.lowest
    ? (live ? '实时最低' : '参考最低')
    : (live ? '实时价' : '参考价');
  const coupon = live && offer.coupon ? ` · ${esc(offer.coupon)}` : '';
  return `
    <a class="offer ${offer.lowest ? 'is-lowest' : ''}" href="${esc(offer.url)}" target="_blank" rel="noopener noreferrer">
      <span class="offer-top">
        <span class="platform-badge" data-short="${esc(platform.short)}" style="--platform-color:${esc(platform.color)}">${esc(platform.name)}</span>
        <span class="offer-flag ${live ? '' : 'ref'}">${flag}</span>
      </span>
      <strong class="offer-price">${money(offer.price)}</strong>
      <span class="offer-shop">${esc(offer.shop)}${coupon}</span>
      <span class="offer-cta">去${esc(platform.name)}核价 ${icon('arrow-up-right')}</span>
    </a>`;
}

function renderPartDetail(categoryKey, part) {
  if (!part || !(part.price > 0)) {
    return `
      <div class="part-detail">
        <div class="detail-inner">
          <div class="included-note">${icon('info')}<span>该核显集成在处理器中，无需单独购买，因此没有独立报价。它的性能已计入配置单与模拟跑分；如需大幅提升游戏性能，可用「换件」加装独立显卡。</span></div>
        </div>
      </div>`;
  }
  const entry = priceEntryFor(categoryKey, part);
  const offers = entry.offers;
  const isLive = entry.mode === 'live';
  const meta = isLive
    ? `实时到手价 · 已取到 ${offers.length}/6 个平台 · 更新于 ${formatDateTime(state.price.updatedAt)}`
    : `参考价快照 · ${SNAPSHOT_DATE} · 到手价含券估算，非实时行情`;
  const note = isLive
    ? '<strong>实时价说明：</strong>由已配置的聚合源返回，每个平台仅保留最低到手价；优惠券、会员价与地区库存会导致结算页价格变化，下单前请以平台结算页为准。'
    : '<strong>参考价说明：</strong>以上为 2026-12-28 的公开市场参考快照，不代表任何平台当天实时价格。点击任意报价卡片可跳转到对应平台的实时搜索结果核价，实际到手价以结算页为准。';
  const aibNote = categoryKey === 'gpu' && Array.isArray(part.aibs) && part.aibs.length
    ? `<p class="detail-note detail-aibs"><strong>可选 AIB 品牌：</strong>${esc(part.aibs.join(' / '))}。同一芯片不同品牌主要在散热、频率、外观与保修上有差异，报价为同芯片参考价。</p>`
    : '';
  return `
    <div class="part-detail">
      <div class="detail-inner">
        <div class="detail-head"><span>${isLive ? '六平台实时比价' : '六平台参考比价'}</span><span>${esc(meta)}</span></div>
        ${aibNote}
        <div class="offer-grid">${offers.map(renderOfferCard).join('')}</div>
        <p class="detail-note">${note}</p>
      </div>
    </div>`;
}

function renderConfigCard() {
  const card = $('#config-card');
  if (!card || !state.build) return;
  const checks = state.compat?.checks || [];
  const passed = checks.filter((check) => check.ok).length;
  const compatOk = state.compat?.ok;
  const summary = state.desc.summary;
  const headers = `
    <div class="card-head">
      <div>
        <span class="kicker">CONFIGURATION · 8 PARTS</span>
        <h3>配置清单</h3>
        <p class="card-head-sub">点击任意配件展开六平台比价，或使用「换件」在不破坏兼容性的前提下微调。</p>
      </div>
      <div class="config-chips">
        <span class="chip ${compatOk ? 'good' : 'warn'}">${icon('shield')}兼容性 ${passed}/${checks.length || 8}</span>
        <span class="chip">${icon('bolt')}核心峰值 ${summary.corePeak}W</span>
        <span class="chip">${icon('psu')}推荐电源 ${summary.requiredPsu}W</span>
      </div>
    </div>`;

  const rows = CATEGORY_KEYS.map((key) => {
    const category = CATEGORIES.find((item) => item.key === key);
    const part = state.build[key];
    const open = state.expandedCategory === key;
    const chips = specChips(key, part).join(' · ');
    let priceHtml = '';
    if (!(part.price > 0)) {
      priceHtml = '<span class="price-now is-included">随 CPU 附带</span>';
    } else {
      const entry = priceEntryFor(key, part);
      const best = entry.offers[0];
      const platform = best ? PLATFORM_MAP[best.platform] : null;
      const isLive = entry.mode === 'live';
      const price = isLive && best ? best.price : part.price;
      priceHtml = `
        <span class="price-now">${money(price)}</span>
        <span class="price-best ${isLive ? 'is-live' : 'is-ref'}">
          ${platform ? `<i class="dot" style="background:${esc(platform.color)}"></i>${esc(platform.name)} · ${isLive ? '实时最低' : '参考最低'}` : '参考价'}
        </span>`;
    }
    return `
      <article class="part-row ${open ? 'is-open' : ''}" data-cat="${key}">
        <div class="part-main">
          <button class="part-toggle" type="button" data-action="toggle-offers" data-cat="${key}" aria-expanded="${open}">
            <span class="part-icon">${icon(category.icon)}</span>
            <span class="part-info">
              <span class="part-cat">${category.name}<em>${category.en}</em></span>
              <strong class="part-name">${esc(part.name)}</strong>
              <span class="part-specs">${esc(chips)}</span>
            </span>
            <span class="part-price">${priceHtml}</span>
          </button>
          <div class="part-tools">
            <button class="btn-swap" type="button" data-action="open-swap" data-cat="${key}">${icon('swap')}换件</button>
            <button class="btn-chev" type="button" data-action="toggle-offers" data-cat="${key}" aria-expanded="${open}" aria-label="${open ? '收起' : '展开'}${category.name}比价">${icon('chevron-down')}</button>
          </div>
        </div>
        ${open ? renderPartDetail(key, part) : ''}
      </article>`;
  }).join('');

  card.innerHTML = `${headers}<div class="part-list">${rows}</div>`;
}

function benchOptionsFor(part) {
  if (!state.build) return {};
  const res = state.benchView.resolution;
  return {
    profileId: state.input.profileId,
    resolution: res,
    mode: state.benchView.mode,
    rt: state.benchView.rt,
  };
}

function fpsToneClass(tone) {
  if (tone === 'warn') return 'is-warn';
  if (tone === 'bad') return 'is-bad';
  return '';
}

function renderBenchCard() {
  const card = $('#bench-card');
  if (!card || !state.build) return;
  const sim = simulateBenchmark(state.build, benchOptionsFor());
  // 不支持帧生成 / 光追时，自动把视图拉回真实可用档位
  if (state.benchView.mode !== sim.mode) state.benchView.mode = sim.mode;
  if (state.benchView.rt !== sim.rt) state.benchView.rt = sim.rt;

  const fit = sim.fitScore;
  const fitRounded = Math.round(fit);
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - clamp(fit, 0, 100) / 100);
  const maxFps = Math.max(...sim.games.map((game) => game.fps));
  const scaleMax = Math.max(240, Math.ceil(maxFps / 120) * 120);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => Math.round(scaleMax * ratio));
  const avgLow = Math.round(sim.games.reduce((sum, game) => sum + game.low1, 0) / sim.games.length);

  const resButtons = RESOLUTIONS.map((res) => `
    <button type="button" class="${sim.resolution === res.id ? 'is-active' : ''}" data-action="bench-res" data-id="${res.id}" aria-pressed="${sim.resolution === res.id}">${res.label}</button>`).join('');
  const fgSupported = sim.supported.frameGen;
  const rtSupported = sim.supported.rt;
  const modeButtons = [
    { id: 'native', label: '原生画质' },
    { id: 'upscale', label: '质量超分' },
    { id: 'upscale_fg', label: '超分 + 帧生成', disabled: !fgSupported, title: fgSupported ? '' : `${sim.gpuCapability.label} 在当前模拟中不支持帧生成` },
  ].map((item) => `
    <button type="button" class="${sim.mode === item.id ? 'is-active' : ''}" data-action="bench-mode" data-id="${item.id}" aria-pressed="${sim.mode === item.id}" ${item.disabled ? 'disabled' : ''} title="${esc(item.title)}">${item.label}</button>`).join('');

  const scaleHtml = `<div class="fps-scale">${ticks.map((tick) => `<span>${tick}</span>`).join('')}</div>`;
  const gamesHtml = sim.games.map((game) => {
    const width = clamp((game.fps / scaleMax) * 100, 3, 100);
    return `
      <div class="fps-row">
        <div class="fps-name"><strong title="${esc(game.name)}">${esc(game.shortName || game.name)}</strong><span>${esc(game.tag)} · 1% Low ${game.low1} FPS</span></div>
        <div class="fps-track" title="${esc(game.name)} 模拟 ${game.fps} FPS / 1% Low ${game.low1} FPS"><div class="fps-fill ${fpsToneClass(game.rating.tone)}" style="width:${width}%"></div></div>
        <div class="fps-value"><strong>${game.fps}<small>&nbsp;FPS</small></strong><span>${esc(game.rating.label)}</span></div>
      </div>`;
  }).join('');

  let modeNote = `基准锚点：RTX 5060 + R9 9800X3D = 100%。当前为 ${sim.resolutionMeta.short} · ${esc(sim.modeLabel)}${sim.rt ? '（光追仅作用于 3A 游戏）' : ''}。`;
  if (sim.mode !== 'native') {
    modeNote += ` 已应用 ${esc(sim.gpuCapability.label)} ${sim.mode === 'upscale_fg' ? '质量超分 + 帧生成' : '质量超分'}；`;
    modeNote += sim.mode === 'upscale_fg' ? '帧生成只提升平均帧，1% Low 按渲染帧估算。' : '超分提升按显卡支持档位计算。';
  }
  if (sim.modeRequested === 'upscale_fg' && sim.mode !== 'upscale_fg') {
    modeNote += ' 当前显卡不支持帧生成模拟，已按质量超分显示。';
  }
  modeNote += ' 所有数字均为模拟估算，不代表实测成绩。';

  const subscoresHtml = sim.subScores.map((item) => `
    <div class="subscore" title="${esc(item.note)}">
      <div class="subscore-head"><span>${esc(item.label)}</span><strong>${esc(item.display)}</strong></div>
      <div class="subscore-bar"><i style="width:${clamp(item.pct, 0, 100)}%"></i></div>
    </div>`).join('');

  const p = sim.productivity;
  const aiValue = p.aiRecommended ? `${Math.round(p.aiImageSec)}<small>秒</small>` : '不推荐';
  const bn = sim.bottleneck;
  const bnClass = bn.tone === 'warn' ? 'warn' : bn.tone === 'ok' ? 'ok' : '';
  const fitTone = sim.fitScore >= 88 ? 'good' : sim.fitScore >= 75 ? 'ok' : 'warn';

  card.innerHTML = `
    <div class="bench-inner">
      <div class="bench-head">
        <div class="bench-title">
          <span class="kicker">SIMULATION LAB</span>
          <h3>模拟跑分台 <span class="beta-tag">SIMULATED</span></h3>
        </div>
        <div class="bench-controls">
          <div class="bench-control-row">
            <span class="bench-control-label">分辨率</span>
            <div class="seg seg-dark seg-sm" role="group" aria-label="模拟分辨率">${resButtons}</div>
          </div>
          <div class="bench-control-row">
            <span class="bench-control-label">画质</span>
            <div class="seg seg-dark seg-sm" role="group" aria-label="模拟画质模式">${modeButtons}</div>
            <button class="rt-toggle" type="button" data-action="toggle-rt" aria-pressed="${sim.rt}" ${rtSupported ? '' : 'disabled'} title="${rtSupported ? '开关光线追踪（仅影响 3A 游戏）' : '当前显卡不支持光追模拟'}">
              光追 RT <span class="switch" aria-hidden="true"></span>
            </button>
          </div>
        </div>
      </div>

      <div class="bench-body">
        <div class="score-panel">
          <div class="gauge-row">
            <div class="gauge" role="img" aria-label="目标达成度 ${fitRounded}%">
              <svg viewBox="0 0 124 124" aria-hidden="true">
                <circle class="gauge-track" cx="62" cy="62" r="${radius}"></circle>
                <circle class="gauge-fill" cx="62" cy="62" r="${radius}" stroke-dasharray="${circumference.toFixed(2)}" stroke-dashoffset="${dashOffset.toFixed(2)}"></circle>
              </svg>
              <div class="gauge-center"><strong>${fitRounded}%</strong><span>目标达成度</span></div>
            </div>
            <div class="gauge-copy">
              <div class="fit-label"><span>${esc(sim.profileName)} · ${esc(sim.resolutionMeta.label)}</span></div>
              <div class="fit-status">${icon(fitTone === 'good' ? 'check' : 'gauge')}${esc(sim.fit.label)}</div>
              <div class="rig-line"><strong>${formatNumber(sim.rigScore)}</strong>RIG 综合跑分（模拟）</div>
            </div>
          </div>
          <div class="subscores">${subscoresHtml}</div>
        </div>

        <div class="fps-panel">
          <div class="fps-head"><strong>游戏帧率推演</strong><span>当前：${esc(sim.resolutionMeta.label)} · ${esc(sim.modeLabel)}</span></div>
          ${scaleHtml}
          <div class="fps-list">${gamesHtml}</div>
          <div class="fps-summary">
            <span class="fps-pill">3A 均帧 <strong>${sim.summary.avgAaa}</strong> FPS</span>
            <span class="fps-pill">竞技均帧 <strong>${sim.summary.avgEsports}</strong> FPS</span>
            <span class="fps-pill">1% Low 均值 <strong>${avgLow}</strong> FPS</span>
          </div>
          <p class="fps-note">${modeNote}</p>
        </div>
      </div>

      <div class="prod-grid">
        <div class="prod-card">
          <div class="prod-top">${icon('video')}<span>4K 视频导出</span></div>
          <div class="prod-value">${p.videoExportMin}<small>分钟</small></div>
          <div class="prod-note">10 分钟时间线 · H.265 硬编估算</div>
        </div>
        <div class="prod-card">
          <div class="prod-top">${icon('layers')}<span>Blender 渲染</span></div>
          <div class="prod-value">${p.blenderMin}<small>分钟</small></div>
          <div class="prod-note">Classroom 场景 · Cycles 估算</div>
        </div>
        <div class="prod-card">
          <div class="prod-top">${icon('code')}<span>代码编译</span></div>
          <div class="prod-value">${p.compileSec}<small>秒</small></div>
          <div class="prod-note">中型 C++ 工程 · 全量构建估算</div>
        </div>
        <div class="prod-card">
          <div class="prod-top">${icon('spark')}<span>本地 AI 出图</span></div>
          <div class="prod-value ${p.aiRecommended ? '' : 'is-text'}">${aiValue}</div>
          <div class="prod-note">${p.aiRecommended ? 'SDXL 1024×1024 · 20 步估算' : '显存或算力不足，建议独立显卡'}</div>
        </div>
      </div>

      <div class="bottleneck">
        <div class="bn-score"><span>CPU / GPU 匹配度</span><strong>${bn.score}%</strong></div>
        <div class="bn-copy">
          <div class="bn-title"><strong>${esc(bn.label)}</strong><span class="bn-badge ${bnClass}">${esc(sim.resolutionMeta.label)} 分辨率</span></div>
          <p>${esc(bn.advice)}</p>
        </div>
      </div>
      <p class="bench-disclaimer">模拟说明：跑分、帧率与耗时为基于公开硬件规格与评测锚点的估算，不是官方成绩或实测数据；实际表现受驱动版本、散热、内存频率与时序、游戏版本及画质设置影响。RIG 综合跑分仅用于本工具内横向比较。</p>
    </div>`;
}

function renderAside() {
  const aside = $('#result-aside');
  if (!aside || !state.build || !state.desc) return;
  const { budget } = state.input;
  const total = state.total;
  const diff = budget - total;
  const pct = budget > 0 ? Math.round((total / budget) * 100) : 0;
  const over = diff < 0;
  const profile = getProfile(state.input.profileId);
  const summary = state.desc.summary;

  const insights = [];
  if (state.modified) insights.push('当前为手动微调后的配置，以下指标已按新配件重新计算。');
  insights.push(...state.desc.insights);
  if (state.compat?.warnings?.length) {
    insights.push(`兼容提示：${state.compat.warnings[0].message}`);
  }

  const priceNote = state.price.mode === 'live' && state.price.providerConfigured
    ? '实时价来自已配置的聚合源，可能因优惠券、会员与地区变化；下单前请以平台结算页为准。'
    : '当前为参考价快照，价格可能随平台活动波动；下单前请展开比价并跳转实时核价。';

  aside.innerHTML = `
    <div class="card aside-card">
      <span class="kicker">BUILD SUMMARY</span>
      <div class="aside-total-label">当前方案总价 · ${esc(profile.name)}</div>
      <div class="aside-total ${over ? 'is-over' : ''}"><span class="cur">¥</span><strong>${amountText(total)}</strong></div>
      <div class="budget-line">
        <span>预算 ${money(budget)} · 已用 ${pct}%</span>
        <strong class="${over ? 'is-over' : ''}">${over ? `超出 ${money(-diff)}` : `结余 ${money(diff)}`}</strong>
      </div>
      <div class="budget-bar"><i class="${over ? 'is-over' : ''}" style="width:${clamp(pct, 0, 100)}%"></i></div>
      <div class="aside-stats">
        <div><span>目标达成</span><strong>${formatFit(state.desc.fitScore)}</strong></div>
        <div><span>综合跑分</span><strong>${formatNumber(state.desc.rigScore)}</strong></div>
        <div><span>整机峰值</span><strong>${summary.corePeak}<small>W</small></strong></div>
      </div>
      <div class="aside-actions">
        <button class="btn btn-primary" type="button" data-action="copy-build">${icon('copy')}复制配置单</button>
        <div class="btn-row">
          <button class="btn" type="button" data-action="copy-link">${icon('share')}分享链接</button>
          <button class="btn" type="button" data-action="print">${icon('print')}打印 / PDF</button>
        </div>
      </div>
    </div>
    <div class="card insight-card">
      <h4>${icon('spark')}配置点评</h4>
      <ul class="insight-list">${insights.slice(0, 5).map((line) => `<li>${esc(line)}</li>`).join('')}</ul>
    </div>
    <p class="aside-note">${priceNote}</p>`;
}

function renderResult() {
  if (!state.build) return;
  recomputeCurrent();
  updateModePill();
  updateDataCallout();
  renderContext();
  renderPriceBanner();
  renderBudgetAlert();
  renderPlans();
  renderConfigCard();
  renderBenchCard();
  renderAside();
}

/* -------------------------------------------------------------------------- */
/* 生成方案                                                                    */
/* -------------------------------------------------------------------------- */

function hydratePlans(rawPlans) {
  return (rawPlans || []).map((plan) => {
    const build = resolveBuildFromIds(plan.itemIds);
    if (!build) return null;
    return { ...plan, build };
  }).filter(Boolean);
}

async function generatePlansFlow({ scroll = true, silent = false, presetBuild = null } = {}) {
  if (state.loading) return;
  const payload = {
    budget: clamp(Math.round(Number(state.input.budget) || DEFAULT_INPUT.budget), BUDGET_MIN, BUDGET_MAX),
    profileId: state.input.profileId,
    resolution: state.input.resolution,
    preference: state.input.preference,
  };
  state.loading = true;
  setGenerateLoading(true);

  let result = null;
  let usedLocal = false;
  try {
    const apiPromise = (async () => {
      try {
        const data = await fetchJson('/api/recommend', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }, silent ? 3500 : 4500);
        return data?.ok ? data : null;
      } catch {
        return null;
      }
    })();
    const delay = new Promise((resolve) => setTimeout(resolve, silent ? 0 : 420));
    const [apiData] = await Promise.all([apiPromise, delay]);

    if (apiData && Array.isArray(apiData.plans)) {
      state.apiAvailable = true;
      result = {
        feasible: apiData.feasible,
        minRequired: apiData.minRequired,
        plans: apiData.plans,
        input: apiData.input,
      };
    } else {
      usedLocal = true;
      state.apiAvailable = false;
      const local = generatePlans(payload);
      result = {
        feasible: local.feasible,
        minRequired: local.minRequired,
        plans: local.plans,
        input: local.input,
      };
    }
  } catch {
    usedLocal = true;
    state.apiAvailable = false;
    const local = generatePlans(payload);
    result = {
      feasible: local.feasible,
      minRequired: local.minRequired,
      plans: local.plans,
      input: local.input,
    };
  }

  state.input = { ...state.input, ...(result.input || payload) };
  state.plans = hydratePlans(result.plans);
  state.planFeasible = Boolean(result.feasible);
  state.minRequired = result.minRequired ?? null;
  state.loading = false;
  setGenerateLoading(false);
  syncInputUI();

  if (!state.plans.length) {
    toast('没有生成可用方案，请调整预算或性能目标后重试。');
    return;
  }

  state.expandedCategory = null;
  state.benchView = getDefaultView(state.input.profileId, state.input.resolution);

  // 重置价格状态：参考快照立即生效；若已配置实时源，稍后自动刷新
  state.price.byProduct = {};
  state.price.partial = false;
  state.price.liveCount = 0;
  state.price.requested = 0;
  state.price.updatedAt = null;
  state.price.warning = null;
  state.price.loading = false;
  state.price.requestId += 1;
  state.price.mode = !state.apiAvailable ? 'local' : (state.price.providerConfigured ? 'live' : 'reference');

  if (presetBuild) {
    const matchIndex = state.plans.findIndex((plan) => buildIdString(plan.build) === buildIdString(presetBuild));
    state.activePlanIndex = matchIndex;
    state.build = presetBuild;
    state.modified = matchIndex === -1;
  } else {
    state.activePlanIndex = 0;
    state.build = state.plans[0].build;
    state.modified = false;
  }

  renderResult();
  syncUrl();
  if (!silent && scroll) {
    requestAnimationFrame(() => {
      $('#workspace')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
  if (usedLocal && !silent) toast('边缘接口暂不可用，已在本地完成计算（参考价快照）。');
  if (state.price.providerConfigured && state.apiAvailable) {
    refreshPrices({ silent: true });
  }
}

function selectPlan(index, { scroll = false } = {}) {
  const plan = state.plans[index];
  if (!plan) return;
  if (index === state.activePlanIndex) {
    if (!state.modified) return;
    state.build = plan.build;
    state.modified = false;
    toast('已还原该方案的原始配置。');
  } else {
    state.activePlanIndex = index;
    state.build = plan.build;
    state.modified = false;
  }
  state.expandedCategory = null;
  state.benchView = getDefaultView(state.input.profileId, state.input.resolution);
  renderResult();
  syncUrl();
  if (scroll) $('#workspace')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* -------------------------------------------------------------------------- */
/* 价格刷新                                                                    */
/* -------------------------------------------------------------------------- */

async function refreshPrices({ silent = false } = {}) {
  if (!state.build) return;
  if (state.price.loading) return;
  const ids = CATEGORY_KEYS.map((key) => state.build[key].id);
  const requestId = state.price.requestId + 1;
  state.price.requestId = requestId;
  state.price.loading = true;
  if (!silent) renderPriceBanner();

  try {
    const data = await fetchJson('/api/prices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids }),
    }, 9000);
    if (requestId !== state.price.requestId) return;
    if (!data?.ok) throw new Error('PRICE_REQUEST_FAILED');
    state.apiAvailable = true;
    state.price.providerConfigured = Boolean(data.providerConfigured);
    state.price.partial = Boolean(data.partial);
    state.price.liveCount = Number(data.liveCount) || 0;
    state.price.requested = Number(data.requested) || 0;
    state.price.updatedAt = data.updatedAt || null;
    state.price.warning = data.warning || null;
    for (const [id, rawOffers] of Object.entries(data.offers || {})) {
      const offers = sortOffers(rawOffers || []);
      const mode = data.modes?.[id] || (offers[0]?.live ? 'live' : 'reference');
      if (offers.length) state.price.byProduct[id] = { offers, mode };
    }
    if (data.mode === 'live') {
      state.price.mode = 'live';
      if (!silent) {
        toast(data.partial ? '实时比价已更新（部分配件回退参考价）。' : `已更新 ${data.liveCount} 件配件的实时最低价。`);
      }
    } else {
      state.price.mode = state.apiAvailable ? 'reference' : 'local';
      if (!silent) {
        toast(data.providerConfigured
          ? (data.warning || '实时比价源暂不可用，已回退参考价快照。')
          : '未配置实时比价源，当前展示参考价快照（非实时行情）。');
      }
    }
  } catch {
    if (requestId !== state.price.requestId) return;
    if (!silent) toast('比价服务暂时不可用，已保留当前价格。');
    if (!state.price.updatedAt) {
      state.price.mode = state.apiAvailable ? 'reference' : 'local';
      state.price.warning = state.price.providerConfigured ? '实时比价请求失败，当前回退参考价快照。' : null;
    }
  } finally {
    if (requestId === state.price.requestId) {
      state.price.loading = false;
      renderResult();
    }
  }
}

/* -------------------------------------------------------------------------- */
/* 换件弹窗                                                                    */
/* -------------------------------------------------------------------------- */

let lastFocusedElement = null;

function openModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  lastFocusedElement = document.activeElement;
  el.hidden = false;
  document.body.classList.add('modal-open');
  requestAnimationFrame(() => {
    const focusable = el.querySelector('button:not([disabled]), input:not([disabled]), a[href]');
    focusable?.focus({ preventScroll: true });
  });
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (!el || el.hidden) return;
  el.hidden = true;
  if (id === 'swap-modal') state.swap.open = false;
  if (!document.querySelector('.modal-backdrop:not([hidden])')) document.body.classList.remove('modal-open');
  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
    lastFocusedElement.focus({ preventScroll: true });
  }
}

function buildSwapItems(category) {
  const context = {
    budget: state.input.budget,
    profileId: state.input.profileId,
    resolution: state.input.resolution,
    preference: state.input.preference,
  };
  const currentDesc = state.desc;
  const candidates = listSwapCandidates(state.build, category);
  const items = candidates.map((part) => {
    const compat = checkBuildCompat({ ...state.build, [category]: part });
    const isCurrent = state.build[category].id === part.id;
    let desc = null;
    let performance = null;
    if (compat.ok) {
      const evaluated = evaluateSwap(state.build, category, part, context);
      desc = evaluated.desc;
      performance = {
        rigDelta: desc.rigScore - currentDesc.rigScore,
        fitDelta: desc.fitScore - currentDesc.fitScore,
        keyDelta: desc.keyMetric.raw - currentDesc.keyMetric.raw,
        keyMetric: desc.keyMetric,
      };
    }
    const currentPrice = effectivePrice(category, state.build[category]);
    const price = effectivePrice(category, part);
    return {
      part, compat, isCurrent, desc, performance,
      price, priceDelta: isCurrent ? 0 : price - currentPrice,
      searchText: `${part.name} ${part.brand || ''} ${(part.aibs || []).join(' ')} ${(part.tags || []).join(' ')} ${specChips(category, part).join(' ')}`.toLowerCase(),
    };
  }).sort((a, b) => {
    if (a.isCurrent) return -1;
    if (b.isCurrent) return 1;
    if (a.compat.ok !== b.compat.ok) return a.compat.ok ? -1 : 1;
    return a.part.price - b.part.price || (b.performance?.rigDelta || 0) - (a.performance?.rigDelta || 0);
  });
  return items;
}

function renderSwapList() {
  const list = $('#swap-list');
  const swap = state.swap;
  if (!list || !swap.category) return;
  const categoryMeta = CATEGORIES.find((item) => item.key === swap.category);
  const query = swap.query.trim().toLowerCase();
  const visible = swap.items.filter((item) => {
    if (swap.onlyCompatible && !item.compat.ok) return false;
    if (!query) return true;
    return item.searchText.includes(query) || item.part.id.toLowerCase().includes(query);
  });

  if (!visible.length) {
    list.innerHTML = `<div class="swap-empty"><strong>没有符合条件的${esc(categoryMeta.name)}</strong>${query ? `没有找到包含「${esc(swap.query)}」的型号。` : '当前筛选下没有可显示的选项。'}试试清空搜索关键词，或取消勾选「仅看兼容项」。</div>`;
  } else {
    list.innerHTML = visible.map((item) => {
      const { part, compat, isCurrent, performance } = item;
      const selected = swap.selectedId === part.id;
      const disabled = !compat.ok;
      const aibText = swap.category === 'gpu' && Array.isArray(part.aibs) && part.aibs.length
        ? ` · AIB：${part.aibs.slice(0, 3).join('/')} 等`
        : '';
      const chips = `${specChips(swap.category, part).join(' · ')}${aibText}`;
      let statusHtml = '';
      if (disabled) {
        statusHtml = `<span class="swap-status bad">${icon('x')}不兼容：${esc(compat.errors[0]?.message || '与当前配置冲突')}</span>`;
      } else if (compat.warnings?.length) {
        statusHtml = `<span class="swap-status ok" title="${esc(compat.warnings.map((w) => w.message).join(' '))}">${icon('check')}兼容 · 有提示</span>`;
      } else {
        statusHtml = `<span class="swap-status ok">${icon('check')}兼容</span>`;
      }
      let perfHtml = '';
      if (performance) {
        const rigDelta = performance.rigDelta;
        const rigClass = rigDelta > 0 ? 'up' : rigDelta < 0 ? 'down' : 'flat';
        const rigText = rigDelta === 0 ? 'RIG 持平' : `RIG ${rigDelta > 0 ? '+' : '-'}${formatNumber(Math.abs(rigDelta))}`;
        const fitDelta = performance.fitDelta;
        const fitText = Math.abs(fitDelta) < 0.05 ? '达成度持平' : `达成度 ${fitDelta > 0 ? '+' : '-'}${Math.abs(fitDelta).toFixed(1)}%`;
        perfHtml = `<span class="delta ${rigClass}">${rigText}</span><small>${fitText}</small>`;
      } else {
        perfHtml = '<span class="delta flat">不可用</span><small>未通过兼容校验</small>';
      }
      const pct = item.priceDelta;
      const pctClass = pct > 0 ? 'down' : pct < 0 ? 'up' : 'flat';
      const pctText = isCurrent ? '当前配置' : pct === 0 ? '价格持平' : `${pct > 0 ? '+' : '-'}${money(Math.abs(pct))}`;
      const priceLabel = !(part.price > 0) ? '随 CPU 附带' : money(item.price);
      return `
        <button type="button" class="swap-item ${selected ? 'is-selected' : ''} ${disabled ? 'is-disabled' : ''}" data-action="pick-swap" data-id="${esc(part.id)}" ${disabled ? 'disabled' : ''} aria-pressed="${selected}">
          <span class="swap-radio" aria-hidden="true"></span>
          <span class="swap-main">
            <span class="swap-name">${esc(part.name)}${isCurrent ? '<em class="current-tag">当前</em>' : ''}${part.integrated ? '<em class="current-tag">核显</em>' : ''}</span>
            <span class="swap-specs">${esc(chips)}</span>
            ${statusHtml}
          </span>
          <span class="swap-perf">${perfHtml}</span>
          <span class="swap-price"><strong>${esc(priceLabel)}</strong><span class="delta ${pctClass}">${esc(pctText)}</span></span>
        </button>`;
    }).join('');
  }
  updateSwapFooter();
}

function updateSwapFooter() {
  const deltaEl = $('#swap-delta');
  const confirmBtn = $('#swap-confirm');
  if (!deltaEl || !confirmBtn) return;
  const swap = state.swap;
  const currentPart = state.build[swap.category];
  const item = swap.items.find((entry) => entry.part.id === swap.selectedId);
  if (!item) {
    deltaEl.textContent = '请选择要更换的配件。';
    confirmBtn.disabled = true;
    return;
  }
  if (item.part.id === currentPart.id) {
    deltaEl.textContent = '当前已是该配件，选择其他型号后可确认更换。';
    confirmBtn.disabled = true;
    return;
  }
  if (!item.compat.ok) {
    deltaEl.innerHTML = `<span class="down">不兼容：${esc(item.compat.errors[0]?.message || '与当前配置冲突')}</span>`;
    confirmBtn.disabled = true;
    return;
  }
  const newTotal = state.total + item.priceDelta;
  const diff = state.input.budget - newTotal;
  const priceClass = item.priceDelta > 0 ? 'down' : item.priceDelta < 0 ? 'up' : '';
  const priceText = item.priceDelta === 0 ? '价格不变' : item.priceDelta > 0 ? `多花 ${money(item.priceDelta)}` : `省下 ${money(-item.priceDelta)}`;
  const rigDelta = item.performance.rigDelta;
  const rigClass = rigDelta > 0 ? 'up' : rigDelta < 0 ? 'down' : '';
  const rigText = rigDelta === 0 ? 'RIG 跑分不变' : `RIG 跑分 ${rigDelta > 0 ? '+' : '-'}${formatNumber(Math.abs(rigDelta))}`;
  const fitDelta = item.performance.fitDelta;
  const fitText = Math.abs(fitDelta) < 0.05 ? '达成度不变' : `达成度 ${fitDelta > 0 ? '+' : '-'}${Math.abs(fitDelta).toFixed(1)}%`;
  const budgetText = diff >= 0 ? `预算结余 ${money(diff)}` : `超出预算 ${money(-diff)}`;
  const warnings = item.compat.warnings?.length
    ? ` · 提示：${esc(item.compat.warnings[0].message)}`
    : '';
  deltaEl.innerHTML = `更换后总价 <strong>${money(newTotal)}</strong>（<span class="${priceClass}">${priceText}</span>，${budgetText}）· <span class="${rigClass}">${rigText}</span> · ${fitText}${warnings}`;
  confirmBtn.disabled = false;
}

function openSwap(category) {
  if (!state.build) return;
  const categoryMeta = CATEGORIES.find((item) => item.key === category);
  if (!categoryMeta) return;
  state.swap = {
    open: true,
    category,
    selectedId: state.build[category].id,
    query: '',
    onlyCompatible: true,
    items: buildSwapItems(category),
  };
  $('#swap-title').textContent = `更换${categoryMeta.name}`;
  $('#swap-subtitle').textContent = `当前：${state.build[category].name}。仅兼容的配件可以更换，确认后立即重算预算、跑分与帧率。`;
  const search = $('#swap-search');
  const compatToggle = $('#swap-only-compat');
  search.value = '';
  compatToggle.checked = true;
  renderSwapList();
  openModal('swap-modal');
}

function pickSwap(partId) {
  const item = state.swap.items.find((entry) => entry.part.id === partId);
  if (!item || !item.compat.ok) return;
  state.swap.selectedId = partId;
  renderSwapList();
}

function confirmSwap() {
  const swap = state.swap;
  if (!swap.category) return;
  const item = swap.items.find((entry) => entry.part.id === swap.selectedId);
  if (!item || !item.compat.ok || !item.desc || item.isCurrent) return;
  const categoryMeta = CATEGORIES.find((entry) => entry.key === swap.category);
  state.build = item.desc.build;
  state.modified = true;
  const plan = state.plans[state.activePlanIndex];
  if (plan && buildIdString(state.build) === buildIdString(plan.build)) state.modified = false;
  state.expandedCategory = null;
  closeModal('swap-modal');
  renderResult();
  syncUrl();
  toast(`已更换${categoryMeta.name}为 ${item.part.name}，指标已重算。`);
}

/* -------------------------------------------------------------------------- */
/* 复制、分享与打印                                                            */
/* -------------------------------------------------------------------------- */

function buildShareUrl() {
  const query = encodeShareParams({
    budget: state.input.budget,
    profileId: state.input.profileId,
    resolution: state.input.resolution,
    preference: state.input.preference,
    build: state.build,
  });
  const base = location.href.split('#')[0].split('?')[0];
  return `${base}?${query}`;
}

function syncUrl() {
  if (!state.build) return;
  try {
    const query = encodeShareParams({
      budget: state.input.budget,
      profileId: state.input.profileId,
      resolution: state.input.resolution,
      preference: state.input.preference,
      build: state.build,
    });
    const newUrl = `${location.pathname}?${query}${location.hash || ''}`;
    history.replaceState(null, '', newUrl);
  } catch {
    // file:// 或受限环境下忽略 URL 同步
  }
  savePrefs();
}

function savePrefs() {
  try {
    localStorage.setItem('rigmind:prefs:v1', JSON.stringify({
      budget: state.input.budget,
      profileId: state.input.profileId,
      resolution: state.input.resolution,
      preference: state.input.preference,
    }));
  } catch {
    // 忽略隐私模式或存储禁用
  }
}

function loadPrefs() {
  try {
    const raw = localStorage.getItem('rigmind:prefs:v1');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const profileId = getProfile(parsed.profileId).id;
    return {
      budget: clamp(Math.round(Number(parsed.budget) || DEFAULT_INPUT.budget), BUDGET_MIN, BUDGET_MAX),
      profileId,
      resolution: normalizeResolution(parsed.resolution, profileId),
      preference: normalizePreference(parsed.preference),
    };
  } catch {
    return null;
  }
}

function buildPlainText() {
  if (!state.build || !state.desc) return '';
  const profile = getProfile(state.input.profileId);
  const res = resolutionMeta(state.input.resolution);
  const lines = [];
  lines.push('机算局 RIGMIND · 电脑配置单');
  lines.push(`目标：${profile.name} · ${res.label} · 预算 ${money(state.input.budget)}`);
  lines.push(`总价：${money(state.total)}（${state.desc.diff >= 0 ? `结余 ${money(state.desc.diff)}` : `超出 ${money(-state.desc.diff)}`}）`);
  lines.push(`模拟综合分：${formatNumber(state.desc.rigScore)} ｜ 目标达成度：${formatFit(state.desc.fitScore)} ｜ 兼容性：${state.compat?.ok ? '全部通过' : '存在冲突'}`);
  lines.push(`关键指标：${state.desc.keyMetric.label} ${keyMetricValue(state.desc.keyMetric)} ${state.desc.keyMetric.unit}`);
  lines.push('');
  lines.push('配置清单：');
  for (const key of CATEGORY_KEYS) {
    const cat = CATEGORIES.find((item) => item.key === key);
    const part = state.build[key];
    if (!(part.price > 0)) {
      lines.push(`- ${cat.name}：${part.name}（随 CPU 附带）`);
    } else {
      const entry = priceEntryFor(key, part);
      const best = entry.offers[0];
      const platform = best ? PLATFORM_MAP[best.platform]?.name : '';
      lines.push(`- ${cat.name}：${part.name} ｜ ${money(effectivePrice(key, part))}（${entry.mode === 'live' ? '实时' : '参考'}最低：${platform}）`);
    }
  }
  lines.push('');
  lines.push(state.price.mode === 'live' && state.price.providerConfigured
    ? `价格说明：实时价更新于 ${formatDateTime(state.price.updatedAt)}，以平台结算页为准。`
    : `价格说明：以上为 ${SNAPSHOT_DATE} 参考价快照，非实时行情；请以平台实时搜索与结算页为准。`);
  lines.push('跑分说明：所有分数、帧率与耗时为模拟估算，不代表官方成绩或实测表现。');
  return lines.join('\n');
}

async function copyText(text, successMessage) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    toast(successMessage);
  } catch {
    toast('复制失败，请手动选择内容复制。');
  }
}

/* -------------------------------------------------------------------------- */
/* Toast                                                                       */
/* -------------------------------------------------------------------------- */

function toast(message) {
  const region = $('#toast-region');
  if (!region) return;
  while (region.children.length >= 3) region.firstElementChild.remove();
  const node = document.createElement('div');
  node.className = 'toast';
  node.innerHTML = `${icon('check')}<span>${esc(message)}</span>`;
  region.appendChild(node);
  setTimeout(() => {
    node.classList.add('is-leaving');
    setTimeout(() => node.remove(), 280);
  }, 2800);
}

/* -------------------------------------------------------------------------- */
/* 数据口径弹窗 & 滚动高亮                                                     */
/* -------------------------------------------------------------------------- */

function openDataModal() {
  updateDataCallout();
  openModal('data-modal');
}

function updateNavActive() {
  const workspace = $('#workspace');
  if (!workspace) return;
  const inWorkspace = window.scrollY + 140 >= workspace.offsetTop;
  $$('.main-nav a').forEach((link) => {
    const target = link.getAttribute('href');
    link.classList.toggle('is-active', (target === '#workspace' && inWorkspace) || (target === '#builder' && !inWorkspace));
  });
}

function resetToDefaults() {
  const hadBuild = Boolean(state.build);
  state.input = {
    budget: DEFAULT_INPUT.budget,
    profileId: DEFAULT_INPUT.profileId,
    resolution: DEFAULT_INPUT.resolution,
    preference: DEFAULT_INPUT.preference,
  };
  syncInputUI();
  if (hadBuild) {
    generatePlansFlow({ scroll: false });
    toast('已恢复默认参数并重新生成方案。');
  }
}

/* -------------------------------------------------------------------------- */
/* 事件绑定                                                                    */
/* -------------------------------------------------------------------------- */

function bindEvents() {
  const budgetInput = $('#budget-input');
  const budgetRange = $('#budget-range');

  budgetInput.addEventListener('input', () => {
    if (budgetInput.value === '') return;
    const raw = Number(budgetInput.value);
    if (!Number.isFinite(raw)) return;
    state.input.budget = clamp(Math.round(raw), BUDGET_MIN, BUDGET_MAX);
    syncInputUI({ syncBudgetInput: false });
  });
  budgetInput.addEventListener('change', () => {
    const raw = Number(budgetInput.value);
    if (!Number.isFinite(raw) || budgetInput.value === '') {
      setBudget(state.input.budget || DEFAULT_INPUT.budget);
      return;
    }
    setBudget(raw);
  });
  budgetInput.addEventListener('blur', () => {
    budgetInput.value = clamp(Math.round(Number(state.input.budget) || DEFAULT_INPUT.budget), BUDGET_MIN, BUDGET_MAX);
  });
  budgetInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      budgetInput.blur();
      generatePlansFlow({ scroll: true });
    }
  });
  budgetRange.addEventListener('input', () => setBudget(Number(budgetRange.value)));

  $('#swap-search').addEventListener('input', (event) => {
    state.swap.query = event.target.value || '';
    renderSwapList();
  });
  $('#swap-only-compat').addEventListener('change', (event) => {
    state.swap.onlyCompatible = event.target.checked;
    renderSwapList();
  });

  window.addEventListener('scroll', updateNavActive, { passive: true });

  document.addEventListener('click', (event) => {
    const backdrop = event.target.closest('.modal-backdrop');
    if (backdrop && event.target === backdrop) {
      closeModal(backdrop.id);
      return;
    }

    const trigger = event.target.closest('[data-action]');
    if (!trigger) return;
    const action = trigger.dataset.action;

    switch (action) {
      case 'select-profile': {
        const profile = getProfile(trigger.dataset.id);
        state.input.profileId = profile.id;
        state.input.resolution = profile.defaultResolution;
        syncInputUI();
        break;
      }
      case 'select-res': {
        state.input.resolution = normalizeResolution(trigger.dataset.id, state.input.profileId);
        syncInputUI();
        break;
      }
      case 'select-pref': {
        state.input.preference = normalizePreference(trigger.dataset.id);
        syncInputUI();
        break;
      }
      case 'set-budget': {
        setBudget(Number(trigger.dataset.value));
        break;
      }
      case 'generate': {
        generatePlansFlow({ scroll: true });
        break;
      }
      case 'reset': {
        resetToDefaults();
        break;
      }
      case 'select-plan': {
        selectPlan(Number(trigger.dataset.index));
        break;
      }
      case 'toggle-offers': {
        const category = trigger.dataset.cat;
        state.expandedCategory = state.expandedCategory === category ? null : category;
        renderConfigCard();
        break;
      }
      case 'open-swap': {
        openSwap(trigger.dataset.cat);
        break;
      }
      case 'pick-swap': {
        pickSwap(trigger.dataset.id);
        break;
      }
      case 'confirm-swap': {
        confirmSwap();
        break;
      }
      case 'close-modal': {
        const modal = trigger.closest('.modal-backdrop');
        if (modal) closeModal(modal.id);
        break;
      }
      case 'refresh-prices': {
        refreshPrices({ silent: false });
        break;
      }
      case 'bench-res': {
        state.benchView.resolution = normalizeResolution(trigger.dataset.id, state.input.profileId);
        renderBenchCard();
        break;
      }
      case 'bench-mode': {
        if (trigger.disabled) break;
        state.benchView.mode = trigger.dataset.id;
        renderBenchCard();
        break;
      }
      case 'toggle-rt': {
        if (trigger.disabled) break;
        state.benchView.rt = !state.benchView.rt;
        renderBenchCard();
        break;
      }
      case 'open-data': {
        openDataModal();
        break;
      }
      case 'copy-build': {
        copyText(buildPlainText(), '配置单已复制，可直接粘贴分享。');
        break;
      }
      case 'copy-link': {
        copyText(buildShareUrl(), '分享链接已复制，打开即可还原当前配置。');
        break;
      }
      case 'print': {
        window.print();
        break;
      }
      default:
        break;
    }
  });

  document.addEventListener('keydown', (event) => {
    const openModalEl = $('.modal-backdrop:not([hidden])');
    if (!openModalEl) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeModal(openModalEl.id);
      return;
    }
    if (event.key === 'Tab') {
      const focusable = $$('button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])', openModalEl)
        .filter((el) => el.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
}

/* -------------------------------------------------------------------------- */
/* 初始化                                                                      */
/* -------------------------------------------------------------------------- */

async function loadHealth() {
  try {
    const data = await fetchJson('/api/health', { method: 'GET' }, 1800);
    if (data?.ok) {
      state.health = data;
      state.apiAvailable = true;
      state.price.providerConfigured = Boolean(data.pricing?.liveEnabled);
      state.price.mode = state.price.providerConfigured ? 'live' : 'reference';
      return;
    }
  } catch {
    // 忽略，回退本地引擎
  }
  state.apiAvailable = false;
  state.price.providerConfigured = false;
  state.price.mode = 'local';
}

function resolveInitialInput() {
  const prefs = loadPrefs() || { ...DEFAULT_INPUT };
  const input = { ...DEFAULT_INPUT, ...prefs };
  const urlState = decodeShareParams(location.search);
  const hasUrlProfile = Object.prototype.hasOwnProperty.call(urlState, 'profileId');
  if (Object.prototype.hasOwnProperty.call(urlState, 'budget')) input.budget = urlState.budget;
  if (hasUrlProfile) {
    input.profileId = urlState.profileId;
    if (!Object.prototype.hasOwnProperty.call(urlState, 'resolution')) {
      input.resolution = getProfile(input.profileId).defaultResolution;
    }
  }
  if (Object.prototype.hasOwnProperty.call(urlState, 'resolution')) input.resolution = urlState.resolution;
  if (Object.prototype.hasOwnProperty.call(urlState, 'preference')) input.preference = urlState.preference;
  input.resolution = normalizeResolution(input.resolution, input.profileId);
  input.preference = normalizePreference(input.preference);
  input.budget = clamp(Math.round(Number(input.budget) || DEFAULT_INPUT.budget), BUDGET_MIN, BUDGET_MAX);

  let sharedBuild = null;
  if (urlState.buildCsv) {
    const parsed = resolveBuildFromIds(urlState.buildCsv);
    if (parsed && checkBuildCompat(parsed).ok) sharedBuild = parsed;
  }
  return { input, sharedBuild };
}

async function init() {
  const counts = catalogCounts();
  const statCpu = $('#stat-cpu');
  const statGpu = $('#stat-gpu');
  if (statCpu) statCpu.textContent = String(counts.cpu);
  if (statGpu) statGpu.textContent = String(counts.gpuDiscrete);

  renderProfileGrid();
  renderSegments();

  const { input, sharedBuild } = resolveInitialInput();
  state.input = input;
  syncInputUI();
  bindEvents();
  updateNavActive();

  await loadHealth();
  updateModePill();
  await generatePlansFlow({ scroll: false, silent: true, presetBuild: sharedBuild });
}

init().catch(() => {
  const card = $('#config-card');
  if (card) card.innerHTML = '<div class="card-loading">初始化失败，请刷新页面重试。</div>';
});
