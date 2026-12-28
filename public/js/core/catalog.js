/**
 * 机算局 RIGMIND · 硬件目录与规格数据
 * 价格为 2026-12-28 的公开市场参考快照（非实时行情），性能锚点用于模拟推演。
 * 该模块同时被浏览器与 ESA 边缘函数复用，不依赖任何运行时 API。
 */

export const SNAPSHOT_DATE = '2026-12-28';
export const CATALOG_VERSION = '1.0.0';

export const CATEGORIES = [
  { key: 'cpu', name: '处理器', en: 'CPU', icon: 'cpu' },
  { key: 'mobo', name: '主板', en: 'MOTHERBOARD', icon: 'board' },
  { key: 'gpu', name: '显卡', en: 'GRAPHICS', icon: 'gpu' },
  { key: 'ram', name: '内存', en: 'MEMORY', icon: 'ram' },
  { key: 'ssd', name: '固态硬盘', en: 'STORAGE', icon: 'ssd' },
  { key: 'psu', name: '电源', en: 'POWER', icon: 'psu' },
  { key: 'cooler', name: '散热器', en: 'COOLING', icon: 'cooler' },
  { key: 'case', name: '机箱', en: 'CASE', icon: 'case' },
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((item) => [item.key, item]));
export const CATEGORY_KEYS = CATEGORIES.map((item) => item.key);

const ALL_SOCKETS = ['AM4', 'AM5', 'LGA1700', 'LGA1851'];

/* ------------------------------------------------------------------ */
/* CPU                                                                 */
/* ------------------------------------------------------------------ */

const cpus = [
  {
    id: 'cpu-r5-5600', name: 'AMD 锐龙 R5 5600', brand: 'AMD', price: 629,
    socket: 'AM4', cores: 6, threads: 12, boost: 4.4, l3: 32, tdp: 65, peak: 88,
    cb1: 1480, cbM: 11000, game: 78, ramTypes: ['DDR4'], coolerIncluded: true,
    igpuLabel: null, displayOnlyIgpu: false, tags: ['高性价比', 'AM4'],
  },
  {
    id: 'cpu-r5-5600g', name: 'AMD 锐龙 R5 5600G', brand: 'AMD', price: 729,
    socket: 'AM4', cores: 6, threads: 12, boost: 4.4, l3: 16, tdp: 65, peak: 88,
    cb1: 1450, cbM: 10500, game: 68, ramTypes: ['DDR4'], coolerIncluded: true,
    igpuLabel: 'Radeon Vega 7', displayOnlyIgpu: false, tags: ['核显', '办公'],
  },
  {
    id: 'cpu-r5-5700x', name: 'AMD 锐龙 R5 5700X', brand: 'AMD', price: 799,
    socket: 'AM4', cores: 8, threads: 16, boost: 4.6, l3: 32, tdp: 105, peak: 142,
    cb1: 1520, cbM: 14800, game: 84, ramTypes: ['DDR4'], coolerIncluded: false,
    igpuLabel: null, displayOnlyIgpu: false, tags: ['多核', 'AM4'],
  },
  {
    id: 'cpu-i3-12100f', name: 'Intel 酷睿 i3-12100F', brand: 'Intel', price: 549,
    socket: 'LGA1700', cores: 4, threads: 8, boost: 4.3, l3: 12, tdp: 58, peak: 89,
    cb1: 1610, cbM: 8600, game: 72, ramTypes: ['DDR4', 'DDR5'], coolerIncluded: true,
    igpuLabel: null, displayOnlyIgpu: false, tags: ['入门', '高性价比'],
  },
  {
    id: 'cpu-i5-12400f', name: 'Intel 酷睿 i5-12400F', brand: 'Intel', price: 699,
    socket: 'LGA1700', cores: 6, threads: 12, boost: 4.4, l3: 18, tdp: 65, peak: 117,
    cb1: 1680, cbM: 12100, game: 82, ramTypes: ['DDR4', 'DDR5'], coolerIncluded: true,
    igpuLabel: null, displayOnlyIgpu: false, tags: ['甜点', '高性价比'],
  },
  {
    id: 'cpu-i5-13400f', name: 'Intel 酷睿 i5-13400F', brand: 'Intel', price: 949,
    socket: 'LGA1700', cores: 10, threads: 16, boost: 4.6, l3: 20, tdp: 65, peak: 148,
    cb1: 1780, cbM: 16300, game: 85, ramTypes: ['DDR4', 'DDR5'], coolerIncluded: true,
    igpuLabel: null, displayOnlyIgpu: false, tags: ['多核', '甜点'],
  },
  {
    id: 'cpu-r5-7500f', name: 'AMD 锐龙 R5 7500F', brand: 'AMD', price: 999,
    socket: 'AM5', cores: 6, threads: 12, boost: 5.0, l3: 32, tdp: 65, peak: 88,
    cb1: 1850, cbM: 15600, game: 90, ramTypes: ['DDR5'], coolerIncluded: false,
    igpuLabel: null, displayOnlyIgpu: false, tags: ['AM5', '游戏甜点'],
  },
  {
    id: 'cpu-r5-9600x', name: 'AMD 锐龙 R5 9600X', brand: 'AMD', price: 1399,
    socket: 'AM5', cores: 6, threads: 12, boost: 5.4, l3: 32, tdp: 65, peak: 110,
    cb1: 2090, cbM: 16800, game: 96, ramTypes: ['DDR5'], coolerIncluded: false,
    igpuLabel: '基础亮机核显', displayOnlyIgpu: true, tags: ['AM5', '高单核'],
  },
  {
    id: 'cpu-i5-14600kf', name: 'Intel 酷睿 i5-14600KF', brand: 'Intel', price: 1399,
    socket: 'LGA1700', cores: 14, threads: 20, boost: 5.3, l3: 24, tdp: 125, peak: 181,
    cb1: 2050, cbM: 24300, game: 94, ramTypes: ['DDR4', 'DDR5'], coolerIncluded: false,
    igpuLabel: null, displayOnlyIgpu: false, tags: ['高帧', '多核'],
  },
  {
    id: 'cpu-ultra5-245k', name: 'Intel 酷睿 Ultra 5 245K', brand: 'Intel', price: 1549,
    socket: 'LGA1851', cores: 14, threads: 14, boost: 5.2, l3: 24, tdp: 125, peak: 199,
    cb1: 2000, cbM: 24500, game: 91, ramTypes: ['DDR5'], coolerIncluded: false,
    igpuLabel: '基础核显', displayOnlyIgpu: true, tags: ['新平台', 'LGA1851'],
  },
  {
    id: 'cpu-r7-7800x3d', name: 'AMD 锐龙 R7 7800X3D', brand: 'AMD', price: 2299,
    socket: 'AM5', cores: 8, threads: 16, boost: 5.0, l3: 96, tdp: 120, peak: 162,
    cb1: 1850, cbM: 18200, game: 100, ramTypes: ['DDR5'], coolerIncluded: false,
    igpuLabel: '基础亮机核显', displayOnlyIgpu: true, tags: ['3D V-Cache', '电竞'],
  },
  {
    id: 'cpu-r7-9700x', name: 'AMD 锐龙 R7 9700X', brand: 'AMD', price: 1849,
    socket: 'AM5', cores: 8, threads: 16, boost: 5.5, l3: 32, tdp: 65, peak: 110,
    cb1: 2170, cbM: 20300, game: 96, ramTypes: ['DDR5'], coolerIncluded: false,
    igpuLabel: '基础亮机核显', displayOnlyIgpu: true, tags: ['AM5', '全能'],
  },
  {
    id: 'cpu-ultra7-265k', name: 'Intel 酷睿 Ultra 7 265K', brand: 'Intel', price: 2099,
    socket: 'LGA1851', cores: 20, threads: 20, boost: 5.5, l3: 30, tdp: 125, peak: 250,
    cb1: 2080, cbM: 33000, game: 92, ramTypes: ['DDR5'], coolerIncluded: false,
    igpuLabel: '基础核显', displayOnlyIgpu: true, tags: ['新平台', '生产力'],
  },
  {
    id: 'cpu-r7-9800x3d', name: 'AMD 锐龙 R7 9800X3D', brand: 'AMD', price: 3199,
    socket: 'AM5', cores: 8, threads: 16, boost: 5.2, l3: 96, tdp: 120, peak: 162,
    cb1: 2150, cbM: 24000, game: 112, ramTypes: ['DDR5'], coolerIncluded: false,
    igpuLabel: '基础亮机核显', displayOnlyIgpu: true, tags: ['游戏旗舰', '3D V-Cache'],
  },
  {
    id: 'cpu-i7-14700kf', name: 'Intel 酷睿 i7-14700KF', brand: 'Intel', price: 2299,
    socket: 'LGA1700', cores: 20, threads: 28, boost: 5.6, l3: 33, tdp: 125, peak: 253,
    cb1: 2110, cbM: 35000, game: 96, ramTypes: ['DDR4', 'DDR5'], coolerIncluded: false,
    igpuLabel: null, displayOnlyIgpu: false, tags: ['多核', '生产力'],
  },
  {
    id: 'cpu-r9-9900x', name: 'AMD 锐龙 R9 9900X', brand: 'AMD', price: 2899,
    socket: 'AM5', cores: 12, threads: 24, boost: 5.6, l3: 64, tdp: 120, peak: 162,
    cb1: 2200, cbM: 31500, game: 98, ramTypes: ['DDR5'], coolerIncluded: false,
    igpuLabel: '基础亮机核显', displayOnlyIgpu: true, tags: ['生产力', 'AM5'],
  },
  {
    id: 'cpu-r9-9950x', name: 'AMD 锐龙 R9 9950X', brand: 'AMD', price: 4199,
    socket: 'AM5', cores: 16, threads: 32, boost: 5.7, l3: 64, tdp: 170, peak: 230,
    cb1: 2250, cbM: 42000, game: 99, ramTypes: ['DDR5'], coolerIncluded: false,
    igpuLabel: '基础亮机核显', displayOnlyIgpu: true, tags: ['旗舰', '生产力'],
  },
  {
    id: 'cpu-r9-9950x3d', name: 'AMD 锐龙 R9 9950X3D', brand: 'AMD', price: 5299,
    socket: 'AM5', cores: 16, threads: 32, boost: 5.7, l3: 128, tdp: 170, peak: 230,
    cb1: 2250, cbM: 43000, game: 114, ramTypes: ['DDR5'], coolerIncluded: false,
    igpuLabel: '基础亮机核显', displayOnlyIgpu: true, tags: ['旗舰', '游戏+生产力'],
  },
  {
    id: 'cpu-ultra9-285k', name: 'Intel 酷睿 Ultra 9 285K', brand: 'Intel', price: 3999,
    socket: 'LGA1851', cores: 24, threads: 24, boost: 5.7, l3: 36, tdp: 125, peak: 250,
    cb1: 2150, cbM: 42500, game: 95, ramTypes: ['DDR5'], coolerIncluded: false,
    igpuLabel: '基础核显', displayOnlyIgpu: true, tags: ['旗舰', 'LGA1851'],
  },
  {
    id: 'cpu-r7-8700g', name: 'AMD 锐龙 R7 8700G', brand: 'AMD', price: 1699,
    socket: 'AM5', cores: 8, threads: 16, boost: 5.1, l3: 16, tdp: 65, peak: 88,
    cb1: 1750, cbM: 18500, game: 86, ramTypes: ['DDR5'], coolerIncluded: true,
    igpuLabel: 'Radeon 780M', displayOnlyIgpu: false, tags: ['核显旗舰', '办公'],
  },
  {
    id: 'cpu-r5-8600g', name: 'AMD 锐龙 R5 8600G', brand: 'AMD', price: 1149,
    socket: 'AM5', cores: 6, threads: 12, boost: 5.0, l3: 16, tdp: 65, peak: 88,
    cb1: 1750, cbM: 14800, game: 78, ramTypes: ['DDR5'], coolerIncluded: true,
    igpuLabel: 'Radeon 760M', displayOnlyIgpu: false, tags: ['核显', '办公'],
  },
];

/* ------------------------------------------------------------------ */
/* 主板                                                                */
/* ------------------------------------------------------------------ */

const mobos = [
  {
    id: 'mobo-msi-a520m-a-pro-ii', name: '微星 A520M-A PRO II', brand: '微星', price: 369,
    socket: 'AM4', chipset: 'A520', formFactor: 'M-ATX', ramType: 'DDR4', ramSlots: 2,
    maxMemory: 64, maxRamSpeed: 3200, m2Slots: 1, wifi: false, vrmTier: 1, tags: ['入门', 'AM4'],
  },
  {
    id: 'mobo-asus-tuf-b550m-plus-wifi-ii', name: '华硕 TUF GAMING B550M-PLUS WIFI II', brand: '华硕', price: 729,
    socket: 'AM4', chipset: 'B550', formFactor: 'M-ATX', ramType: 'DDR4', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 3600, m2Slots: 2, wifi: true, vrmTier: 3, tags: ['AM4', 'WiFi'],
  },
  {
    id: 'mobo-maxsun-b650m-terminator', name: '铭瑄 终结者 B650M', brand: '铭瑄', price: 649,
    socket: 'AM5', chipset: 'B650', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 6800, m2Slots: 2, wifi: false, vrmTier: 2, tags: ['高性价比', 'AM5'],
  },
  {
    id: 'mobo-asus-tuf-b650m-plus-wifi', name: '华硕 TUF GAMING B650M-PLUS WIFI', brand: '华硕', price: 1029,
    socket: 'AM5', chipset: 'B650', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 7200, m2Slots: 2, wifi: true, vrmTier: 3, tags: ['AM5', 'WiFi'],
  },
  {
    id: 'mobo-msi-b850m-mortar-wifi', name: '微星 MAG B850M MORTAR WIFI', brand: '微星', price: 1249,
    socket: 'AM5', chipset: 'B850', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 256, maxRamSpeed: 8000, m2Slots: 3, wifi: true, vrmTier: 4, tags: ['迫击炮', '升级友好'],
  },
  {
    id: 'mobo-asus-rog-strix-b850-a-gaming-wifi', name: '华硕 ROG STRIX B850-A GAMING WIFI', brand: '华硕', price: 1899,
    socket: 'AM5', chipset: 'B850', formFactor: 'ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 256, maxRamSpeed: 8000, m2Slots: 4, wifi: true, vrmTier: 4, tags: ['ATX', '旗舰'],
  },
  {
    id: 'mobo-asus-prime-h610m-k-d4', name: '华硕 PRIME H610M-K D4', brand: '华硕', price: 479,
    socket: 'LGA1700', chipset: 'H610', formFactor: 'M-ATX', ramType: 'DDR4', ramSlots: 2,
    maxMemory: 64, maxRamSpeed: 3200, m2Slots: 1, wifi: false, vrmTier: 1, tags: ['入门', 'DDR4'],
  },
  {
    id: 'mobo-msi-pro-b760m-a-wifi-d4', name: '微星 PRO B760M-A WIFI D4', brand: '微星', price: 799,
    socket: 'LGA1700', chipset: 'B760', formFactor: 'M-ATX', ramType: 'DDR4', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 4000, m2Slots: 2, wifi: true, vrmTier: 2, tags: ['DDR4', 'WiFi'],
  },
  {
    id: 'mobo-msi-mag-b760m-mortar-wifi-d5', name: '微星 MAG B760M MORTAR WIFI D5', brand: '微星', price: 1099,
    socket: 'LGA1700', chipset: 'B760', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 192, maxRamSpeed: 7200, m2Slots: 3, wifi: true, vrmTier: 3, tags: ['DDR5', '迫击炮'],
  },
  {
    id: 'mobo-asus-tuf-z790-plus-wifi-d5', name: '华硕 TUF GAMING Z790-PLUS WIFI D5', brand: '华硕', price: 1899,
    socket: 'LGA1700', chipset: 'Z790', formFactor: 'ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 192, maxRamSpeed: 7800, m2Slots: 4, wifi: true, vrmTier: 4, tags: ['ATX', '旗舰'],
  },
  {
    id: 'mobo-msi-pro-b860m-a-wifi', name: '微星 PRO B860M-A WIFI', brand: '微星', price: 899,
    socket: 'LGA1851', chipset: 'B860', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 256, maxRamSpeed: 8000, m2Slots: 2, wifi: true, vrmTier: 2, tags: ['新平台', 'LGA1851'],
  },
  {
    id: 'mobo-asus-tuf-b860m-plus-wifi', name: '华硕 TUF GAMING B860M-PLUS WIFI', brand: '华硕', price: 1149,
    socket: 'LGA1851', chipset: 'B860', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 256, maxRamSpeed: 8000, m2Slots: 3, wifi: true, vrmTier: 3, tags: ['新平台', 'WiFi'],
  },
  {
    id: 'mobo-asus-rog-strix-z890-a-gaming-wifi', name: '华硕 ROG STRIX Z890-A GAMING WIFI', brand: '华硕', price: 2399,
    socket: 'LGA1851', chipset: 'Z890', formFactor: 'ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 192, maxRamSpeed: 8400, m2Slots: 4, wifi: true, vrmTier: 4, tags: ['ATX', '旗舰'],
  },
];

/* ------------------------------------------------------------------ */
/* 显卡（含核显虚拟型号，价格 0）                                        */
/* ------------------------------------------------------------------ */

const gpus = [
  {
    id: 'gpu-rx-7600-8g', name: 'AMD Radeon RX 7600 8G', brand: 'AMD', vendor: 'AMD', price: 1649,
    ts: 10800, rt: 58, tdp: 165, psuMin: 500, length: 240, vram: 8, memType: 'GDDR6',
    upscaler: 'FSR 3', upscaleTier: 'fsr3', frameGen: false, integrated: false,
    tags: ['1080P', '入门'],
  },
  {
    id: 'gpu-arc-b580-12g', name: 'Intel Arc B580 12G', brand: 'Intel', vendor: 'Intel', price: 1799,
    ts: 13200, rt: 78, tdp: 190, psuMin: 550, length: 272, vram: 12, memType: 'GDDR6',
    upscaler: 'XeSS 2', upscaleTier: 'xess', frameGen: true, integrated: false,
    tags: ['12GB', '生产力'],
  },
  {
    id: 'gpu-rtx-5060-8g', name: 'NVIDIA GeForce RTX 5060 8G', brand: 'NVIDIA', vendor: 'NVIDIA', price: 2299,
    ts: 13800, rt: 100, tdp: 145, psuMin: 500, length: 245, vram: 8, memType: 'GDDR7',
    upscaler: 'DLSS 4', upscaleTier: 'dlss', frameGen: true, integrated: false,
    tags: ['1080P', '甜点'],
  },
  {
    id: 'gpu-rx-9060-xt-16g', name: 'AMD Radeon RX 9060 XT 16G', brand: 'AMD', vendor: 'AMD', price: 2599,
    ts: 16000, rt: 100, tdp: 160, psuMin: 550, length: 280, vram: 16, memType: 'GDDR6',
    upscaler: 'FSR 4', upscaleTier: 'fsr4', frameGen: true, integrated: false,
    tags: ['16GB', '2K'],
  },
  {
    id: 'gpu-rtx-5060-ti-8g', name: 'NVIDIA GeForce RTX 5060 Ti 8G', brand: 'NVIDIA', vendor: 'NVIDIA', price: 2799,
    ts: 15200, rt: 112, tdp: 180, psuMin: 550, length: 245, vram: 8, memType: 'GDDR7',
    upscaler: 'DLSS 4', upscaleTier: 'dlss', frameGen: true, integrated: false,
    tags: ['1080P', 'NVIDIA'],
  },
  {
    id: 'gpu-rx-7800-xt-16g', name: 'AMD Radeon RX 7800 XT 16G', brand: 'AMD', vendor: 'AMD', price: 2999,
    ts: 17300, rt: 76, tdp: 263, psuMin: 700, length: 267, vram: 16, memType: 'GDDR6',
    upscaler: 'FSR 3', upscaleTier: 'fsr3', frameGen: false, integrated: false,
    tags: ['2K', '大显存'],
  },
  {
    id: 'gpu-rtx-5060-ti-16g', name: 'NVIDIA GeForce RTX 5060 Ti 16G', brand: 'NVIDIA', vendor: 'NVIDIA', price: 3199,
    ts: 16500, rt: 120, tdp: 180, psuMin: 550, length: 280, vram: 16, memType: 'GDDR7',
    upscaler: 'DLSS 4', upscaleTier: 'dlss', frameGen: true, integrated: false,
    tags: ['16GB', '2K'],
  },
  {
    id: 'gpu-rx-9070-16g', name: 'AMD Radeon RX 9070 16G', brand: 'AMD', vendor: 'AMD', price: 3999,
    ts: 22800, rt: 162, tdp: 220, psuMin: 700, length: 300, vram: 16, memType: 'GDDR6',
    upscaler: 'FSR 4', upscaleTier: 'fsr4', frameGen: true, integrated: false,
    tags: ['2K', '4K'],
  },
  {
    id: 'gpu-rtx-5070-12g', name: 'NVIDIA GeForce RTX 5070 12G', brand: 'NVIDIA', vendor: 'NVIDIA', price: 4299,
    ts: 21500, rt: 165, tdp: 250, psuMin: 650, length: 300, vram: 12, memType: 'GDDR7',
    upscaler: 'DLSS 4', upscaleTier: 'dlss', frameGen: true, integrated: false,
    tags: ['2K', '光追'],
  },
  {
    id: 'gpu-rx-9070-xt-16g', name: 'AMD Radeon RX 9070 XT 16G', brand: 'AMD', vendor: 'AMD', price: 4799,
    ts: 26800, rt: 178, tdp: 304, psuMin: 750, length: 325, vram: 16, memType: 'GDDR6',
    upscaler: 'FSR 4', upscaleTier: 'fsr4', frameGen: true, integrated: false,
    tags: ['2K', '4K'],
  },
  {
    id: 'gpu-rtx-5070-ti-16g', name: 'NVIDIA GeForce RTX 5070 Ti 16G', brand: 'NVIDIA', vendor: 'NVIDIA', price: 6299,
    ts: 27500, rt: 220, tdp: 300, psuMin: 750, length: 310, vram: 16, memType: 'GDDR7',
    upscaler: 'DLSS 4', upscaleTier: 'dlss', frameGen: true, integrated: false,
    tags: ['4K', '光追'],
  },
  {
    id: 'gpu-rtx-5080-16g', name: 'NVIDIA GeForce RTX 5080 16G', brand: 'NVIDIA', vendor: 'NVIDIA', price: 8799,
    ts: 33800, rt: 270, tdp: 360, psuMin: 850, length: 330, vram: 16, memType: 'GDDR7',
    upscaler: 'DLSS 4', upscaleTier: 'dlss', frameGen: true, integrated: false,
    tags: ['4K', '旗舰'],
  },
  {
    id: 'gpu-rtx-5090-32g', name: 'NVIDIA GeForce RTX 5090 32G', brand: 'NVIDIA', vendor: 'NVIDIA', price: 17999,
    ts: 49500, rt: 390, tdp: 575, psuMin: 1000, length: 340, vram: 32, memType: 'GDDR7',
    upscaler: 'DLSS 4', upscaleTier: 'dlss', frameGen: true, integrated: false,
    tags: ['4K', '旗舰'],
  },
  {
    id: 'gpu-igpu-vega7', name: 'Radeon Vega 7 核显', brand: 'AMD', vendor: 'AMD', price: 0,
    ts: 1200, rt: 0, tdp: 0, psuMin: 0, length: 0, vram: 4, memType: '共享内存',
    upscaler: 'FSR 1', upscaleTier: 'igpu', frameGen: false, integrated: true,
    igpuFor: ['cpu-r5-5600g'], tags: ['核显', '办公'],
  },
  {
    id: 'gpu-igpu-760m', name: 'Radeon 760M 核显', brand: 'AMD', vendor: 'AMD', price: 0,
    ts: 2300, rt: 0, tdp: 0, psuMin: 0, length: 0, vram: 4, memType: '共享内存',
    upscaler: 'FSR 1', upscaleTier: 'igpu', frameGen: false, integrated: true,
    igpuFor: ['cpu-r5-8600g'], tags: ['核显', '办公'],
  },
  {
    id: 'gpu-igpu-780m', name: 'Radeon 780M 核显', brand: 'AMD', vendor: 'AMD', price: 0,
    ts: 2600, rt: 0, tdp: 0, psuMin: 0, length: 0, vram: 4, memType: '共享内存',
    upscaler: 'FSR 1', upscaleTier: 'igpu', frameGen: false, integrated: true,
    igpuFor: ['cpu-r7-8700g'], tags: ['核显', '办公'],
  },
];

/* ------------------------------------------------------------------ */
/* 内存                                                                */
/* ------------------------------------------------------------------ */

const rams = [
  {
    id: 'ram-kingston-16g-ddr4-3200', name: '金士顿 骇客神条 16GB (8G×2) DDR4 3200', brand: '金士顿', price: 259,
    type: 'DDR4', capacity: 16, sticks: 2, speed: 3200, cl: 16, tags: ['DDR4', '16GB'],
  },
  {
    id: 'ram-kingston-32g-ddr4-3600', name: '金士顿 骇客神条 32GB (16G×2) DDR4 3600', brand: '金士顿', price: 429,
    type: 'DDR4', capacity: 32, sticks: 2, speed: 3600, cl: 18, tags: ['DDR4', '32GB'],
  },
  {
    id: 'ram-crucial-16g-ddr5-5600', name: '英睿达 Pro 16GB (16G×1) DDR5 5600', brand: '英睿达', price: 329,
    type: 'DDR5', capacity: 16, sticks: 1, speed: 5600, cl: 46, tags: ['DDR5', '16GB'],
  },
  {
    id: 'ram-kingston-32g-ddr5-6000-c36', name: '金士顿 骇客神条 32GB (16G×2) DDR5 6000 CL36', brand: '金士顿', price: 699,
    type: 'DDR5', capacity: 32, sticks: 2, speed: 6000, cl: 36, tags: ['DDR5', '32GB'],
  },
  {
    id: 'ram-gskill-32g-ddr5-6000-c30', name: '芝奇 焰锋戟 32GB (16G×2) DDR5 6000 CL30', brand: '芝奇', price: 849,
    type: 'DDR5', capacity: 32, sticks: 2, speed: 6000, cl: 30, tags: ['DDR5', '32GB', '低时序'],
  },
  {
    id: 'ram-team-32g-ddr5-6400-c32', name: '十铨 T-CREATE 32GB (16G×2) DDR5 6400 CL32', brand: '十铨', price: 929,
    type: 'DDR5', capacity: 32, sticks: 2, speed: 6400, cl: 32, tags: ['DDR5', '32GB', '高频'],
  },
  {
    id: 'ram-gskill-64g-ddr5-6000-c30', name: '芝奇 焰锋戟 64GB (32G×2) DDR5 6000 CL30', brand: '芝奇', price: 1599,
    type: 'DDR5', capacity: 64, sticks: 2, speed: 6000, cl: 30, tags: ['DDR5', '64GB'],
  },
];

/* ------------------------------------------------------------------ */
/* 固态硬盘                                                            */
/* ------------------------------------------------------------------ */

const ssds = [
  {
    id: 'ssd-zhitai-tiplus5000-512g', name: '致态 TiPlus5000 512GB', brand: '致态', price: 259,
    capacity: 512, capacityLabel: '512GB', iface: 'PCIe 3.0', read: 3500, write: 2700,
    tbw: 300, nand: 'TLC', score: 38, tags: ['入门', '512GB'],
  },
  {
    id: 'ssd-zhitai-ti600-1tb', name: '致态 Ti600 1TB', brand: '致态', price: 429,
    capacity: 1000, capacityLabel: '1TB', iface: 'PCIe 4.0', read: 7000, write: 6000,
    tbw: 400, nand: 'QLC', score: 68, tags: ['1TB', '高性价比'],
  },
  {
    id: 'ssd-zhitai-tiplus7100-1tb', name: '致态 TiPlus7100 1TB', brand: '致态', price: 529,
    capacity: 1000, capacityLabel: '1TB', iface: 'PCIe 4.0', read: 7000, write: 6000,
    tbw: 600, nand: 'TLC', score: 82, tags: ['1TB', '甜点'],
  },
  {
    id: 'ssd-wd-sn850x-1tb', name: '西部数据 WD_BLACK SN850X 1TB', brand: '西部数据', price: 599,
    capacity: 1000, capacityLabel: '1TB', iface: 'PCIe 4.0', read: 7300, write: 6300,
    tbw: 600, nand: 'TLC', score: 84, tags: ['1TB', '游戏'],
  },
  {
    id: 'ssd-zhitai-tiplus7100-2tb', name: '致态 TiPlus7100 2TB', brand: '致态', price: 899,
    capacity: 2000, capacityLabel: '2TB', iface: 'PCIe 4.0', read: 7000, write: 6000,
    tbw: 1200, nand: 'TLC', score: 92, tags: ['2TB', '甜点'],
  },
  {
    id: 'ssd-samsung-990-pro-2tb', name: '三星 990 PRO 2TB', brand: '三星', price: 1099,
    capacity: 2000, capacityLabel: '2TB', iface: 'PCIe 4.0', read: 7450, write: 6900,
    tbw: 1200, nand: 'TLC', score: 95, tags: ['2TB', '旗舰'],
  },
  {
    id: 'ssd-zhitai-tipro9000-2tb', name: '致态 TiPro9000 2TB', brand: '致态', price: 1399,
    capacity: 2000, capacityLabel: '2TB', iface: 'PCIe 5.0', read: 14000, write: 13000,
    tbw: 1200, nand: 'TLC', score: 100, tags: ['2TB', 'PCIe 5.0'],
  },
];

/* ------------------------------------------------------------------ */
/* 电源                                                                */
/* ------------------------------------------------------------------ */

const psus = [
  {
    id: 'psu-greatwall-500w', name: '长城 额定500W 铜牌直出', brand: '长城', price: 239,
    wattage: 500, efficiency: '80PLUS 铜牌', atx3: false, modular: '直出', warranty: '3年',
    tags: ['入门', '500W'],
  },
  {
    id: 'psu-sama-650w', name: '先马 黑钻 650W 金牌全模组', brand: '先马', price: 399,
    wattage: 650, efficiency: '80PLUS 金牌', atx3: false, modular: '全模组', warranty: '5年',
    tags: ['650W', '金牌'],
  },
  {
    id: 'psu-msi-a750gl', name: '微星 MAG A750GL PCIE5', brand: '微星', price: 569,
    wattage: 750, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '10年',
    tags: ['750W', 'ATX 3.1'],
  },
  {
    id: 'psu-superflower-850w', name: '振华 LEADEX VII 850W', brand: '振华', price: 799,
    wattage: 850, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '10年',
    tags: ['850W', 'ATX 3.1'],
  },
  {
    id: 'psu-corsair-rm1000e', name: '海盗船 RM1000e 1000W', brand: '海盗船', price: 1099,
    wattage: 1000, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '7年',
    tags: ['1000W', 'ATX 3.1'],
  },
  {
    id: 'psu-seasonic-1200w', name: '海韵 FOCUS GX-1200 1200W', brand: '海韵', price: 1499,
    wattage: 1200, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '10年',
    tags: ['1200W', 'ATX 3.1'],
  },
];

/* ------------------------------------------------------------------ */
/* 散热器                                                              */
/* ------------------------------------------------------------------ */

const coolers = [
  {
    id: 'cooler-stock', name: '原装散热器（CPU 盒装附带）', brand: '原装', price: 0,
    type: '原装风冷', height: 54, radiator: 0, tdp: 120, noise: 38, sockets: ['AM4', 'AM5', 'LGA1700'],
    stockOnly: true, tags: ['盒装附带'],
  },
  {
    id: 'cooler-thermalright-ax120-r-se', name: '利民 AX120 R SE', brand: '利民', price: 69,
    type: '单塔风冷', height: 148, radiator: 0, tdp: 150, noise: 31, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['4热管', '高性价比'],
  },
  {
    id: 'cooler-thermalright-pa120-se', name: '利民 PA120 SE', brand: '利民', price: 139,
    type: '双塔风冷', height: 155, radiator: 0, tdp: 245, noise: 33, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['6热管', '甜点'],
  },
  {
    id: 'cooler-thermalright-fc140', name: '利民 FC140', brand: '利民', price: 259,
    type: '双塔风冷', height: 158, radiator: 0, tdp: 275, noise: 34, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['旗舰风冷'],
  },
  {
    id: 'cooler-deepcool-ak620-digital', name: '九州风神 AK620 数显', brand: '九州风神', price: 299,
    type: '双塔风冷', height: 162, radiator: 0, tdp: 260, noise: 32, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['数显', '静音'],
  },
  {
    id: 'cooler-thermalright-frozen-magic-360', name: '利民 冰封棱镜 360 ARGB', brand: '利民', price: 429,
    type: '360 水冷', height: 0, radiator: 360, tdp: 300, noise: 34.5, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['360水冷', 'ARGB'],
  },
  {
    id: 'cooler-valkyrie-gl360', name: '瓦尔基里 GL360', brand: '瓦尔基里', price: 549,
    type: '360 水冷', height: 0, radiator: 360, tdp: 340, noise: 36, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['360水冷', '性能'],
  },
];

/* ------------------------------------------------------------------ */
/* 机箱                                                                */
/* ------------------------------------------------------------------ */

const cases = [
  {
    id: 'case-sama-m2', name: '先马 平头哥 M2', brand: '先马', price: 139,
    formFactors: ['M-ATX'], maxGpuLen: 330, maxCoolerHeight: 160, maxRad: 240,
    includedFans: 1, airflow: 3, tags: ['入门', 'M-ATX'],
  },
  {
    id: 'case-huntkey-gx580h', name: '航嘉 GX580H', brand: '航嘉', price: 199,
    formFactors: ['ATX', 'M-ATX'], maxGpuLen: 330, maxCoolerHeight: 160, maxRad: 240,
    includedFans: 2, airflow: 4, tags: ['高性价比', 'ATX'],
  },
  {
    id: 'case-jonsbo-d300', name: '乔思伯 D300', brand: '乔思伯', price: 399,
    formFactors: ['M-ATX'], maxGpuLen: 400, maxCoolerHeight: 170, maxRad: 360,
    includedFans: 0, airflow: 4, tags: ['海景房', '360冷排'],
  },
  {
    id: 'case-phanteks-xt523', name: '追风者 XT523 Ultra', brand: '追风者', price: 399,
    formFactors: ['ATX', 'M-ATX'], maxGpuLen: 400, maxCoolerHeight: 175, maxRad: 360,
    includedFans: 4, airflow: 5, tags: ['风道优秀', 'ATX'],
  },
  {
    id: 'case-lianli-o11d-evo', name: '联力 包豪斯 O11D EVO', brand: '联力', price: 899,
    formFactors: ['ATX', 'M-ATX'], maxGpuLen: 420, maxCoolerHeight: 167, maxRad: 360,
    includedFans: 0, airflow: 5, tags: ['海景房', '高端'],
  },
];

export const PARTS = {
  cpu: cpus,
  mobo: mobos,
  gpu: gpus,
  ram: rams,
  ssd: ssds,
  psu: psus,
  cooler: coolers,
  case: cases,
};

/** 扁平索引：id -> { category, part } */
export const PART_INDEX = (() => {
  const index = new Map();
  for (const category of CATEGORY_KEYS) {
    for (const part of PARTS[category]) {
      index.set(part.id, { category, part });
    }
  }
  return index;
})();

export function getPart(category, id) {
  return PARTS[category]?.find((part) => part.id === id) || null;
}

export function findPart(id) {
  return PART_INDEX.get(id) || null;
}

export function catalogCounts() {
  return {
    cpu: cpus.length,
    mobo: mobos.length,
    gpu: gpus.length,
    gpuDiscrete: gpus.filter((part) => !part.integrated).length,
    ram: rams.length,
    ssd: ssds.length,
    psu: psus.length,
    cooler: coolers.length,
    case: cases.length,
    total: CATEGORY_KEYS.reduce((sum, key) => sum + PARTS[key].length, 0),
  };
}

/** 返回用于配置单/换件弹窗的简短规格标签（最多 4 个） */
export function specChips(category, part) {
  if (!part) return [];
  switch (category) {
    case 'cpu':
      return [`${part.cores}核${part.threads}线程`, `${part.boost}GHz`, `${part.l3}MB L3`, `${part.tdp}W`];
    case 'mobo':
      return [part.chipset, part.formFactor, `${part.ramType} · ${part.ramSlots}槽`, part.wifi ? 'WiFi' : '无无线'];
    case 'gpu':
      if (part.integrated) return ['集成于处理器', '共享系统内存', part.upscaler];
      return [`${part.vram}GB ${part.memType}`, `${part.tdp}W`, `${part.length}mm`, part.upscaler];
    case 'ram':
      return [`${part.type} ${part.speed}`, `CL${part.cl}`, `${part.capacity}GB (${part.sticks}×${part.capacity / part.sticks}G)`];
    case 'ssd':
      return [part.capacityLabel, part.iface, `读 ${part.read} MB/s`, part.nand];
    case 'psu':
      return [`${part.wattage}W`, part.efficiency.replace('80PLUS ', ''), part.atx3 ? 'ATX 3.x' : '标准供电', part.modular];
    case 'cooler':
      return [part.type, part.radiator > 0 ? `${part.radiator}mm 冷排` : `高 ${part.height}mm`, `解热 ${part.tdp}W`, `约 ${part.noise}dB`];
    case 'case':
      return [part.formFactors.join(' / '), `显卡≤${part.maxGpuLen}mm`, `风冷≤${part.maxCoolerHeight}mm`, `冷排≤${part.maxRad}mm`];
    default:
      return [];
  }
}
