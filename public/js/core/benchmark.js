/**
 * 模拟跑分与游戏帧率推演
 * 说明：所有分数、帧率与耗时均为基于公开硬件规格与评测锚点校准的「模拟估算」，
 * 不是官方跑分，也不代表真实游戏实测。实际表现受驱动、散热、内存频率、游戏版本影响。
 */
import { getProfile, normalizeResolution, resolutionMeta } from './profiles.js';

export const GAMES = [
  { id: 'cs2', name: 'Counter-Strike 2', shortName: 'CS2', tag: '电竞', kind: 'esports', base: { '1080p': 320, '1440p': 248, '4k': 160 }, cpuSens: 0.55 },
  { id: 'naraka', name: '永劫无间', tag: '竞技', kind: 'esports', base: { '1080p': 165, '1440p': 122, '4k': 72 }, cpuSens: 0.36 },
  { id: 'delta', name: '三角洲行动', tag: '竞技', kind: 'esports', base: { '1080p': 172, '1440p': 125, '4k': 74 }, cpuSens: 0.30 },
  { id: 'wukong', name: '黑神话：悟空', tag: '3A', kind: 'aaa', base: { '1080p': 92, '1440p': 63, '4k': 35 }, cpuSens: 0.18 },
  { id: 'cp2077', name: '赛博朋克 2077', tag: '3A', kind: 'aaa', base: { '1080p': 105, '1440p': 69, '4k': 37 }, cpuSens: 0.16 },
];

const RES_INDEX = { '1080p': 0, '1440p': 1, '4k': 2 };
const RES_SHORT = { '1080p': '1080P', '1440p': '2K', '4k': '4K' };

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const round1 = (value) => Math.round(value * 10) / 10;

/** 内存综合指数：32GB DDR5-6000 CL36 ≈ 100 */
export function ramIndex(ram) {
  if (!ram) return 0;
  const capacityFactor = Math.pow(ram.capacity / 32, 0.7);
  const speedFactor = ram.speed / 6000;
  const latencyFactor = Math.pow(36 / ram.cl, 0.3);
  return round1(100 * capacityFactor * speedFactor * latencyFactor);
}

/** 超分 / 帧生成能力（按分辨率返回质量档提升系数） */
export function getUpscaleCapability(gpu) {
  const tier = gpu?.upscaleTier || 'fsr3';
  const table = {
    dlss: { label: gpu?.upscaler || 'DLSS 4', quality: [1.20, 1.32, 1.42], frameGen: true, fg: 1.65 },
    fsr4: { label: gpu?.upscaler || 'FSR 4', quality: [1.18, 1.30, 1.40], frameGen: true, fg: 1.60 },
    xess: { label: gpu?.upscaler || 'XeSS 2', quality: [1.15, 1.25, 1.35], frameGen: true, fg: 1.55 },
    fsr3: { label: gpu?.upscaler || 'FSR 3', quality: [1.12, 1.22, 1.30], frameGen: false, fg: 1.0 },
    igpu: { label: gpu?.upscaler || 'FSR 1', quality: [1.08, 1.12, 1.18], frameGen: false, fg: 1.0 },
  };
  return table[tier] || table.fsr3;
}

export function getCapabilities(build) {
  const { cpu, gpu, ram, ssd } = build;
  return {
    cpuSingle: cpu.cb1,
    cpuMulti: cpu.cbM,
    cpuGaming: cpu.game,
    gpuTs: gpu.ts,
    gpuRt: gpu.rt || 0,
    gpuIndex: round1((gpu.ts / 13800) * 100),
    vram: gpu.vram || 0,
    ramIndex: ramIndex(ram),
    ssdScore: ssd.score,
    ssdCapacity: ssd.capacity,
  };
}

/** 目标拟合分（0–125）：100 = 命中该性能目标的参考配置 */
export function computeFit(build, profileId) {
  const profile = typeof profileId === 'string' ? getProfile(profileId) : profileId;
  const caps = getCapabilities(build);
  let score = 0;
  for (const [key, weight] of Object.entries(profile.weights)) {
    const ref = profile.ref[key] || 1;
    const ratio = clamp((caps[key] || 0) / ref, 0, 1.25);
    score += weight * ratio;
  }
  return round1(score * 100);
}

export function fitVerdict(score) {
  if (score >= 100) return { label: '超越目标', key: 'exceed', tone: 'great' };
  if (score >= 88) return { label: '达成目标', key: 'met', tone: 'good' };
  if (score >= 75) return { label: '接近目标', key: 'near', tone: 'ok' };
  return { label: '未达目标', key: 'miss', tone: 'warn' };
}

export function fpsRating(fps) {
  if (fps >= 240) return { label: '电竞级', tone: 'great' };
  if (fps >= 144) return { label: '高刷畅玩', tone: 'good' };
  if (fps >= 90) return { label: '高帧流畅', tone: 'good' };
  if (fps >= 60) return { label: '流畅可玩', tone: 'ok' };
  if (fps >= 40) return { label: '勉强可玩', tone: 'warn' };
  return { label: '压力较大', tone: 'bad' };
}

/**
 * 单款游戏在指定分辨率 / 画质模式下的帧率推演
 * 基准锚点：RTX 5060 + R9 9800X3D（基准 100），其余硬件按公开相对性能缩放。
 */
export function simulateGameFps(build, gameId, options = {}) {
  const game = GAMES.find((item) => item.id === gameId);
  if (!game) throw new Error(`未知游戏: ${gameId}`);
  const { cpu, gpu } = build;
  const resolution = RES_INDEX[options.resolution] === undefined ? '1440p' : options.resolution;
  const resIdx = RES_INDEX[resolution];
  const cap = getUpscaleCapability(gpu);

  let requestedMode = options.mode || 'native';
  if (!['native', 'upscale', 'upscale_fg'].includes(requestedMode)) requestedMode = 'native';
  if (requestedMode === 'upscale_fg' && !cap.frameGen) requestedMode = 'upscale';
  const wantRt = Boolean(options.rt) && game.kind === 'aaa' && (gpu.rt || 0) > 0;

  const base = game.base[resolution];
  const gpuF = Math.max(0.04, gpu.ts / 13800);
  const cpuF = Math.max(0.5, cpu.game / 100);
  const resCpuScale = resolution === '4k' ? 0.7 : resolution === '1440p' ? 0.88 : 1;
  const sensitivity = game.cpuSens * resCpuScale;
  const cpuEff = 1 - sensitivity + sensitivity * Math.pow(cpuF, 1.15);

  let rendered = base * Math.pow(gpuF, 0.92) * cpuEff;
  let rtFactor = 1;
  if (wantRt) {
    const rtRelative = (gpu.rt / 100) / Math.max(0.5, gpuF);
    rtFactor = clamp(0.68 * rtRelative, 0.32, 0.86);
    rendered *= rtFactor;
  }

  let upscaleFactor = 1;
  let effectiveMode = 'native';
  if (requestedMode === 'upscale' || requestedMode === 'upscale_fg') {
    upscaleFactor = cap.quality[resIdx];
    rendered *= upscaleFactor;
    effectiveMode = 'upscale';
  }
  let fgFactor = 1;
  if (requestedMode === 'upscale_fg' && cap.frameGen) {
    fgFactor = cap.fg;
    effectiveMode = 'upscale_fg';
  }

  let fps = rendered * fgFactor;
  let capped = false;
  if (game.kind === 'esports') {
    const cpuCap = (150 + Math.max(0, cpu.game - 60) * 7.5) * (effectiveMode === 'upscale_fg' ? cap.fg : 1);
    if (fps > cpuCap) {
      fps = cpuCap;
      capped = true;
    }
  }

  const cpuTier = clamp((cpu.game - 70) / 44, 0, 1);
  // 1% Low：帧生成只提升平均帧，不按插帧倍率放大 1% Low
  let low1 = rendered * (0.64 + 0.08 * cpuTier);
  if (game.kind === 'esports') low1 = Math.min(low1, fps * 0.84);
  low1 = clamp(low1, 1, Math.max(1, fps));

  const finalFps = Math.max(1, Math.round(fps));
  return {
    id: game.id, name: game.name, shortName: game.shortName || game.name, tag: game.tag, kind: game.kind,
    fps: finalFps,
    low1: Math.round(low1),
    rating: fpsRating(finalFps),
    renderedFps: Math.round(rendered),
    rtApplied: wantRt,
    rtFactor: round1(rtFactor * 100) / 100,
    effectiveMode,
    upscaled: effectiveMode !== 'native',
    frameGen: effectiveMode === 'upscale_fg',
    capped,
    upscaleLabel: cap.label,
  };
}

function modeTag(mode, rt) {
  const parts = [];
  if (rt) parts.push('光追');
  if (mode === 'upscale') parts.push('超分');
  if (mode === 'upscale_fg') parts.push('超分+帧生成');
  if (!parts.length) parts.push('原生');
  return parts.join(' · ');
}

function buildKeyMetric(profile, games, productivity, resolution, mode, rt, cpu) {
  const resShort = RES_SHORT[resolution] || '2K';
  const tag = modeTag(mode, rt);
  if (profile.id === 'esports') {
    const cs2 = games.find((game) => game.id === 'cs2');
    return {
      key: 'cs2',
      label: `CS2 · ${resShort} ${tag}`,
      value: String(cs2.fps),
      unit: 'FPS',
      raw: cs2.fps,
      hint: 'CS2 在该分辨率与画质设置下的模拟平均帧率',
    };
  }
  if (profile.id === 'creator') {
    return {
      key: 'export',
      label: '4K 视频导出 · 10 分钟时间线',
      value: String(productivity.videoExportMin),
      unit: '分钟',
      raw: productivity.videoExportMin,
      hint: '10 分钟 4K 时间线导出耗时估算，越短越好',
    };
  }
  if (profile.id === 'office') {
    return {
      key: 'multi',
      label: 'CPU 多核跑分（估算）',
      value: String(cpu.cbM),
      unit: 'pts',
      raw: cpu.cbM,
      hint: '模拟 Cinebench R23 多核成绩锚点',
    };
  }
  const aaa = games.filter((game) => game.kind === 'aaa');
  const avg = Math.round(aaa.reduce((sum, game) => sum + game.fps, 0) / aaa.length);
  const rtPart = rt ? '光追 ' : '';
  const modePart = mode === 'upscale' ? '超分 ' : mode === 'upscale_fg' ? '超分+帧生成 ' : '原生 ';
  return {
    key: 'aaaAvg',
    label: `${resShort} ${rtPart}${modePart}3A 均帧`,
    value: String(avg),
    unit: 'FPS',
    raw: avg,
    hint: '《黑神话：悟空》与《赛博朋克 2077》模拟平均帧率的均值',
  };
}

function bottleneckAnalysis(build, profile, resolution) {
  const { cpu, gpu } = build;
  if (profile.id === 'office' || gpu.integrated) {
    return {
      key: 'integrated',
      score: 100,
      label: '核显方案',
      tone: 'good',
      advice: '核显足以覆盖办公、网课与轻娱乐；若想畅玩大型 3A 游戏，可加装独立显卡并确认电源余量。',
    };
  }
  const resShort = RES_SHORT[resolution] || '2K';
  const gpuRel = Math.max(0.5, gpu.ts / 13800);
  const idealMap = {
    '1080p': 70 + 12 * Math.pow(gpuRel, 0.7),
    '1440p': 64 + 10 * Math.pow(gpuRel, 0.7),
    '4k': 58 + 7 * Math.pow(gpuRel, 0.7),
  };
  const ideal = idealMap[resolution];
  const ratio = cpu.game / ideal;
  const score = clamp(Math.round(ratio * 100), 30, 100);
  const creatorNote = profile.id === 'creator'
    ? `创作场景更依赖多核与内存，当前多核 ${cpu.cbM.toLocaleString('en-US')} 分；游戏场景下，`
    : '';

  if (ratio < 0.80) {
    return {
      key: 'cpu',
      score,
      label: 'CPU 偏弱',
      tone: 'warn',
      advice: `${creatorNote}在 ${resShort} 分辨率下 CPU 可能拖累显卡发挥，建议提高分辨率/画质，或升级游戏性能更强的处理器。`,
    };
  }
  if (ratio < 0.92) {
    return {
      key: 'slight-cpu',
      score,
      label: '轻微 CPU 瓶颈',
      tone: 'ok',
      advice: `${creatorNote}在 ${resShort} 分辨率下 CPU 略偏弱，网游高帧或低画质场景可能受限；提高分辨率可减轻压力。`,
    };
  }
  if (ratio <= 1.12) {
    return {
      key: 'balanced',
      score,
      label: '匹配良好',
      tone: 'good',
      advice: `${creatorNote}在 ${resShort} 分辨率下 CPU 与显卡匹配良好，能够充分释放显卡性能。`,
    };
  }
  return {
    key: 'gpu',
    score: clamp(score, 92, 100),
    label: '显卡主导',
    tone: 'good',
    advice: `${creatorNote}处理器余量充足，游戏帧率主要由显卡决定；若追求更高帧率，优先升级显卡。`,
  };
}

/**
 * 完整跑分模拟
 * @param {object} build 已解析的 8 大件对象
 * @param {object} options { profileId, resolution, mode, rt }
 */
export function simulateBenchmark(build, options = {}) {
  const profile = getProfile(options.profileId);
  const resolution = normalizeResolution(options.resolution, profile.id);
  const gpuCapability = getUpscaleCapability(build.gpu);
  let mode = ['native', 'upscale', 'upscale_fg'].includes(options.mode) ? options.mode : 'native';
  if (mode === 'upscale_fg' && !gpuCapability.frameGen) mode = 'upscale';
  const rt = Boolean(options.rt) && (build.gpu.rt || 0) > 0;

  const caps = getCapabilities(build);
  const fitScore = computeFit(build, profile.id);
  const fit = fitVerdict(fitScore);
  const rigScore = Math.round(
    build.cpu.cbM * 0.35 + build.cpu.cb1 * 3 + build.gpu.ts * 0.9 + caps.ramIndex * 18 + build.ssd.score * 20,
  );

  const games = GAMES.map((game) => simulateGameFps(build, game.id, { resolution, mode, rt }));
  const aaaGames = games.filter((game) => game.kind === 'aaa');
  const esportsGames = games.filter((game) => game.kind === 'esports');
  const avgAaa = Math.round(aaaGames.reduce((sum, game) => sum + game.fps, 0) / aaaGames.length);
  const avgEsports = Math.round(esportsGames.reduce((sum, game) => sum + game.fps, 0) / esportsGames.length);

  const { cpu, gpu, ram, ssd } = build;
  const memIndex = caps.ramIndex;
  const productivity = {
    videoExportMin: round1(
      4.6
      * Math.pow(43000 / cpu.cbM, 0.85)
      * (memIndex >= 70 ? 1 : 1.15)
      * (ssd.score < 60 ? 1.06 : 1)
      * (gpu.integrated ? 1.25 : 0.9),
    ),
    blenderMin: round1(
      (420 * Math.pow(35000 / Math.max(1000, cpu.cbM * 0.55 + gpu.ts * 0.75), 0.9)) / 60,
    ),
    compileSec: Math.round(180 * Math.pow(24500 / Math.max(1000, cpu.cbM * 0.65 + cpu.cb1 * 3.5), 0.9)),
    aiImageSec: Math.round(16 * Math.pow(13800 / Math.max(700, gpu.ts), 0.85) * (gpu.vram >= 12 ? 0.9 : 1) * (gpu.integrated ? 2.2 : 1)),
    aiRecommended: false,
  };
  productivity.aiRecommended = productivity.aiImageSec < 120;

  const keyMetric = buildKeyMetric(profile, games, productivity, resolution, mode, rt, cpu);
  const bottleneck = bottleneckAnalysis(build, profile, resolution);

  const requiredPsu = Math.max(gpu.psuMin || 0, Math.ceil((cpu.peak + (gpu.tdp || 0) + 150) / 50) * 50);
  const corePeak = cpu.peak + (gpu.tdp || 0);

  return {
    profile: profile.id,
    profileName: profile.name,
    resolution,
    resolutionMeta: resolutionMeta(resolution),
    mode,
    modeLabel: modeTag(mode, rt),
    modeRequested: options.mode || 'native',
    frameGenFallback: options.mode === 'upscale_fg' && mode !== 'upscale_fg',
    rt,
    gpuCapability,
    supported: {
      upscale: true,
      frameGen: gpuCapability.frameGen,
      rt: (gpu.rt || 0) > 0,
    },
    fitScore,
    fit,
    targetMet: fitScore >= 88,
    rigScore,
    keyMetric,
    summary: {
      keyMetric,
      avgAaa,
      avgEsports,
      targetFps: keyMetric.raw,
      corePeak,
      requiredPsu,
      psuWattage: build.psu.wattage,
      psuHeadroom: build.psu.wattage - requiredPsu,
      powerDrawNote: '峰值按 CPU + GPU 官方功耗上限估算，不含主板、硬盘与风扇。',
    },
    subScores: [
      { key: 'cpuSingle', label: 'CPU 单线程', value: cpu.cb1, display: `${cpu.cb1.toLocaleString('en-US')} pts`, pct: clamp((cpu.cb1 / 2250) * 100, 0, 100), note: '模拟 Cinebench R23 单核锚点' },
      { key: 'cpuMulti', label: 'CPU 多线程', value: cpu.cbM, display: `${cpu.cbM.toLocaleString('en-US')} pts`, pct: clamp((cpu.cbM / 43000) * 100, 0, 100), note: '模拟 Cinebench R23 多核锚点' },
      { key: 'gpu', label: '显卡图形性能', value: gpu.ts, display: `${gpu.ts.toLocaleString('en-US')} pts`, pct: clamp((gpu.ts / 49500) * 100, 0, 100), note: '模拟 3DMark Time Spy Graphics 锚点' },
      { key: 'memory', label: '内存综合性能', value: memIndex, display: `${memIndex} 指数`, pct: clamp((memIndex / 171.6) * 100, 0, 100), note: `${ram.capacity}GB ${ram.type}-${ram.speed} CL${ram.cl}` },
      { key: 'storage', label: '固态硬盘性能', value: ssd.score, display: `${ssd.score} 指数`, pct: clamp(ssd.score, 0, 100), note: `${ssd.capacityLabel} · ${ssd.iface} · 读 ${ssd.read.toLocaleString('en-US')}MB/s` },
    ],
    games,
    productivity,
    bottleneck,
    capability: caps,
  };
}

/** 供列表/换件弹窗复用的紧凑摘要 */
export function summarizeBenchmark(build, options = {}) {
  const sim = simulateBenchmark(build, options);
  return {
    fitScore: sim.fitScore,
    fit: sim.fit,
    rigScore: sim.rigScore,
    keyMetric: sim.keyMetric,
    avgAaa: sim.summary.avgAaa,
    avgEsports: sim.summary.avgEsports,
    targetMet: sim.targetMet,
    bottleneck: sim.bottleneck,
    mode: sim.mode,
    rt: sim.rt,
  };
}
