/**
 * 性能目标、分辨率与装机偏好定义
 */

export const BUDGET_MIN = 2000;
export const BUDGET_MAX = 40000;
export const BUDGET_STEP = 500;
export const BUDGET_PRESETS = [4000, 6000, 8000, 12000, 20000];

export const DEFAULT_INPUT = Object.freeze({
  budget: 8000,
  profileId: 'aaa2k',
  resolution: '1440p',
  preference: 'balanced',
});

export const RESOLUTIONS = [
  { id: '1080p', label: '1080P', full: '1920 × 1080', short: '1080P' },
  { id: '1440p', label: '2K', full: '2560 × 1440', short: '2K' },
  { id: '4k', label: '4K', full: '3840 × 2160', short: '4K' },
];

export const PREFERENCES = [
  { id: 'value', label: '性价比优先', desc: '同性能下尽量省钱' },
  { id: 'balanced', label: '均衡体验', desc: '性能、用料、噪音平衡' },
  { id: 'upgrade', label: '未来升级', desc: '偏向新平台与扩展余量' },
];

/**
 * 目标的拟合分 = Σ(权重 × 实际能力 / 参考能力)，单项上限 1.25。
 * 参考能力大致对应「恰好完成该目标」的硬件档位，100 分即命中参考线。
 */
export const PROFILES = {
  esports: {
    id: 'esports',
    name: '电竞高帧',
    icon: 'target',
    desc: 'CS2 / 永劫无间 · 1080P 240Hz 高帧',
    targetHint: '目标：CS2 1080P 240 FPS+',
    defaultResolution: '1080p',
    integratedOnly: false,
    weights: { cpuGaming: 0.28, cpuSingle: 0.12, gpuTs: 0.42, ramIndex: 0.06, ssdScore: 0.06, vram: 0.06 },
    ref: { cpuGaming: 92, cpuSingle: 1850, gpuTs: 16000, ramIndex: 100, ssdScore: 75, vram: 12 },
  },
  aaa2k: {
    id: 'aaa2k',
    name: '2K 3A 高画质',
    icon: 'monitor',
    desc: '黑神话 / 2077 · 2K 高画质 60FPS+',
    targetHint: '目标：2K 高画质 60 FPS+',
    defaultResolution: '1440p',
    integratedOnly: false,
    weights: { gpuTs: 0.48, gpuRt: 0.10, cpuGaming: 0.12, cpuSingle: 0.06, vram: 0.08, ramIndex: 0.08, ssdScore: 0.08 },
    ref: { gpuTs: 26800, gpuRt: 180, cpuGaming: 100, cpuSingle: 2100, vram: 16, ramIndex: 100, ssdScore: 82 },
  },
  aaa4k: {
    id: 'aaa4k',
    name: '4K 光追旗舰',
    icon: 'spark',
    desc: '4K 光追 + 超分 · 旗舰级画面',
    targetHint: '目标：4K 光追超分 3A 流畅',
    defaultResolution: '4k',
    integratedOnly: false,
    weights: { gpuTs: 0.48, gpuRt: 0.16, vram: 0.09, cpuGaming: 0.08, cpuSingle: 0.05, ramIndex: 0.07, ssdScore: 0.07 },
    ref: { gpuTs: 33800, gpuRt: 270, vram: 16, cpuGaming: 100, cpuSingle: 2150, ramIndex: 110, ssdScore: 90 },
  },
  creator: {
    id: 'creator',
    name: '视频创作',
    icon: 'video',
    desc: '4K 剪辑 / 3D 渲染 / 多任务',
    targetHint: '目标：4K 剪辑与 3D 渲染',
    defaultResolution: '1440p',
    integratedOnly: false,
    weights: { cpuMulti: 0.28, cpuSingle: 0.10, gpuTs: 0.22, vram: 0.08, ramIndex: 0.15, ssdScore: 0.09, ssdCapacity: 0.08 },
    ref: { cpuMulti: 35000, cpuSingle: 2150, gpuTs: 22800, vram: 16, ramIndex: 150, ssdScore: 92, ssdCapacity: 2000 },
  },
  balanced: {
    id: 'balanced',
    name: '全能均衡',
    icon: 'layers',
    desc: '游戏、办公、轻创作一机搞定',
    targetHint: '目标：2K 游戏与日常全能',
    defaultResolution: '1440p',
    integratedOnly: false,
    weights: { cpuMulti: 0.12, cpuSingle: 0.06, cpuGaming: 0.12, gpuTs: 0.38, vram: 0.09, ramIndex: 0.11, ssdScore: 0.12 },
    ref: { cpuMulti: 24500, cpuSingle: 2100, cpuGaming: 100, gpuTs: 21500, vram: 12, ramIndex: 100, ssdScore: 85 },
  },
  office: {
    id: 'office',
    name: '学习办公',
    icon: 'book',
    desc: '核显静音 · 网课 / 文档 / 轻娱乐',
    targetHint: '目标：流畅办公与轻娱乐',
    defaultResolution: '1080p',
    integratedOnly: true,
    weights: { cpuMulti: 0.24, cpuSingle: 0.18, gpuTs: 0.16, ramIndex: 0.16, ssdScore: 0.14, ssdCapacity: 0.12 },
    ref: { cpuMulti: 18500, cpuSingle: 1750, gpuTs: 2500, ramIndex: 100, ssdScore: 82, ssdCapacity: 1000 },
  },
};

export const PROFILE_LIST = [
  PROFILES.esports,
  PROFILES.aaa2k,
  PROFILES.aaa4k,
  PROFILES.creator,
  PROFILES.balanced,
  PROFILES.office,
];

export function getProfile(profileId) {
  return PROFILES[profileId] || PROFILES[DEFAULT_INPUT.profileId];
}

export function normalizeResolution(resolution, profileId) {
  return RESOLUTIONS.some((item) => item.id === resolution)
    ? resolution
    : getProfile(profileId).defaultResolution;
}

export function normalizePreference(preference) {
  return PREFERENCES.some((item) => item.id === preference) ? preference : DEFAULT_INPUT.preference;
}

export function resolutionMeta(resolution) {
  return RESOLUTIONS.find((item) => item.id === resolution) || RESOLUTIONS[1];
}

/**
 * 该性能目标 + 分辨率下，成绩单默认使用的模拟视图：
 * 4K 3A 默认开启质量超分；「4K 光追旗舰」默认开启光追 + 超分。
 */
export function getDefaultView(profileId, resolution) {
  const profile = getProfile(profileId);
  const res = normalizeResolution(resolution, profileId);
  const mode = profileId === 'aaa4k' || ((profileId === 'aaa2k' || profileId === 'balanced') && res === '4k')
    ? 'upscale'
    : 'native';
  const rt = profileId === 'aaa4k' && profileId !== 'office';
  return { resolution: res, mode, rt };
}
