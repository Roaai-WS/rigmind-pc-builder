/**
 * 机算局 RIGMIND · 硬件目录与规格数据
 * 价格为 2026-12-28 的公开市场参考快照（非实时行情），性能锚点用于模拟推演。
 * 该模块同时被浏览器与 ESA 边缘函数复用，不依赖任何运行时 API。
 */

export const SNAPSHOT_DATE = '2026-12-28';
export const CATALOG_VERSION = '1.1.0';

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
  /* ---- AMD AM4 ---- */
  {
    id: 'cpu-r5-5500gt', name: 'AMD 锐龙 R5 5500GT', brand: 'AMD', price: 599,
    socket: 'AM4', cores: 6, threads: 12, boost: 4.4, l3: 16, tdp: 65, peak: 88,
    cb1: 1430, cbM: 10200, game: 66, ramTypes: ['DDR4'], coolerIncluded: true,
    igpuLabel: 'Radeon Vega 6', displayOnlyIgpu: false, tags: ['核显', '办公'],
  },
  {
    id: 'cpu-r5-5600', name: 'AMD 锐龙 R5 5600', brand: 'AMD', price: 629,
    socket: 'AM4', cores: 6, threads: 12, boost: 4.4, l3: 32, tdp: 65, peak: 88,
    cb1: 1480, cbM: 11000, game: 78, ramTypes: ['DDR4'], coolerIncluded: true,
    igpuLabel: null, displayOnlyIgpu: false, tags: ['高性价比', 'AM4'],
  },
  {
    id: 'cpu-r5-5600x', name: 'AMD 锐龙 R5 5600X', brand: 'AMD', price: 699,
    socket: 'AM4', cores: 6, threads: 12, boost: 4.6, l3: 32, tdp: 65, peak: 88,
    cb1: 1510, cbM: 11200, game: 80, ramTypes: ['DDR4'], coolerIncluded: true,
    igpuLabel: null, displayOnlyIgpu: false, tags: ['AM4', '游戏'],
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
    id: 'cpu-r7-5700g', name: 'AMD 锐龙 R7 5700G', brand: 'AMD', price: 949,
    socket: 'AM4', cores: 8, threads: 16, boost: 4.6, l3: 16, tdp: 65, peak: 88,
    cb1: 1500, cbM: 13000, game: 74, ramTypes: ['DDR4'], coolerIncluded: true,
    igpuLabel: 'Radeon Vega 8', displayOnlyIgpu: false, tags: ['核显', '多核'],
  },
  {
    id: 'cpu-r7-5800x', name: 'AMD 锐龙 R7 5800X', brand: 'AMD', price: 899,
    socket: 'AM4', cores: 8, threads: 16, boost: 4.7, l3: 32, tdp: 105, peak: 142,
    cb1: 1560, cbM: 15300, game: 85, ramTypes: ['DDR4'], coolerIncluded: false,
    igpuLabel: null, displayOnlyIgpu: false, tags: ['AM4', '多核'],
  },
  {
    id: 'cpu-r7-5700x3d', name: 'AMD 锐龙 R7 5700X3D', brand: 'AMD', price: 1099,
    socket: 'AM4', cores: 8, threads: 16, boost: 4.1, l3: 96, tdp: 105, peak: 142,
    cb1: 1400, cbM: 14200, game: 92, ramTypes: ['DDR4'], coolerIncluded: false,
    igpuLabel: null, displayOnlyIgpu: false, tags: ['3D V-Cache', 'AM4'],
  },
  {
    id: 'cpu-r7-5800x3d', name: 'AMD 锐龙 R7 5800X3D', brand: 'AMD', price: 1399,
    socket: 'AM4', cores: 8, threads: 16, boost: 4.5, l3: 96, tdp: 105, peak: 142,
    cb1: 1500, cbM: 15000, game: 96, ramTypes: ['DDR4'], coolerIncluded: false,
    igpuLabel: null, displayOnlyIgpu: false, tags: ['3D V-Cache', '游戏旗舰'],
  },
  {
    id: 'cpu-r9-5950x', name: 'AMD 锐龙 R9 5950X', brand: 'AMD', price: 1999,
    socket: 'AM4', cores: 16, threads: 32, boost: 4.9, l3: 64, tdp: 105, peak: 142,
    cb1: 1600, cbM: 28500, game: 86, ramTypes: ['DDR4'], coolerIncluded: false,
    igpuLabel: null, displayOnlyIgpu: false, tags: ['16核', '生产力'],
  },

  /* ---- AMD AM5 ---- */
  {
    id: 'cpu-r5-7500f', name: 'AMD 锐龙 R5 7500F', brand: 'AMD', price: 999,
    socket: 'AM5', cores: 6, threads: 12, boost: 5.0, l3: 32, tdp: 65, peak: 88,
    cb1: 1850, cbM: 15600, game: 90, ramTypes: ['DDR5'], coolerIncluded: false,
    igpuLabel: null, displayOnlyIgpu: false, tags: ['AM5', '游戏甜点'],
  },
  {
    id: 'cpu-r5-8400f', name: 'AMD 锐龙 R5 8400F', brand: 'AMD', price: 799,
    socket: 'AM5', cores: 6, threads: 12, boost: 4.7, l3: 16, tdp: 65, peak: 88,
    cb1: 1750, cbM: 13500, game: 86, ramTypes: ['DDR5'], coolerIncluded: false,
    igpuLabel: null, displayOnlyIgpu: false, tags: ['入门', 'AM5'],
  },
  {
    id: 'cpu-r5-8500g', name: 'AMD 锐龙 R5 8500G', brand: 'AMD', price: 799,
    socket: 'AM5', cores: 6, threads: 12, boost: 5.0, l3: 16, tdp: 65, peak: 88,
    cb1: 1650, cbM: 12500, game: 72, ramTypes: ['DDR5'], coolerIncluded: true,
    igpuLabel: 'Radeon 740M', displayOnlyIgpu: false, tags: ['核显', '办公'],
  },
  {
    id: 'cpu-r5-8600g', name: 'AMD 锐龙 R5 8600G', brand: 'AMD', price: 1149,
    socket: 'AM5', cores: 6, threads: 12, boost: 5.0, l3: 16, tdp: 65, peak: 88,
    cb1: 1750, cbM: 14800, game: 78, ramTypes: ['DDR5'], coolerIncluded: true,
    igpuLabel: 'Radeon 760M', displayOnlyIgpu: false, tags: ['核显', '办公'],
  },
  {
    id: 'cpu-r5-7600', name: 'AMD 锐龙 R5 7600', brand: 'AMD', price: 1199,
    socket: 'AM5', cores: 6, threads: 12, boost: 5.1, l3: 32, tdp: 65, peak: 88,
    cb1: 1900, cbM: 16000, game: 92, ramTypes: ['DDR5'], coolerIncluded: true,
    igpuLabel: '基础亮机核显', displayOnlyIgpu: true, tags: ['AM5', '甜点'],
  },
  {
    id: 'cpu-r5-7600x', name: 'AMD 锐龙 R5 7600X', brand: 'AMD', price: 1299,
    socket: 'AM5', cores: 6, threads: 12, boost: 5.3, l3: 32, tdp: 105, peak: 142,
    cb1: 1950, cbM: 16500, game: 93, ramTypes: ['DDR5'], coolerIncluded: false,
    igpuLabel: '基础亮机核显', displayOnlyIgpu: true, tags: ['AM5', '高单核'],
  },
  {
    id: 'cpu-r5-9600x', name: 'AMD 锐龙 R5 9600X', brand: 'AMD', price: 1399,
    socket: 'AM5', cores: 6, threads: 12, boost: 5.4, l3: 32, tdp: 65, peak: 110,
    cb1: 2090, cbM: 16800, game: 96, ramTypes: ['DDR5'], coolerIncluded: false,
    igpuLabel: '基础亮机核显', displayOnlyIgpu: true, tags: ['AM5', '高单核'],
  },
  {
    id: 'cpu-r7-8700g', name: 'AMD 锐龙 R7 8700G', brand: 'AMD', price: 1699,
    socket: 'AM5', cores: 8, threads: 16, boost: 5.1, l3: 16, tdp: 65, peak: 88,
    cb1: 1750, cbM: 18500, game: 86, ramTypes: ['DDR5'], coolerIncluded: true,
    igpuLabel: 'Radeon 780M', displayOnlyIgpu: false, tags: ['核显旗舰', '办公'],
  },
  {
    id: 'cpu-r7-7700', name: 'AMD 锐龙 R7 7700', brand: 'AMD', price: 1599,
    socket: 'AM5', cores: 8, threads: 16, boost: 5.3, l3: 32, tdp: 65, peak: 88,
    cb1: 2000, cbM: 19500, game: 94, ramTypes: ['DDR5'], coolerIncluded: true,
    igpuLabel: '基础亮机核显', displayOnlyIgpu: true, tags: ['AM5', '全能'],
  },
  {
    id: 'cpu-r7-9700x', name: 'AMD 锐龙 R7 9700X', brand: 'AMD', price: 1849,
    socket: 'AM5', cores: 8, threads: 16, boost: 5.5, l3: 32, tdp: 65, peak: 110,
    cb1: 2170, cbM: 20300, game: 96, ramTypes: ['DDR5'], coolerIncluded: false,
    igpuLabel: '基础亮机核显', displayOnlyIgpu: true, tags: ['AM5', '全能'],
  },
  {
    id: 'cpu-r7-7800x3d', name: 'AMD 锐龙 R7 7800X3D', brand: 'AMD', price: 2299,
    socket: 'AM5', cores: 8, threads: 16, boost: 5.0, l3: 96, tdp: 120, peak: 162,
    cb1: 1850, cbM: 18200, game: 100, ramTypes: ['DDR5'], coolerIncluded: false,
    igpuLabel: '基础亮机核显', displayOnlyIgpu: true, tags: ['3D V-Cache', '电竞'],
  },
  {
    id: 'cpu-r9-7900x', name: 'AMD 锐龙 R9 7900X', brand: 'AMD', price: 2399,
    socket: 'AM5', cores: 12, threads: 24, boost: 5.6, l3: 64, tdp: 170, peak: 230,
    cb1: 2100, cbM: 29500, game: 96, ramTypes: ['DDR5'], coolerIncluded: false,
    igpuLabel: '基础亮机核显', displayOnlyIgpu: true, tags: ['12核', '生产力'],
  },
  {
    id: 'cpu-r9-9900x', name: 'AMD 锐龙 R9 9900X', brand: 'AMD', price: 2899,
    socket: 'AM5', cores: 12, threads: 24, boost: 5.6, l3: 64, tdp: 120, peak: 162,
    cb1: 2200, cbM: 31500, game: 98, ramTypes: ['DDR5'], coolerIncluded: false,
    igpuLabel: '基础亮机核显', displayOnlyIgpu: true, tags: ['生产力', 'AM5'],
  },
  {
    id: 'cpu-r7-9800x3d', name: 'AMD 锐龙 R7 9800X3D', brand: 'AMD', price: 3199,
    socket: 'AM5', cores: 8, threads: 16, boost: 5.2, l3: 96, tdp: 120, peak: 162,
    cb1: 2150, cbM: 24000, game: 112, ramTypes: ['DDR5'], coolerIncluded: false,
    igpuLabel: '基础亮机核显', displayOnlyIgpu: true, tags: ['游戏旗舰', '3D V-Cache'],
  },
  {
    id: 'cpu-r9-7950x', name: 'AMD 锐龙 R9 7950X', brand: 'AMD', price: 3599,
    socket: 'AM5', cores: 16, threads: 32, boost: 5.7, l3: 64, tdp: 170, peak: 230,
    cb1: 2150, cbM: 38500, game: 97, ramTypes: ['DDR5'], coolerIncluded: false,
    igpuLabel: '基础亮机核显', displayOnlyIgpu: true, tags: ['16核', '旗舰'],
  },
  {
    id: 'cpu-r9-9900x3d', name: 'AMD 锐龙 R9 9900X3D', brand: 'AMD', price: 3899,
    socket: 'AM5', cores: 12, threads: 24, boost: 5.5, l3: 128, tdp: 120, peak: 162,
    cb1: 2200, cbM: 32500, game: 112, ramTypes: ['DDR5'], coolerIncluded: false,
    igpuLabel: '基础亮机核显', displayOnlyIgpu: true, tags: ['3D V-Cache', '生产力'],
  },
  {
    id: 'cpu-r9-9950x', name: 'AMD 锐龙 R9 9950X', brand: 'AMD', price: 4199,
    socket: 'AM5', cores: 16, threads: 32, boost: 5.7, l3: 64, tdp: 170, peak: 230,
    cb1: 2250, cbM: 42000, game: 99, ramTypes: ['DDR5'], coolerIncluded: false,
    igpuLabel: '基础亮机核显', displayOnlyIgpu: true, tags: ['旗舰', '生产力'],
  },
  {
    id: 'cpu-r9-7950x3d', name: 'AMD 锐龙 R9 7950X3D', brand: 'AMD', price: 4599,
    socket: 'AM5', cores: 16, threads: 32, boost: 5.7, l3: 128, tdp: 120, peak: 162,
    cb1: 2120, cbM: 37500, game: 110, ramTypes: ['DDR5'], coolerIncluded: false,
    igpuLabel: '基础亮机核显', displayOnlyIgpu: true, tags: ['3D V-Cache', '旗舰'],
  },
  {
    id: 'cpu-r9-9950x3d', name: 'AMD 锐龙 R9 9950X3D', brand: 'AMD', price: 5299,
    socket: 'AM5', cores: 16, threads: 32, boost: 5.7, l3: 128, tdp: 170, peak: 230,
    cb1: 2250, cbM: 43000, game: 114, ramTypes: ['DDR5'], coolerIncluded: false,
    igpuLabel: '基础亮机核显', displayOnlyIgpu: true, tags: ['旗舰', '游戏+生产力'],
  },

  /* ---- Intel LGA1700 ---- */
  {
    id: 'cpu-i3-12100f', name: 'Intel 酷睿 i3-12100F', brand: 'Intel', price: 549,
    socket: 'LGA1700', cores: 4, threads: 8, boost: 4.3, l3: 12, tdp: 58, peak: 89,
    cb1: 1610, cbM: 8600, game: 72, ramTypes: ['DDR4', 'DDR5'], coolerIncluded: true,
    igpuLabel: null, displayOnlyIgpu: false, tags: ['入门', '高性价比'],
  },
  {
    id: 'cpu-i3-12100', name: 'Intel 酷睿 i3-12100', brand: 'Intel', price: 699,
    socket: 'LGA1700', cores: 4, threads: 8, boost: 4.3, l3: 12, tdp: 60, peak: 89,
    cb1: 1610, cbM: 8600, game: 72, ramTypes: ['DDR4', 'DDR5'], coolerIncluded: true,
    igpuLabel: 'UHD 730', displayOnlyIgpu: false, tags: ['入门', '核显'],
  },
  {
    id: 'cpu-i5-12400f', name: 'Intel 酷睿 i5-12400F', brand: 'Intel', price: 699,
    socket: 'LGA1700', cores: 6, threads: 12, boost: 4.4, l3: 18, tdp: 65, peak: 117,
    cb1: 1680, cbM: 12100, game: 82, ramTypes: ['DDR4', 'DDR5'], coolerIncluded: true,
    igpuLabel: null, displayOnlyIgpu: false, tags: ['甜点', '高性价比'],
  },
  {
    id: 'cpu-i5-12400', name: 'Intel 酷睿 i5-12400', brand: 'Intel', price: 799,
    socket: 'LGA1700', cores: 6, threads: 12, boost: 4.4, l3: 18, tdp: 65, peak: 117,
    cb1: 1680, cbM: 12100, game: 82, ramTypes: ['DDR4', 'DDR5'], coolerIncluded: true,
    igpuLabel: 'UHD 730', displayOnlyIgpu: false, tags: ['甜点', '核显'],
  },
  {
    id: 'cpu-i5-12490f', name: 'Intel 酷睿 i5-12490F', brand: 'Intel', price: 799,
    socket: 'LGA1700', cores: 6, threads: 12, boost: 4.6, l3: 20, tdp: 65, peak: 117,
    cb1: 1740, cbM: 12500, game: 84, ramTypes: ['DDR4', 'DDR5'], coolerIncluded: true,
    igpuLabel: null, displayOnlyIgpu: false, tags: ['中国特供', '高性价比'],
  },
  {
    id: 'cpu-i5-13400f', name: 'Intel 酷睿 i5-13400F', brand: 'Intel', price: 949,
    socket: 'LGA1700', cores: 10, threads: 16, boost: 4.6, l3: 20, tdp: 65, peak: 148,
    cb1: 1780, cbM: 16300, game: 85, ramTypes: ['DDR4', 'DDR5'], coolerIncluded: true,
    igpuLabel: null, displayOnlyIgpu: false, tags: ['多核', '甜点'],
  },
  {
    id: 'cpu-i5-12600kf', name: 'Intel 酷睿 i5-12600KF', brand: 'Intel', price: 999,
    socket: 'LGA1700', cores: 10, threads: 16, boost: 4.9, l3: 20, tdp: 125, peak: 150,
    cb1: 1880, cbM: 17400, game: 88, ramTypes: ['DDR4', 'DDR5'], coolerIncluded: false,
    igpuLabel: null, displayOnlyIgpu: false, tags: ['高性价比', '多核'],
  },
  {
    id: 'cpu-i5-13490f', name: 'Intel 酷睿 i5-13490F', brand: 'Intel', price: 1049,
    socket: 'LGA1700', cores: 10, threads: 16, boost: 4.8, l3: 24, tdp: 65, peak: 148,
    cb1: 1830, cbM: 16800, game: 87, ramTypes: ['DDR4', 'DDR5'], coolerIncluded: true,
    igpuLabel: null, displayOnlyIgpu: false, tags: ['中国特供', '甜点'],
  },
  {
    id: 'cpu-i5-14400f', name: 'Intel 酷睿 i5-14400F', brand: 'Intel', price: 1049,
    socket: 'LGA1700', cores: 10, threads: 16, boost: 4.7, l3: 20, tdp: 65, peak: 148,
    cb1: 1810, cbM: 16500, game: 86, ramTypes: ['DDR4', 'DDR5'], coolerIncluded: true,
    igpuLabel: null, displayOnlyIgpu: false, tags: ['甜点', '高性价比'],
  },
  {
    id: 'cpu-i5-12600k', name: 'Intel 酷睿 i5-12600K', brand: 'Intel', price: 1099,
    socket: 'LGA1700', cores: 10, threads: 16, boost: 4.9, l3: 20, tdp: 125, peak: 150,
    cb1: 1880, cbM: 17400, game: 88, ramTypes: ['DDR4', 'DDR5'], coolerIncluded: false,
    igpuLabel: 'UHD 770', displayOnlyIgpu: false, tags: ['多核', '核显'],
  },
  {
    id: 'cpu-i5-14400', name: 'Intel 酷睿 i5-14400', brand: 'Intel', price: 1149,
    socket: 'LGA1700', cores: 10, threads: 16, boost: 4.7, l3: 20, tdp: 65, peak: 148,
    cb1: 1810, cbM: 16500, game: 86, ramTypes: ['DDR4', 'DDR5'], coolerIncluded: true,
    igpuLabel: 'UHD 730', displayOnlyIgpu: false, tags: ['甜点', '核显'],
  },
  {
    id: 'cpu-i5-14600kf', name: 'Intel 酷睿 i5-14600KF', brand: 'Intel', price: 1399,
    socket: 'LGA1700', cores: 14, threads: 20, boost: 5.3, l3: 24, tdp: 125, peak: 181,
    cb1: 2050, cbM: 24300, game: 94, ramTypes: ['DDR4', 'DDR5'], coolerIncluded: false,
    igpuLabel: null, displayOnlyIgpu: false, tags: ['高帧', '多核'],
  },
  {
    id: 'cpu-i5-13600kf', name: 'Intel 酷睿 i5-13600KF', brand: 'Intel', price: 1499,
    socket: 'LGA1700', cores: 14, threads: 20, boost: 5.1, l3: 24, tdp: 125, peak: 181,
    cb1: 2010, cbM: 24000, game: 92, ramTypes: ['DDR4', 'DDR5'], coolerIncluded: false,
    igpuLabel: null, displayOnlyIgpu: false, tags: ['高帧', '多核'],
  },
  {
    id: 'cpu-i5-13600k', name: 'Intel 酷睿 i5-13600K', brand: 'Intel', price: 1599,
    socket: 'LGA1700', cores: 14, threads: 20, boost: 5.1, l3: 24, tdp: 125, peak: 181,
    cb1: 2010, cbM: 24000, game: 92, ramTypes: ['DDR4', 'DDR5'], coolerIncluded: false,
    igpuLabel: 'UHD 770', displayOnlyIgpu: false, tags: ['高帧', '核显'],
  },
  {
    id: 'cpu-i5-14600k', name: 'Intel 酷睿 i5-14600K', brand: 'Intel', price: 1599,
    socket: 'LGA1700', cores: 14, threads: 20, boost: 5.3, l3: 24, tdp: 125, peak: 181,
    cb1: 2050, cbM: 24300, game: 94, ramTypes: ['DDR4', 'DDR5'], coolerIncluded: false,
    igpuLabel: 'UHD 770', displayOnlyIgpu: false, tags: ['高帧', '核显'],
  },
  {
    id: 'cpu-i7-13700kf', name: 'Intel 酷睿 i7-13700KF', brand: 'Intel', price: 1999,
    socket: 'LGA1700', cores: 16, threads: 24, boost: 5.4, l3: 30, tdp: 125, peak: 244,
    cb1: 2080, cbM: 30000, game: 95, ramTypes: ['DDR4', 'DDR5'], coolerIncluded: false,
    igpuLabel: null, displayOnlyIgpu: false, tags: ['生产力', '高帧'],
  },
  {
    id: 'cpu-i7-14700kf', name: 'Intel 酷睿 i7-14700KF', brand: 'Intel', price: 2299,
    socket: 'LGA1700', cores: 20, threads: 28, boost: 5.6, l3: 33, tdp: 125, peak: 253,
    cb1: 2110, cbM: 35000, game: 96, ramTypes: ['DDR4', 'DDR5'], coolerIncluded: false,
    igpuLabel: null, displayOnlyIgpu: false, tags: ['多核', '生产力'],
  },
  {
    id: 'cpu-i9-14900k', name: 'Intel 酷睿 i9-14900K', brand: 'Intel', price: 3599,
    socket: 'LGA1700', cores: 24, threads: 32, boost: 6.0, l3: 36, tdp: 125, peak: 253,
    cb1: 2220, cbM: 41000, game: 98, ramTypes: ['DDR4', 'DDR5'], coolerIncluded: false,
    igpuLabel: 'UHD 770', displayOnlyIgpu: false, tags: ['旗舰', '生产力'],
  },

  /* ---- Intel LGA1851 ---- */
  {
    id: 'cpu-ultra5-225f', name: 'Intel 酷睿 Ultra 5 225F', brand: 'Intel', price: 1099,
    socket: 'LGA1851', cores: 10, threads: 10, boost: 4.9, l3: 20, tdp: 65, peak: 121,
    cb1: 1900, cbM: 17000, game: 86, ramTypes: ['DDR5'], coolerIncluded: true,
    igpuLabel: null, displayOnlyIgpu: false, tags: ['新平台', '甜点'],
  },
  {
    id: 'cpu-ultra5-245kf', name: 'Intel 酷睿 Ultra 5 245KF', brand: 'Intel', price: 1449,
    socket: 'LGA1851', cores: 14, threads: 14, boost: 5.2, l3: 24, tdp: 125, peak: 199,
    cb1: 2000, cbM: 24500, game: 91, ramTypes: ['DDR5'], coolerIncluded: false,
    igpuLabel: null, displayOnlyIgpu: false, tags: ['新平台', '多核'],
  },
  {
    id: 'cpu-ultra5-245k', name: 'Intel 酷睿 Ultra 5 245K', brand: 'Intel', price: 1549,
    socket: 'LGA1851', cores: 14, threads: 14, boost: 5.2, l3: 24, tdp: 125, peak: 199,
    cb1: 2000, cbM: 24500, game: 91, ramTypes: ['DDR5'], coolerIncluded: false,
    igpuLabel: '基础核显', displayOnlyIgpu: true, tags: ['新平台', 'LGA1851'],
  },
  {
    id: 'cpu-ultra7-265kf', name: 'Intel 酷睿 Ultra 7 265KF', brand: 'Intel', price: 1999,
    socket: 'LGA1851', cores: 20, threads: 20, boost: 5.5, l3: 30, tdp: 125, peak: 250,
    cb1: 2080, cbM: 33000, game: 92, ramTypes: ['DDR5'], coolerIncluded: false,
    igpuLabel: null, displayOnlyIgpu: false, tags: ['新平台', '生产力'],
  },
  {
    id: 'cpu-ultra7-265k', name: 'Intel 酷睿 Ultra 7 265K', brand: 'Intel', price: 2099,
    socket: 'LGA1851', cores: 20, threads: 20, boost: 5.5, l3: 30, tdp: 125, peak: 250,
    cb1: 2080, cbM: 33000, game: 92, ramTypes: ['DDR5'], coolerIncluded: false,
    igpuLabel: '基础核显', displayOnlyIgpu: true, tags: ['新平台', '生产力'],
  },
  {
    id: 'cpu-ultra9-285k', name: 'Intel 酷睿 Ultra 9 285K', brand: 'Intel', price: 3999,
    socket: 'LGA1851', cores: 24, threads: 24, boost: 5.7, l3: 36, tdp: 125, peak: 250,
    cb1: 2150, cbM: 42500, game: 95, ramTypes: ['DDR5'], coolerIncluded: false,
    igpuLabel: '基础核显', displayOnlyIgpu: true, tags: ['旗舰', 'LGA1851'],
  },
  {
    id: 'cpu-r5-9600', name: 'AMD 锐龙 R5 9600', brand: 'AMD', price: 1299,
    socket: 'AM5', cores: 6, threads: 12, boost: 5.2, l3: 32, tdp: 65, peak: 88,
    cb1: 2040, cbM: 16300, game: 95, ramTypes: ['DDR5'], coolerIncluded: true,
    igpuLabel: '基础亮机核显', displayOnlyIgpu: true, tags: ['AM5', '甜点'],
  },
  {
    id: 'cpu-i5-13400', name: 'Intel 酷睿 i5-13400', brand: 'Intel', price: 1049,
    socket: 'LGA1700', cores: 10, threads: 16, boost: 4.6, l3: 20, tdp: 65, peak: 148,
    cb1: 1780, cbM: 16300, game: 85, ramTypes: ['DDR4', 'DDR5'], coolerIncluded: true,
    igpuLabel: 'UHD 730', displayOnlyIgpu: false, tags: ['甜点', '核显'],
  },
  {
    id: 'cpu-i5-14500', name: 'Intel 酷睿 i5-14500', brand: 'Intel', price: 1399,
    socket: 'LGA1700', cores: 14, threads: 20, boost: 5.0, l3: 24, tdp: 65, peak: 154,
    cb1: 1880, cbM: 22500, game: 90, ramTypes: ['DDR4', 'DDR5'], coolerIncluded: true,
    igpuLabel: 'UHD 770', displayOnlyIgpu: false, tags: ['甜点', '多核'],
  },
  {
    id: 'cpu-i7-14700k', name: 'Intel 酷睿 i7-14700K', brand: 'Intel', price: 2499,
    socket: 'LGA1700', cores: 20, threads: 28, boost: 5.6, l3: 33, tdp: 125, peak: 253,
    cb1: 2110, cbM: 35000, game: 96, ramTypes: ['DDR4', 'DDR5'], coolerIncluded: false,
    igpuLabel: 'UHD 770', displayOnlyIgpu: false, tags: ['生产力', '核显'],
  },
  {
    id: 'cpu-i9-13900k', name: 'Intel 酷睿 i9-13900K', brand: 'Intel', price: 2999,
    socket: 'LGA1700', cores: 24, threads: 32, boost: 5.8, l3: 36, tdp: 125, peak: 253,
    cb1: 2190, cbM: 39500, game: 97, ramTypes: ['DDR4', 'DDR5'], coolerIncluded: false,
    igpuLabel: 'UHD 770', displayOnlyIgpu: false, tags: ['旗舰', '生产力'],
  },
  {
    id: 'cpu-ultra5-235', name: 'Intel 酷睿 Ultra 5 235', brand: 'Intel', price: 1599,
    socket: 'LGA1851', cores: 14, threads: 14, boost: 5.0, l3: 24, tdp: 65, peak: 121,
    cb1: 1950, cbM: 22500, game: 90, ramTypes: ['DDR5'], coolerIncluded: true,
    igpuLabel: '基础核显', displayOnlyIgpu: true, tags: ['新平台', '甜点'],
  },
];

/* ------------------------------------------------------------------ */
/* 主板                                                                */
/* ------------------------------------------------------------------ */

const mobos = [
  /* ---- AM4 ---- */
  {
    id: 'mobo-asrock-a520m-hvs', name: '华擎 A520M-HVS', brand: '华擎', price: 329,
    socket: 'AM4', chipset: 'A520', formFactor: 'M-ATX', ramType: 'DDR4', ramSlots: 2,
    maxMemory: 64, maxRamSpeed: 3200, m2Slots: 1, wifi: false, vrmTier: 1, tags: ['入门', 'AM4'],
  },
  {
    id: 'mobo-msi-a520m-a-pro-ii', name: '微星 A520M-A PRO II', brand: '微星', price: 369,
    socket: 'AM4', chipset: 'A520', formFactor: 'M-ATX', ramType: 'DDR4', ramSlots: 2,
    maxMemory: 64, maxRamSpeed: 3200, m2Slots: 1, wifi: false, vrmTier: 1, tags: ['入门', 'AM4'],
  },
  {
    id: 'mobo-msi-b550m-pro-vdh', name: '微星 B550M PRO-VDH', brand: '微星', price: 499,
    socket: 'AM4', chipset: 'B550', formFactor: 'M-ATX', ramType: 'DDR4', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 4000, m2Slots: 2, wifi: false, vrmTier: 2, tags: ['AM4', '稳定'],
  },
  {
    id: 'mobo-asus-tuf-b550m-plus-wifi-ii', name: '华硕 TUF GAMING B550M-PLUS WIFI II', brand: '华硕', price: 729,
    socket: 'AM4', chipset: 'B550', formFactor: 'M-ATX', ramType: 'DDR4', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 3600, m2Slots: 2, wifi: true, vrmTier: 3, tags: ['AM4', 'WiFi'],
  },
  {
    id: 'mobo-msi-mpg-b550-gaming-plus', name: '微星 MPG B550 GAMING PLUS', brand: '微星', price: 799,
    socket: 'AM4', chipset: 'B550', formFactor: 'ATX', ramType: 'DDR4', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 4400, m2Slots: 2, wifi: false, vrmTier: 3, tags: ['ATX', 'AM4'],
  },
  {
    id: 'mobo-asus-rog-strix-b550-a-gaming', name: '华硕 ROG STRIX B550-A GAMING', brand: '华硕', price: 1049,
    socket: 'AM4', chipset: 'B550', formFactor: 'ATX', ramType: 'DDR4', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 4600, m2Slots: 2, wifi: false, vrmTier: 4, tags: ['ATX', 'ROG'],
  },

  /* ---- AM5 ---- */
  {
    id: 'mobo-msi-pro-a620m-e', name: '微星 PRO A620M-E', brand: '微星', price: 529,
    socket: 'AM5', chipset: 'A620', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 2,
    maxMemory: 64, maxRamSpeed: 6000, m2Slots: 1, wifi: false, vrmTier: 1, tags: ['入门', 'AM5'],
  },
  {
    id: 'mobo-asus-prime-a620m-k', name: '华硕 PRIME A620M-K', brand: '华硕', price: 549,
    socket: 'AM5', chipset: 'A620', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 2,
    maxMemory: 64, maxRamSpeed: 6000, m2Slots: 1, wifi: false, vrmTier: 1, tags: ['入门', 'AM5'],
  },
  {
    id: 'mobo-maxsun-b650m-terminator', name: '铭瑄 终结者 B650M', brand: '铭瑄', price: 649,
    socket: 'AM5', chipset: 'B650', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 6800, m2Slots: 2, wifi: false, vrmTier: 2, tags: ['高性价比', 'AM5'],
  },
  {
    id: 'mobo-gigabyte-b650m-gaming-wifi', name: '技嘉 B650M GAMING WIFI', brand: '技嘉', price: 749,
    socket: 'AM5', chipset: 'B650', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 7200, m2Slots: 2, wifi: true, vrmTier: 2, tags: ['WiFi', 'AM5'],
  },
  {
    id: 'mobo-asus-prime-b650m-k', name: '华硕 PRIME B650M-K', brand: '华硕', price: 799,
    socket: 'AM5', chipset: 'B650', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 6400, m2Slots: 2, wifi: false, vrmTier: 2, tags: ['AM5', '稳定'],
  },
  {
    id: 'mobo-msi-b650m-gaming-plus-wifi', name: '微星 B650M GAMING PLUS WIFI', brand: '微星', price: 999,
    socket: 'AM5', chipset: 'B650', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 7200, m2Slots: 2, wifi: true, vrmTier: 3, tags: ['WiFi', '甜点'],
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
    id: 'mobo-gigabyte-b850-aorus-elite-wifi7', name: '技嘉 B850 AORUS ELITE WIFI7', brand: '技嘉', price: 1599,
    socket: 'AM5', chipset: 'B850', formFactor: 'ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 256, maxRamSpeed: 8000, m2Slots: 3, wifi: true, vrmTier: 4, tags: ['ATX', 'WiFi 7'],
  },
  {
    id: 'mobo-asus-tuf-b850-plus-wifi', name: '华硕 TUF GAMING B850-PLUS WIFI', brand: '华硕', price: 1699,
    socket: 'AM5', chipset: 'B850', formFactor: 'ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 256, maxRamSpeed: 8000, m2Slots: 4, wifi: true, vrmTier: 4, tags: ['ATX', 'TUF'],
  },
  {
    id: 'mobo-asus-rog-strix-b850-a-gaming-wifi', name: '华硕 ROG STRIX B850-A GAMING WIFI', brand: '华硕', price: 1899,
    socket: 'AM5', chipset: 'B850', formFactor: 'ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 256, maxRamSpeed: 8000, m2Slots: 4, wifi: true, vrmTier: 4, tags: ['ATX', '旗舰'],
  },
  {
    id: 'mobo-asus-rog-strix-x870-a-gaming-wifi', name: '华硕 ROG STRIX X870-A GAMING WIFI', brand: '华硕', price: 2799,
    socket: 'AM5', chipset: 'X870', formFactor: 'ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 256, maxRamSpeed: 8000, m2Slots: 4, wifi: true, vrmTier: 4, tags: ['ATX', '旗舰'],
  },
  {
    id: 'mobo-msi-mpg-x870e-carbon-wifi', name: '微星 MPG X870E CARBON WIFI', brand: '微星', price: 3299,
    socket: 'AM5', chipset: 'X870E', formFactor: 'ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 256, maxRamSpeed: 8400, m2Slots: 5, wifi: true, vrmTier: 5, tags: ['ATX', '旗舰'],
  },

  /* ---- Intel LGA1700 ---- */
  {
    id: 'mobo-msi-pro-h610m-e-ddr4', name: '微星 PRO H610M-E DDR4', brand: '微星', price: 429,
    socket: 'LGA1700', chipset: 'H610', formFactor: 'M-ATX', ramType: 'DDR4', ramSlots: 2,
    maxMemory: 64, maxRamSpeed: 3200, m2Slots: 1, wifi: false, vrmTier: 1, tags: ['入门', 'DDR4'],
  },
  {
    id: 'mobo-asus-prime-h610m-k-d4', name: '华硕 PRIME H610M-K D4', brand: '华硕', price: 479,
    socket: 'LGA1700', chipset: 'H610', formFactor: 'M-ATX', ramType: 'DDR4', ramSlots: 2,
    maxMemory: 64, maxRamSpeed: 3200, m2Slots: 1, wifi: false, vrmTier: 1, tags: ['入门', 'DDR4'],
  },
  {
    id: 'mobo-asus-prime-b660m-k-d4', name: '华硕 PRIME B660M-K D4', brand: '华硕', price: 599,
    socket: 'LGA1700', chipset: 'B660', formFactor: 'M-ATX', ramType: 'DDR4', ramSlots: 2,
    maxMemory: 64, maxRamSpeed: 3600, m2Slots: 2, wifi: false, vrmTier: 2, tags: ['DDR4', '甜点'],
  },
  {
    id: 'mobo-msi-pro-b760m-a-wifi-d4', name: '微星 PRO B760M-A WIFI D4', brand: '微星', price: 799,
    socket: 'LGA1700', chipset: 'B760', formFactor: 'M-ATX', ramType: 'DDR4', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 4000, m2Slots: 2, wifi: true, vrmTier: 2, tags: ['DDR4', 'WiFi'],
  },
  {
    id: 'mobo-msi-mag-b660m-mortar-wifi-d4', name: '微星 MAG B660M MORTAR WIFI D4', brand: '微星', price: 899,
    socket: 'LGA1700', chipset: 'B660', formFactor: 'M-ATX', ramType: 'DDR4', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 4000, m2Slots: 2, wifi: true, vrmTier: 3, tags: ['迫击炮', 'WiFi'],
  },
  {
    id: 'mobo-msi-mag-b760m-mortar-wifi-d5', name: '微星 MAG B760M MORTAR WIFI D5', brand: '微星', price: 1099,
    socket: 'LGA1700', chipset: 'B760', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 192, maxRamSpeed: 7200, m2Slots: 3, wifi: true, vrmTier: 3, tags: ['DDR5', '迫击炮'],
  },
  {
    id: 'mobo-asus-tuf-b760m-plus-wifi-d5', name: '华硕 TUF GAMING B760M-PLUS WIFI D5', brand: '华硕', price: 1199,
    socket: 'LGA1700', chipset: 'B760', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 192, maxRamSpeed: 7200, m2Slots: 2, wifi: true, vrmTier: 3, tags: ['DDR5', 'WiFi'],
  },
  {
    id: 'mobo-gigabyte-z790m-aorus-elite-ax', name: '技嘉 Z790M AORUS ELITE AX', brand: '技嘉', price: 1399,
    socket: 'LGA1700', chipset: 'Z790', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 192, maxRamSpeed: 7600, m2Slots: 3, wifi: true, vrmTier: 4, tags: ['Z790', '小雕'],
  },
  {
    id: 'mobo-asus-tuf-z790-plus-wifi-d5', name: '华硕 TUF GAMING Z790-PLUS WIFI D5', brand: '华硕', price: 1899,
    socket: 'LGA1700', chipset: 'Z790', formFactor: 'ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 192, maxRamSpeed: 7800, m2Slots: 4, wifi: true, vrmTier: 4, tags: ['ATX', '旗舰'],
  },
  {
    id: 'mobo-asus-rog-strix-z790-a-gaming-wifi-ii', name: '华硕 ROG STRIX Z790-A GAMING WIFI II', brand: '华硕', price: 2599,
    socket: 'LGA1700', chipset: 'Z790', formFactor: 'ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 192, maxRamSpeed: 7800, m2Slots: 4, wifi: true, vrmTier: 4, tags: ['ATX', '旗舰'],
  },
  {
    id: 'mobo-msi-mpg-z790-carbon-wifi', name: '微星 MPG Z790 CARBON WIFI', brand: '微星', price: 2899,
    socket: 'LGA1700', chipset: 'Z790', formFactor: 'ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 192, maxRamSpeed: 7800, m2Slots: 5, wifi: true, vrmTier: 5, tags: ['ATX', '旗舰'],
  },

  /* ---- Intel LGA1851 ---- */
  {
    id: 'mobo-maxsun-b860m-terminator', name: '铭瑄 终结者 B860M', brand: '铭瑄', price: 699,
    socket: 'LGA1851', chipset: 'B860', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 256, maxRamSpeed: 8000, m2Slots: 2, wifi: false, vrmTier: 2, tags: ['高性价比', '新平台'],
  },
  {
    id: 'mobo-colorful-b860m-e-wifi', name: '七彩虹 B860M-E WIFI', brand: '七彩虹', price: 849,
    socket: 'LGA1851', chipset: 'B860', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 256, maxRamSpeed: 8000, m2Slots: 2, wifi: true, vrmTier: 2, tags: ['新平台', 'WiFi'],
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
    id: 'mobo-gigabyte-b860-aorus-elite-wifi7', name: '技嘉 B860 AORUS ELITE WIFI7', brand: '技嘉', price: 1499,
    socket: 'LGA1851', chipset: 'B860', formFactor: 'ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 256, maxRamSpeed: 8000, m2Slots: 3, wifi: true, vrmTier: 3, tags: ['ATX', 'WiFi 7'],
  },
  {
    id: 'mobo-asus-prime-z890-p-wifi', name: '华硕 PRIME Z890-P WIFI', brand: '华硕', price: 2099,
    socket: 'LGA1851', chipset: 'Z890', formFactor: 'ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 256, maxRamSpeed: 8400, m2Slots: 4, wifi: true, vrmTier: 4, tags: ['ATX', 'Z890'],
  },
  {
    id: 'mobo-asus-rog-strix-z890-a-gaming-wifi', name: '华硕 ROG STRIX Z890-A GAMING WIFI', brand: '华硕', price: 2399,
    socket: 'LGA1851', chipset: 'Z890', formFactor: 'ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 192, maxRamSpeed: 8400, m2Slots: 4, wifi: true, vrmTier: 4, tags: ['ATX', '旗舰'],
  },
  {
    id: 'mobo-msi-mpg-z890-carbon-wifi', name: '微星 MPG Z890 CARBON WIFI', brand: '微星', price: 3499,
    socket: 'LGA1851', chipset: 'Z890', formFactor: 'ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 256, maxRamSpeed: 8400, m2Slots: 5, wifi: true, vrmTier: 5, tags: ['ATX', '旗舰'],
  },

  /* ---- 一二三线补充：AM4 ---- */
  {
    id: 'mobo-asus-prime-b550m-k', name: '华硕 PRIME B550M-K', brand: '华硕', price: 579,
    socket: 'AM4', chipset: 'B550', formFactor: 'M-ATX', ramType: 'DDR4', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 4400, m2Slots: 2, wifi: false, vrmTier: 2, tags: ['AM4', '稳定'],
  },
  {
    id: 'mobo-asus-tuf-b550-plus', name: '华硕 TUF GAMING B550-PLUS', brand: '华硕', price: 899,
    socket: 'AM4', chipset: 'B550', formFactor: 'ATX', ramType: 'DDR4', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 4600, m2Slots: 2, wifi: false, vrmTier: 3, tags: ['ATX', 'TUF'],
  },
  {
    id: 'mobo-msi-pro-b550m-p-gen3', name: '微星 PRO B550M-P GEN3', brand: '微星', price: 459,
    socket: 'AM4', chipset: 'B550', formFactor: 'M-ATX', ramType: 'DDR4', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 3600, m2Slots: 1, wifi: false, vrmTier: 2, tags: ['入门', 'AM4'],
  },
  {
    id: 'mobo-gigabyte-b550m-aorus-elite', name: '技嘉 B550M AORUS ELITE', brand: '技嘉', price: 649,
    socket: 'AM4', chipset: 'B550', formFactor: 'M-ATX', ramType: 'DDR4', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 4400, m2Slots: 2, wifi: false, vrmTier: 2, tags: ['小雕', 'AM4'],
  },
  {
    id: 'mobo-asrock-b550m-hdv', name: '华擎 B550M-HDV', brand: '华擎', price: 429,
    socket: 'AM4', chipset: 'B550', formFactor: 'M-ATX', ramType: 'DDR4', ramSlots: 2,
    maxMemory: 64, maxRamSpeed: 4000, m2Slots: 1, wifi: false, vrmTier: 1, tags: ['入门', 'AM4'],
  },
  {
    id: 'mobo-colorful-cvn-b550m-gaming-frozen', name: '七彩虹 CVN B550M GAMING FROZEN V14', brand: '七彩虹', price: 599,
    socket: 'AM4', chipset: 'B550', formFactor: 'M-ATX', ramType: 'DDR4', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 4000, m2Slots: 2, wifi: false, vrmTier: 3, tags: ['白色', 'AM4'],
  },
  {
    id: 'mobo-maxsun-b550m-terminator', name: '铭瑄 B550M 终结者', brand: '铭瑄', price: 429,
    socket: 'AM4', chipset: 'B550', formFactor: 'M-ATX', ramType: 'DDR4', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 4000, m2Slots: 2, wifi: false, vrmTier: 2, tags: ['高性价比', 'AM4'],
  },
  {
    id: 'mobo-biostar-b550m-silver', name: '映泰 B550M-SILVER', brand: '映泰', price: 579,
    socket: 'AM4', chipset: 'B550', formFactor: 'M-ATX', ramType: 'DDR4', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 4400, m2Slots: 2, wifi: false, vrmTier: 3, tags: ['映泰', 'AM4'],
  },
  {
    id: 'mobo-jginyue-a520m-hd', name: '精粤 A520M-HD', brand: '精粤', price: 239,
    socket: 'AM4', chipset: 'A520', formFactor: 'M-ATX', ramType: 'DDR4', ramSlots: 2,
    maxMemory: 64, maxRamSpeed: 3200, m2Slots: 1, wifi: false, vrmTier: 1, tags: ['三线', '入门'],
  },
  {
    id: 'mobo-jginyue-b550m-plus', name: '精粤 B550M-PLUS', brand: '精粤', price: 329,
    socket: 'AM4', chipset: 'B550', formFactor: 'M-ATX', ramType: 'DDR4', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 3600, m2Slots: 2, wifi: false, vrmTier: 2, tags: ['三线', '高性价比'],
  },
  {
    id: 'mobo-onda-a520m-vh', name: '昂达 A520M-VH', brand: '昂达', price: 269,
    socket: 'AM4', chipset: 'A520', formFactor: 'M-ATX', ramType: 'DDR4', ramSlots: 2,
    maxMemory: 64, maxRamSpeed: 3200, m2Slots: 1, wifi: false, vrmTier: 1, tags: ['三线', '入门'],
  },
  {
    id: 'mobo-onda-b550m-vh', name: '昂达 B550M-VH', brand: '昂达', price: 359,
    socket: 'AM4', chipset: 'B550', formFactor: 'M-ATX', ramType: 'DDR4', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 3600, m2Slots: 1, wifi: false, vrmTier: 1, tags: ['三线', 'AM4'],
  },
  {
    id: 'mobo-soyo-sy-b550m', name: '梅捷 SY-B550M 狂龙', brand: '梅捷', price: 389,
    socket: 'AM4', chipset: 'B550', formFactor: 'M-ATX', ramType: 'DDR4', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 4000, m2Slots: 2, wifi: false, vrmTier: 2, tags: ['三线', 'AM4'],
  },

  /* ---- 一二三线补充：AM5 ---- */
  {
    id: 'mobo-asus-tuf-a620m-plus-wifi', name: '华硕 TUF GAMING A620M-PLUS WIFI', brand: '华硕', price: 899,
    socket: 'AM5', chipset: 'A620', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 6400, m2Slots: 2, wifi: true, vrmTier: 2, tags: ['AM5', 'WiFi'],
  },
  {
    id: 'mobo-msi-b650m-bomber-wifi', name: '微星 B650M BOMBER WIFI', brand: '微星', price: 749,
    socket: 'AM5', chipset: 'B650', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 7200, m2Slots: 2, wifi: true, vrmTier: 2, tags: ['WiFi', 'AM5'],
  },
  {
    id: 'mobo-gigabyte-b650m-aorus-elite-ax', name: '技嘉 B650M AORUS ELITE AX', brand: '技嘉', price: 1099,
    socket: 'AM5', chipset: 'B650', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 7200, m2Slots: 2, wifi: true, vrmTier: 3, tags: ['小雕', 'WiFi'],
  },
  {
    id: 'mobo-asrock-b650m-hdv-m2', name: '华擎 B650M-H/M.2+', brand: '华擎', price: 599,
    socket: 'AM5', chipset: 'B650', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 2,
    maxMemory: 64, maxRamSpeed: 6400, m2Slots: 2, wifi: false, vrmTier: 1, tags: ['入门', 'AM5'],
  },
  {
    id: 'mobo-colorful-cvn-b650m-gaming-frozen', name: '七彩虹 CVN B650M GAMING FROZEN', brand: '七彩虹', price: 899,
    socket: 'AM5', chipset: 'B650', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 7200, m2Slots: 2, wifi: true, vrmTier: 3, tags: ['白色', 'AM5'],
  },
  {
    id: 'mobo-biostar-b650mp-e-pro', name: '映泰 B650MP-E PRO', brand: '映泰', price: 699,
    socket: 'AM5', chipset: 'B650', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 7200, m2Slots: 2, wifi: false, vrmTier: 2, tags: ['映泰', 'AM5'],
  },
  {
    id: 'mobo-galaxy-b650m-phantom-wifi', name: '影驰 B650M 幻影 WIFI', brand: '影驰', price: 729,
    socket: 'AM5', chipset: 'B650', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 7200, m2Slots: 2, wifi: true, vrmTier: 2, tags: ['影驰', 'WiFi'],
  },
  {
    id: 'mobo-jginyue-b650m-plus', name: '精粤 B650M-PLUS', brand: '精粤', price: 449,
    socket: 'AM5', chipset: 'B650', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 6400, m2Slots: 2, wifi: false, vrmTier: 2, tags: ['三线', 'AM5'],
  },
  {
    id: 'mobo-onda-b650m-vh', name: '昂达 B650M-VH', brand: '昂达', price: 469,
    socket: 'AM5', chipset: 'B650', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 2,
    maxMemory: 64, maxRamSpeed: 6000, m2Slots: 1, wifi: false, vrmTier: 1, tags: ['三线', '入门'],
  },
  {
    id: 'mobo-soyo-sy-b650m', name: '梅捷 SY-B650M 狂龙', brand: '梅捷', price: 579,
    socket: 'AM5', chipset: 'B650', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 6800, m2Slots: 2, wifi: false, vrmTier: 2, tags: ['三线', 'AM5'],
  },
  {
    id: 'mobo-huananzhi-b650m-plus', name: '华南金牌 B650M-PLUS', brand: '华南金牌', price: 479,
    socket: 'AM5', chipset: 'B650', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 6400, m2Slots: 2, wifi: false, vrmTier: 2, tags: ['三线', 'AM5'],
  },
  {
    id: 'mobo-msi-mpg-b850-edge-ti-wifi', name: '微星 MPG B850 EDGE TI WIFI', brand: '微星', price: 1999,
    socket: 'AM5', chipset: 'B850', formFactor: 'ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 256, maxRamSpeed: 8000, m2Slots: 4, wifi: true, vrmTier: 4, tags: ['白色', 'ATX'],
  },
  {
    id: 'mobo-asus-rog-strix-b650-a-gaming-wifi', name: '华硕 ROG STRIX B650-A GAMING WIFI', brand: '华硕', price: 1699,
    socket: 'AM5', chipset: 'B650', formFactor: 'ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 7200, m2Slots: 3, wifi: true, vrmTier: 4, tags: ['ATX', 'ROG'],
  },

  /* ---- 一二三线补充：LGA1700 ---- */
  {
    id: 'mobo-msi-pro-b760m-e-ddr4', name: '微星 PRO B760M-E DDR4', brand: '微星', price: 549,
    socket: 'LGA1700', chipset: 'B760', formFactor: 'M-ATX', ramType: 'DDR4', ramSlots: 2,
    maxMemory: 64, maxRamSpeed: 3200, m2Slots: 1, wifi: false, vrmTier: 1, tags: ['入门', 'DDR4'],
  },
  {
    id: 'mobo-gigabyte-b760m-aorus-elite-ax-ddr4', name: '技嘉 B760M AORUS ELITE AX DDR4', brand: '技嘉', price: 949,
    socket: 'LGA1700', chipset: 'B760', formFactor: 'M-ATX', ramType: 'DDR4', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 4000, m2Slots: 2, wifi: true, vrmTier: 3, tags: ['小雕', 'DDR4'],
  },
  {
    id: 'mobo-asrock-b760m-hdv-m2-d4', name: '华擎 B760M-HDV/M.2 D4', brand: '华擎', price: 499,
    socket: 'LGA1700', chipset: 'B760', formFactor: 'M-ATX', ramType: 'DDR4', ramSlots: 2,
    maxMemory: 64, maxRamSpeed: 3200, m2Slots: 1, wifi: false, vrmTier: 1, tags: ['入门', 'DDR4'],
  },
  {
    id: 'mobo-colorful-battle-ax-b760m-plus-d5', name: '七彩虹 战斧 B760M-PLUS D5', brand: '七彩虹', price: 699,
    socket: 'LGA1700', chipset: 'B760', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 192, maxRamSpeed: 7200, m2Slots: 2, wifi: false, vrmTier: 2, tags: ['战斧', 'DDR5'],
  },
  {
    id: 'mobo-maxsun-b760m-terminator-d5', name: '铭瑄 B760M 终结者 D5', brand: '铭瑄', price: 749,
    socket: 'LGA1700', chipset: 'B760', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 192, maxRamSpeed: 7200, m2Slots: 2, wifi: false, vrmTier: 2, tags: ['高性价比', 'DDR5'],
  },
  {
    id: 'mobo-biostar-b760m-silver', name: '映泰 B760M-SILVER', brand: '映泰', price: 799,
    socket: 'LGA1700', chipset: 'B760', formFactor: 'M-ATX', ramType: 'DDR4', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 4000, m2Slots: 2, wifi: false, vrmTier: 3, tags: ['映泰', 'DDR4'],
  },
  {
    id: 'mobo-biostar-z790-valkyrie', name: '映泰 Z790 VALKYRIE', brand: '映泰', price: 2299,
    socket: 'LGA1700', chipset: 'Z790', formFactor: 'ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 192, maxRamSpeed: 7600, m2Slots: 4, wifi: true, vrmTier: 4, tags: ['ATX', '旗舰'],
  },
  {
    id: 'mobo-galaxy-b660m-light', name: '影驰 B660M 光影', brand: '影驰', price: 399,
    socket: 'LGA1700', chipset: 'B660', formFactor: 'M-ATX', ramType: 'DDR4', ramSlots: 2,
    maxMemory: 64, maxRamSpeed: 3200, m2Slots: 1, wifi: false, vrmTier: 1, tags: ['入门', '影驰'],
  },
  {
    id: 'mobo-galaxy-b760m-phantom-wifi-d5', name: '影驰 B760M 幻影 WIFI D5', brand: '影驰', price: 699,
    socket: 'LGA1700', chipset: 'B760', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 192, maxRamSpeed: 7200, m2Slots: 2, wifi: true, vrmTier: 2, tags: ['影驰', 'WiFi'],
  },
  {
    id: 'mobo-jginyue-b760m-plus-d5', name: '精粤 B760M-PLUS D5', brand: '精粤', price: 429,
    socket: 'LGA1700', chipset: 'B760', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 6800, m2Slots: 2, wifi: false, vrmTier: 2, tags: ['三线', 'DDR5'],
  },
  {
    id: 'mobo-onda-b760m-vh-d5', name: '昂达 B760M-VH D5', brand: '昂达', price: 449,
    socket: 'LGA1700', chipset: 'B760', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 2,
    maxMemory: 64, maxRamSpeed: 6400, m2Slots: 1, wifi: false, vrmTier: 1, tags: ['三线', '入门'],
  },
  {
    id: 'mobo-soyo-sy-b760m-d5', name: '梅捷 SY-B760M 狂龙 D5', brand: '梅捷', price: 599,
    socket: 'LGA1700', chipset: 'B760', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 7200, m2Slots: 2, wifi: false, vrmTier: 2, tags: ['三线', 'DDR5'],
  },
  {
    id: 'mobo-huananzhi-h610m-plus', name: '华南金牌 H610M-PLUS', brand: '华南金牌', price: 299,
    socket: 'LGA1700', chipset: 'H610', formFactor: 'M-ATX', ramType: 'DDR4', ramSlots: 2,
    maxMemory: 64, maxRamSpeed: 3200, m2Slots: 1, wifi: false, vrmTier: 1, tags: ['三线', '入门'],
  },
  {
    id: 'mobo-huananzhi-b760m-plus-d4', name: '华南金牌 B760M-PLUS D4', brand: '华南金牌', price: 399,
    socket: 'LGA1700', chipset: 'B760', formFactor: 'M-ATX', ramType: 'DDR4', ramSlots: 4,
    maxMemory: 128, maxRamSpeed: 3600, m2Slots: 2, wifi: false, vrmTier: 1, tags: ['三线', 'DDR4'],
  },

  /* ---- 一二三线补充：LGA1851 ---- */
  {
    id: 'mobo-asus-prime-b860m-k', name: '华硕 PRIME B860M-K', brand: '华硕', price: 899,
    socket: 'LGA1851', chipset: 'B860', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 2,
    maxMemory: 96, maxRamSpeed: 8000, m2Slots: 2, wifi: false, vrmTier: 2, tags: ['新平台', '稳定'],
  },
  {
    id: 'mobo-msi-mag-b860m-mortar-wifi', name: '微星 MAG B860M MORTAR WIFI', brand: '微星', price: 1099,
    socket: 'LGA1851', chipset: 'B860', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 256, maxRamSpeed: 8000, m2Slots: 3, wifi: true, vrmTier: 3, tags: ['迫击炮', 'WiFi'],
  },
  {
    id: 'mobo-gigabyte-z890-aorus-elite-wifi7', name: '技嘉 Z890 AORUS ELITE WIFI7', brand: '技嘉', price: 2299,
    socket: 'LGA1851', chipset: 'Z890', formFactor: 'ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 256, maxRamSpeed: 8400, m2Slots: 4, wifi: true, vrmTier: 4, tags: ['ATX', '小雕'],
  },
  {
    id: 'mobo-jginyue-b860m-plus', name: '精粤 B860M-PLUS', brand: '精粤', price: 499,
    socket: 'LGA1851', chipset: 'B860', formFactor: 'M-ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 192, maxRamSpeed: 7600, m2Slots: 2, wifi: false, vrmTier: 2, tags: ['三线', '新平台'],
  },
  {
    id: 'mobo-asrock-z890-pro-a', name: '华擎 Z890 Pro-A', brand: '华擎', price: 1799,
    socket: 'LGA1851', chipset: 'Z890', formFactor: 'ATX', ramType: 'DDR5', ramSlots: 4,
    maxMemory: 256, maxRamSpeed: 8400, m2Slots: 3, wifi: false, vrmTier: 3, tags: ['ATX', 'Z890'],
  },
];

/* ------------------------------------------------------------------ */
/* 显卡（含核显虚拟型号，价格 0）                                        */
/* ------------------------------------------------------------------ */

const gpus = [
  /* ---- 入门 / 1080P ---- */
  {
    id: 'gpu-rx-6500-xt-4g', name: 'AMD Radeon RX 6500 XT 4G', brand: 'AMD', vendor: 'AMD', price: 799,
    ts: 4200, rt: 10, tdp: 107, psuMin: 400, length: 200, vram: 4, memType: 'GDDR6',
    upscaler: 'FSR 3', upscaleTier: 'fsr3', frameGen: false, integrated: false,
    tags: ['入门', '1080P'],
  },
  {
    id: 'gpu-arc-a380-6g', name: 'Intel Arc A380 6G', brand: 'Intel', vendor: 'Intel', price: 849,
    ts: 5200, rt: 28, tdp: 75, psuMin: 400, length: 200, vram: 6, memType: 'GDDR6',
    upscaler: 'XeSS', upscaleTier: 'fsr3', frameGen: false, integrated: false,
    tags: ['入门', '视频编解码'],
  },
  {
    id: 'gpu-rx-6600-8g', name: 'AMD Radeon RX 6600 8G', brand: 'AMD', vendor: 'AMD', price: 1199,
    ts: 7600, rt: 24, tdp: 132, psuMin: 450, length: 200, vram: 8, memType: 'GDDR6',
    upscaler: 'FSR 3', upscaleTier: 'fsr3', frameGen: false, integrated: false,
    tags: ['1080P', '高性价比'],
  },
  {
    id: 'gpu-arc-a750-8g', name: 'Intel Arc A750 8G', brand: 'Intel', vendor: 'Intel', price: 1399,
    ts: 11200, rt: 52, tdp: 225, psuMin: 600, length: 267, vram: 8, memType: 'GDDR6',
    upscaler: 'XeSS', upscaleTier: 'xess', frameGen: true, integrated: false,
    tags: ['1080P', '大显存'],
  },
  {
    id: 'gpu-arc-b570-10g', name: 'Intel Arc B570 10G', brand: 'Intel', vendor: 'Intel', price: 1499,
    ts: 11300, rt: 68, tdp: 150, psuMin: 500, length: 250, vram: 10, memType: 'GDDR6',
    upscaler: 'XeSS 2', upscaleTier: 'xess', frameGen: true, integrated: false,
    tags: ['10GB', '1080P'],
  },
  {
    id: 'gpu-rx-7600-8g', name: 'AMD Radeon RX 7600 8G', brand: 'AMD', vendor: 'AMD', price: 1649,
    ts: 10800, rt: 58, tdp: 165, psuMin: 500, length: 240, vram: 8, memType: 'GDDR6',
    upscaler: 'FSR 3', upscaleTier: 'fsr3', frameGen: false, integrated: false,
    tags: ['1080P', '入门'],
  },
  {
    id: 'gpu-rx-7650-gre-8g', name: 'AMD Radeon RX 7650 GRE 8G', brand: 'AMD', vendor: 'AMD', price: 1699,
    ts: 11200, rt: 55, tdp: 170, psuMin: 500, length: 240, vram: 8, memType: 'GDDR6',
    upscaler: 'FSR 3', upscaleTier: 'fsr3', frameGen: false, integrated: false,
    tags: ['中国特供', '1080P'],
  },
  {
    id: 'gpu-arc-b580-12g', name: 'Intel Arc B580 12G', brand: 'Intel', vendor: 'Intel', price: 1799,
    ts: 13200, rt: 78, tdp: 190, psuMin: 550, length: 272, vram: 12, memType: 'GDDR6',
    upscaler: 'XeSS 2', upscaleTier: 'xess', frameGen: true, integrated: false,
    tags: ['12GB', '生产力'],
  },
  {
    id: 'gpu-rtx-5050-8g', name: 'NVIDIA GeForce RTX 5050 8G', brand: 'NVIDIA', vendor: 'NVIDIA', price: 1899,
    ts: 10200, rt: 68, tdp: 130, psuMin: 450, length: 230, vram: 8, memType: 'GDDR6',
    upscaler: 'DLSS 4', upscaleTier: 'dlss', frameGen: true, integrated: false,
    tags: ['1080P', '新品'],
  },
  {
    id: 'gpu-rx-7600-xt-16g', name: 'AMD Radeon RX 7600 XT 16G', brand: 'AMD', vendor: 'AMD', price: 1999,
    ts: 11800, rt: 60, tdp: 190, psuMin: 550, length: 265, vram: 16, memType: 'GDDR6',
    upscaler: 'FSR 3', upscaleTier: 'fsr3', frameGen: false, integrated: false,
    tags: ['16GB', '1080P'],
  },
  {
    id: 'gpu-rtx-4060-8g', name: 'NVIDIA GeForce RTX 4060 8G', brand: 'NVIDIA', vendor: 'NVIDIA', price: 2099,
    ts: 10800, rt: 75, tdp: 115, psuMin: 450, length: 245, vram: 8, memType: 'GDDR6',
    upscaler: 'DLSS 3', upscaleTier: 'dlss', frameGen: true, integrated: false,
    tags: ['1080P', '低功耗'],
  },
  {
    id: 'gpu-rx-9060-xt-8g', name: 'AMD Radeon RX 9060 XT 8G', brand: 'AMD', vendor: 'AMD', price: 2199,
    ts: 14800, rt: 95, tdp: 150, psuMin: 500, length: 250, vram: 8, memType: 'GDDR6',
    upscaler: 'FSR 4', upscaleTier: 'fsr4', frameGen: true, integrated: false,
    tags: ['1080P', '2K'],
  },
  {
    id: 'gpu-rtx-5060-8g', name: 'NVIDIA GeForce RTX 5060 8G', brand: 'NVIDIA', vendor: 'NVIDIA', price: 2299,
    ts: 13800, rt: 100, tdp: 145, psuMin: 500, length: 245, vram: 8, memType: 'GDDR7',
    upscaler: 'DLSS 4', upscaleTier: 'dlss', frameGen: true, integrated: false,
    tags: ['1080P', '甜点'],
  },
  {
    id: 'gpu-rtx-4060-ti-8g', name: 'NVIDIA GeForce RTX 4060 Ti 8G', brand: 'NVIDIA', vendor: 'NVIDIA', price: 2499,
    ts: 13500, rt: 95, tdp: 160, psuMin: 550, length: 245, vram: 8, memType: 'GDDR6',
    upscaler: 'DLSS 3', upscaleTier: 'dlss', frameGen: true, integrated: false,
    tags: ['1080P', 'NVIDIA'],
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
    id: 'gpu-rx-7700-xt-12g', name: 'AMD Radeon RX 7700 XT 12G', brand: 'AMD', vendor: 'AMD', price: 2899,
    ts: 19400, rt: 92, tdp: 245, psuMin: 700, length: 267, vram: 12, memType: 'GDDR6',
    upscaler: 'FSR 3', upscaleTier: 'fsr3', frameGen: false, integrated: false,
    tags: ['2K', '光栅强'],
  },
  {
    id: 'gpu-rx-7800-xt-16g', name: 'AMD Radeon RX 7800 XT 16G', brand: 'AMD', vendor: 'AMD', price: 2999,
    ts: 17300, rt: 76, tdp: 263, psuMin: 700, length: 267, vram: 16, memType: 'GDDR6',
    upscaler: 'FSR 3', upscaleTier: 'fsr3', frameGen: false, integrated: false,
    tags: ['2K', '大显存'],
  },
  {
    id: 'gpu-rtx-4060-ti-16g', name: 'NVIDIA GeForce RTX 4060 Ti 16G', brand: 'NVIDIA', vendor: 'NVIDIA', price: 3099,
    ts: 14000, rt: 98, tdp: 165, psuMin: 550, length: 245, vram: 16, memType: 'GDDR6',
    upscaler: 'DLSS 3', upscaleTier: 'dlss', frameGen: true, integrated: false,
    tags: ['16GB', '创作'],
  },
  {
    id: 'gpu-rtx-5060-ti-16g', name: 'NVIDIA GeForce RTX 5060 Ti 16G', brand: 'NVIDIA', vendor: 'NVIDIA', price: 3199,
    ts: 16500, rt: 120, tdp: 180, psuMin: 550, length: 280, vram: 16, memType: 'GDDR7',
    upscaler: 'DLSS 4', upscaleTier: 'dlss', frameGen: true, integrated: false,
    tags: ['16GB', '2K'],
  },
  {
    id: 'gpu-rx-7900-gre-16g', name: 'AMD Radeon RX 7900 GRE 16G', brand: 'AMD', vendor: 'AMD', price: 3599,
    ts: 23100, rt: 112, tdp: 260, psuMin: 700, length: 280, vram: 16, memType: 'GDDR6',
    upscaler: 'FSR 3', upscaleTier: 'fsr3', frameGen: false, integrated: false,
    tags: ['2K', '4K'],
  },
  {
    id: 'gpu-rtx-4070-12g', name: 'NVIDIA GeForce RTX 4070 12G', brand: 'NVIDIA', vendor: 'NVIDIA', price: 3699,
    ts: 18500, rt: 135, tdp: 200, psuMin: 650, length: 242, vram: 12, memType: 'GDDR6X',
    upscaler: 'DLSS 3', upscaleTier: 'dlss', frameGen: true, integrated: false,
    tags: ['2K', '光追'],
  },
  {
    id: 'gpu-rx-9070-gre-12g', name: 'AMD Radeon RX 9070 GRE 12G', brand: 'AMD', vendor: 'AMD', price: 3699,
    ts: 20500, rt: 140, tdp: 220, psuMin: 650, length: 280, vram: 12, memType: 'GDDR6',
    upscaler: 'FSR 4', upscaleTier: 'fsr4', frameGen: true, integrated: false,
    tags: ['2K', '中国特供'],
  },
  {
    id: 'gpu-rx-9070-16g', name: 'AMD Radeon RX 9070 16G', brand: 'AMD', vendor: 'AMD', price: 3999,
    ts: 22800, rt: 162, tdp: 220, psuMin: 700, length: 300, vram: 16, memType: 'GDDR6',
    upscaler: 'FSR 4', upscaleTier: 'fsr4', frameGen: true, integrated: false,
    tags: ['2K', '4K'],
  },
  {
    id: 'gpu-rtx-4070-super-12g', name: 'NVIDIA GeForce RTX 4070 SUPER 12G', brand: 'NVIDIA', vendor: 'NVIDIA', price: 4299,
    ts: 21600, rt: 160, tdp: 220, psuMin: 700, length: 244, vram: 12, memType: 'GDDR6X',
    upscaler: 'DLSS 3', upscaleTier: 'dlss', frameGen: true, integrated: false,
    tags: ['2K', '光追'],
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
    id: 'gpu-rtx-5070-super-18g', name: 'NVIDIA GeForce RTX 5070 SUPER 18G', brand: 'NVIDIA', vendor: 'NVIDIA', price: 5099,
    ts: 24200, rt: 190, tdp: 260, psuMin: 700, length: 300, vram: 18, memType: 'GDDR7',
    upscaler: 'DLSS 4', upscaleTier: 'dlss', frameGen: true, integrated: false,
    tags: ['2026 新品', '2K'],
  },
  {
    id: 'gpu-rx-7900-xt-20g', name: 'AMD Radeon RX 7900 XT 20G', brand: 'AMD', vendor: 'AMD', price: 5199,
    ts: 28200, rt: 135, tdp: 315, psuMin: 750, length: 276, vram: 20, memType: 'GDDR6',
    upscaler: 'FSR 3', upscaleTier: 'fsr3', frameGen: false, integrated: false,
    tags: ['4K', '大显存'],
  },
  {
    id: 'gpu-rtx-4070-ti-super-16g', name: 'NVIDIA GeForce RTX 4070 Ti SUPER 16G', brand: 'NVIDIA', vendor: 'NVIDIA', price: 5499,
    ts: 24800, rt: 190, tdp: 285, psuMin: 750, length: 305, vram: 16, memType: 'GDDR6X',
    upscaler: 'DLSS 3', upscaleTier: 'dlss', frameGen: true, integrated: false,
    tags: ['4K', '光追'],
  },
  {
    id: 'gpu-rtx-5070-ti-16g', name: 'NVIDIA GeForce RTX 5070 Ti 16G', brand: 'NVIDIA', vendor: 'NVIDIA', price: 6299,
    ts: 27500, rt: 220, tdp: 300, psuMin: 750, length: 310, vram: 16, memType: 'GDDR7',
    upscaler: 'DLSS 4', upscaleTier: 'dlss', frameGen: true, integrated: false,
    tags: ['4K', '光追'],
  },
  {
    id: 'gpu-rx-7900-xtx-24g', name: 'AMD Radeon RX 7900 XTX 24G', brand: 'AMD', vendor: 'AMD', price: 6399,
    ts: 32200, rt: 162, tdp: 355, psuMin: 800, length: 287, vram: 24, memType: 'GDDR6',
    upscaler: 'FSR 3', upscaleTier: 'fsr3', frameGen: false, integrated: false,
    tags: ['4K', '旗舰'],
  },
  {
    id: 'gpu-rtx-5070-ti-super-24g', name: 'NVIDIA GeForce RTX 5070 Ti SUPER 24G', brand: 'NVIDIA', vendor: 'NVIDIA', price: 7299,
    ts: 30000, rt: 245, tdp: 320, psuMin: 800, length: 310, vram: 24, memType: 'GDDR7',
    upscaler: 'DLSS 4', upscaleTier: 'dlss', frameGen: true, integrated: false,
    tags: ['2026 新品', '4K'],
  },
  {
    id: 'gpu-rtx-4080-super-16g', name: 'NVIDIA GeForce RTX 4080 SUPER 16G', brand: 'NVIDIA', vendor: 'NVIDIA', price: 7499,
    ts: 31200, rt: 250, tdp: 320, psuMin: 850, length: 310, vram: 16, memType: 'GDDR6X',
    upscaler: 'DLSS 3', upscaleTier: 'dlss', frameGen: true, integrated: false,
    tags: ['4K', '旗舰'],
  },
  {
    id: 'gpu-rtx-5080-16g', name: 'NVIDIA GeForce RTX 5080 16G', brand: 'NVIDIA', vendor: 'NVIDIA', price: 8799,
    ts: 33800, rt: 270, tdp: 360, psuMin: 850, length: 330, vram: 16, memType: 'GDDR7',
    upscaler: 'DLSS 4', upscaleTier: 'dlss', frameGen: true, integrated: false,
    tags: ['4K', '旗舰'],
  },
  {
    id: 'gpu-rtx-5080-super-24g', name: 'NVIDIA GeForce RTX 5080 SUPER 24G', brand: 'NVIDIA', vendor: 'NVIDIA', price: 9999,
    ts: 36500, rt: 300, tdp: 380, psuMin: 850, length: 330, vram: 24, memType: 'GDDR7',
    upscaler: 'DLSS 4', upscaleTier: 'dlss', frameGen: true, integrated: false,
    tags: ['2026 新品', '4K'],
  },
  {
    id: 'gpu-rtx-4090-24g', name: 'NVIDIA GeForce RTX 4090 24G', brand: 'NVIDIA', vendor: 'NVIDIA', price: 14999,
    ts: 36800, rt: 330, tdp: 450, psuMin: 1000, length: 336, vram: 24, memType: 'GDDR6X',
    upscaler: 'DLSS 3', upscaleTier: 'dlss', frameGen: true, integrated: false,
    tags: ['24GB', '旗舰'],
  },
  {
    id: 'gpu-rtx-5090-32g', name: 'NVIDIA GeForce RTX 5090 32G', brand: 'NVIDIA', vendor: 'NVIDIA', price: 17999,
    ts: 49500, rt: 390, tdp: 575, psuMin: 1000, length: 340, vram: 32, memType: 'GDDR7',
    upscaler: 'DLSS 4', upscaleTier: 'dlss', frameGen: true, integrated: false,
    tags: ['4K', '旗舰'],
  },
  {
    id: 'gpu-rx-6750-gre-10g', name: 'AMD Radeon RX 6750 GRE 10G', brand: 'AMD', vendor: 'AMD', price: 1799,
    ts: 11200, rt: 40, tdp: 170, psuMin: 550, length: 260, vram: 10, memType: 'GDDR6',
    upscaler: 'FSR 3', upscaleTier: 'fsr3', frameGen: false, integrated: false,
    tags: ['中国特供', '1080P'],
  },
  {
    id: 'gpu-rx-6750-gre-12g', name: 'AMD Radeon RX 6750 GRE 12G', brand: 'AMD', vendor: 'AMD', price: 1999,
    ts: 12200, rt: 45, tdp: 230, psuMin: 650, length: 280, vram: 12, memType: 'GDDR6',
    upscaler: 'FSR 3', upscaleTier: 'fsr3', frameGen: false, integrated: false,
    tags: ['中国特供', '12GB'],
  },
  {
    id: 'gpu-rtx-3060-12g', name: 'NVIDIA GeForce RTX 3060 12G', brand: 'NVIDIA', vendor: 'NVIDIA', price: 1699,
    ts: 8900, rt: 50, tdp: 170, psuMin: 550, length: 245, vram: 12, memType: 'GDDR6',
    upscaler: 'DLSS 2', upscaleTier: 'fsr3', frameGen: false, integrated: false,
    tags: ['12GB', '高性价比'],
  },

  /* ---- 核显（虚拟型号） ---- */
  {
    id: 'gpu-igpu-vega6', name: 'Radeon Vega 6 核显', brand: 'AMD', vendor: 'AMD', price: 0,
    ts: 900, rt: 0, tdp: 0, psuMin: 0, length: 0, vram: 4, memType: '共享内存',
    upscaler: 'FSR 1', upscaleTier: 'igpu', frameGen: false, integrated: true,
    igpuFor: ['cpu-r5-5500gt'], tags: ['核显', '办公'],
  },
  {
    id: 'gpu-igpu-vega7', name: 'Radeon Vega 7 核显', brand: 'AMD', vendor: 'AMD', price: 0,
    ts: 1200, rt: 0, tdp: 0, psuMin: 0, length: 0, vram: 4, memType: '共享内存',
    upscaler: 'FSR 1', upscaleTier: 'igpu', frameGen: false, integrated: true,
    igpuFor: ['cpu-r5-5600g'], tags: ['核显', '办公'],
  },
  {
    id: 'gpu-igpu-vega8', name: 'Radeon Vega 8 核显', brand: 'AMD', vendor: 'AMD', price: 0,
    ts: 1600, rt: 0, tdp: 0, psuMin: 0, length: 0, vram: 4, memType: '共享内存',
    upscaler: 'FSR 1', upscaleTier: 'igpu', frameGen: false, integrated: true,
    igpuFor: ['cpu-r7-5700g'], tags: ['核显', '办公'],
  },
  {
    id: 'gpu-igpu-740m', name: 'Radeon 740M 核显', brand: 'AMD', vendor: 'AMD', price: 0,
    ts: 1700, rt: 0, tdp: 0, psuMin: 0, length: 0, vram: 4, memType: '共享内存',
    upscaler: 'FSR 1', upscaleTier: 'igpu', frameGen: false, integrated: true,
    igpuFor: ['cpu-r5-8500g'], tags: ['核显', '办公'],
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
  {
    id: 'gpu-igpu-radeon-basic', name: 'Radeon 基础亮机核显', brand: 'AMD', vendor: 'AMD', price: 0,
    ts: 300, rt: 0, tdp: 0, psuMin: 0, length: 0, vram: 2, memType: '共享内存',
    upscaler: '—', upscaleTier: 'igpu', frameGen: false, integrated: true,
    igpuFor: [
      'cpu-r5-7600', 'cpu-r5-7600x', 'cpu-r7-7700', 'cpu-r7-7800x3d', 'cpu-r9-7900x',
      'cpu-r9-7950x', 'cpu-r9-7950x3d', 'cpu-r5-9600x', 'cpu-r5-9600', 'cpu-r7-9700x', 'cpu-r7-9800x3d',
      'cpu-r9-9900x', 'cpu-r9-9900x3d', 'cpu-r9-9950x', 'cpu-r9-9950x3d',
    ], tags: ['亮机核显', '办公'],
  },
  {
    id: 'gpu-igpu-uhd730', name: 'Intel UHD Graphics 730 核显', brand: 'Intel', vendor: 'Intel', price: 0,
    ts: 800, rt: 0, tdp: 0, psuMin: 0, length: 0, vram: 4, memType: '共享内存',
    upscaler: 'XeSS', upscaleTier: 'igpu', frameGen: false, integrated: true,
    igpuFor: ['cpu-i3-12100', 'cpu-i5-12400', 'cpu-i5-13400', 'cpu-i5-14400'], tags: ['核显', '办公'],
  },
  {
    id: 'gpu-igpu-uhd770', name: 'Intel UHD Graphics 770 核显', brand: 'Intel', vendor: 'Intel', price: 0,
    ts: 1000, rt: 0, tdp: 0, psuMin: 0, length: 0, vram: 4, memType: '共享内存',
    upscaler: 'XeSS', upscaleTier: 'igpu', frameGen: false, integrated: true,
    igpuFor: ['cpu-i5-12600k', 'cpu-i5-13600k', 'cpu-i5-14500', 'cpu-i5-14600k', 'cpu-i7-14700k', 'cpu-i9-13900k', 'cpu-i9-14900k'], tags: ['核显', '办公'],
  },
  {
    id: 'gpu-igpu-arc', name: 'Intel Arc Graphics 核显', brand: 'Intel', vendor: 'Intel', price: 0,
    ts: 2400, rt: 0, tdp: 0, psuMin: 0, length: 0, vram: 4, memType: '共享内存',
    upscaler: 'XeSS', upscaleTier: 'igpu', frameGen: false, integrated: true,
    igpuFor: ['cpu-ultra5-235', 'cpu-ultra5-245k', 'cpu-ultra7-265k', 'cpu-ultra9-285k'], tags: ['核显', '办公'],
  },
];

/* ------------------------------------------------------------------ */
/* 内存                                                                */
/* ------------------------------------------------------------------ */

const rams = [
  /* ---- DDR4 ---- */
  {
    id: 'ram-kingston-16g-single-ddr4-3200', name: '金士顿 普条 16GB (16G×1) DDR4 3200', brand: '金士顿', price: 149,
    type: 'DDR4', capacity: 16, sticks: 1, speed: 3200, cl: 16, tags: ['DDR4', '单条'],
  },
  {
    id: 'ram-kingbank-16g-ddr4-3200', name: '金百达 普条 16GB (8G×2) DDR4 3200', brand: '金百达', price: 239,
    type: 'DDR4', capacity: 16, sticks: 2, speed: 3200, cl: 16, tags: ['DDR4', '16GB'],
  },
  {
    id: 'ram-kingston-16g-ddr4-3200', name: '金士顿 骇客神条 16GB (8G×2) DDR4 3200', brand: '金士顿', price: 259,
    type: 'DDR4', capacity: 16, sticks: 2, speed: 3200, cl: 16, tags: ['DDR4', '16GB'],
  },
  {
    id: 'ram-xpg-16g-ddr4-3600', name: '威刚 XPG 威龙 16GB (8G×2) DDR4 3600', brand: '威刚', price: 289,
    type: 'DDR4', capacity: 16, sticks: 2, speed: 3600, cl: 18, tags: ['DDR4', '高频'],
  },
  {
    id: 'ram-gloway-32g-ddr4-3600', name: '光威 天策 32GB (16G×2) DDR4 3600', brand: '光威', price: 389,
    type: 'DDR4', capacity: 32, sticks: 2, speed: 3600, cl: 18, tags: ['DDR4', '32GB'],
  },
  {
    id: 'ram-kingbank-32g-ddr4-3600', name: '金百达 银爵 32GB (16G×2) DDR4 3600', brand: '金百达', price: 399,
    type: 'DDR4', capacity: 32, sticks: 2, speed: 3600, cl: 18, tags: ['DDR4', '32GB'],
  },
  {
    id: 'ram-kingston-32g-ddr4-3600', name: '金士顿 骇客神条 32GB (16G×2) DDR4 3600', brand: '金士顿', price: 429,
    type: 'DDR4', capacity: 32, sticks: 2, speed: 3600, cl: 18, tags: ['DDR4', '32GB'],
  },
  {
    id: 'ram-gskill-32g-ddr4-3600-c16', name: '芝奇 皇家戟 32GB (16G×2) DDR4 3600 CL16', brand: '芝奇', price: 559,
    type: 'DDR4', capacity: 32, sticks: 2, speed: 3600, cl: 16, tags: ['DDR4', '低时序'],
  },

  /* ---- DDR5 ---- */
  {
    id: 'ram-crucial-16g-ddr5-5600', name: '英睿达 Pro 16GB (16G×1) DDR5 5600', brand: '英睿达', price: 329,
    type: 'DDR5', capacity: 16, sticks: 1, speed: 5600, cl: 46, tags: ['DDR5', '16GB'],
  },
  {
    id: 'ram-kingbank-16g-ddr5-6000', name: '金百达 银爵 16GB (8G×2) DDR5 6000', brand: '金百达', price: 399,
    type: 'DDR5', capacity: 16, sticks: 2, speed: 6000, cl: 36, tags: ['DDR5', '16GB'],
  },
  {
    id: 'ram-crucial-32g-ddr5-5600', name: '英睿达 Pro 32GB (16G×2) DDR5 5600', brand: '英睿达', price: 579,
    type: 'DDR5', capacity: 32, sticks: 2, speed: 5600, cl: 46, tags: ['DDR5', '32GB'],
  },
  {
    id: 'ram-kingston-32g-ddr5-6000-c36', name: '金士顿 骇客神条 32GB (16G×2) DDR5 6000 CL36', brand: '金士顿', price: 699,
    type: 'DDR5', capacity: 32, sticks: 2, speed: 6000, cl: 36, tags: ['DDR5', '32GB'],
  },
  {
    id: 'ram-kingbank-32g-ddr5-6000-c32', name: '金百达 银爵 32GB (16G×2) DDR5 6000 CL32', brand: '金百达', price: 749,
    type: 'DDR5', capacity: 32, sticks: 2, speed: 6000, cl: 32, tags: ['DDR5', '32GB', '低时序'],
  },
  {
    id: 'ram-gloway-32g-ddr5-6400', name: '光威 龙武 32GB (16G×2) DDR5 6400 CL32', brand: '光威', price: 799,
    type: 'DDR5', capacity: 32, sticks: 2, speed: 6400, cl: 32, tags: ['DDR5', '高频'],
  },
  {
    id: 'ram-gskill-32g-ddr5-6000-c30', name: '芝奇 焰锋戟 32GB (16G×2) DDR5 6000 CL30', brand: '芝奇', price: 849,
    type: 'DDR5', capacity: 32, sticks: 2, speed: 6000, cl: 30, tags: ['DDR5', '32GB', '低时序'],
  },
  {
    id: 'ram-predator-32g-ddr5-6000-c30', name: '宏碁掠夺者 Vesta II 32GB (16G×2) DDR5 6000 CL30', brand: '宏碁掠夺者', price: 869,
    type: 'DDR5', capacity: 32, sticks: 2, speed: 6000, cl: 30, tags: ['DDR5', '灯条'],
  },
  {
    id: 'ram-team-32g-ddr5-6400-c32', name: '十铨 T-CREATE 32GB (16G×2) DDR5 6400 CL32', brand: '十铨', price: 929,
    type: 'DDR5', capacity: 32, sticks: 2, speed: 6400, cl: 32, tags: ['DDR5', '32GB', '高频'],
  },
  {
    id: 'ram-corsair-48g-ddr5-6000-c30', name: '海盗船 复仇者 48GB (24G×2) DDR5 6000 CL30', brand: '海盗船', price: 1299,
    type: 'DDR5', capacity: 48, sticks: 2, speed: 6000, cl: 30, tags: ['DDR5', '48GB'],
  },
  {
    id: 'ram-kingbank-64g-ddr5-6000-c32', name: '金百达 银爵 64GB (32G×2) DDR5 6000 CL32', brand: '金百达', price: 1399,
    type: 'DDR5', capacity: 64, sticks: 2, speed: 6000, cl: 32, tags: ['DDR5', '64GB'],
  },
  {
    id: 'ram-gskill-64g-ddr5-6000-c30', name: '芝奇 焰锋戟 64GB (32G×2) DDR5 6000 CL30', brand: '芝奇', price: 1599,
    type: 'DDR5', capacity: 64, sticks: 2, speed: 6000, cl: 30, tags: ['DDR5', '64GB'],
  },

  /* ---- 一二三线品牌补充 ---- */
  {
    id: 'ram-tigo-16g-ddr4-3200', name: '金泰克 战虎 16GB (8G×2) DDR4 3200', brand: '金泰克', price: 219,
    type: 'DDR4', capacity: 16, sticks: 2, speed: 3200, cl: 16, tags: ['DDR4', '入门'],
  },
  {
    id: 'ram-netac-16g-ddr4-3200', name: '朗科 越影 16GB (8G×2) DDR4 3200', brand: '朗科', price: 229,
    type: 'DDR4', capacity: 16, sticks: 2, speed: 3200, cl: 16, tags: ['DDR4', '入门'],
  },
  {
    id: 'ram-lexar-16g-ddr4-3600', name: '雷克沙 冥王之刃 16GB (8G×2) DDR4 3600', brand: '雷克沙', price: 249,
    type: 'DDR4', capacity: 16, sticks: 2, speed: 3600, cl: 18, tags: ['DDR4', '16GB'],
  },
  {
    id: 'ram-klevv-16g-ddr4-3600', name: '科赋 雷霆 16GB (8G×2) DDR4 3600', brand: '科赋', price: 259,
    type: 'DDR4', capacity: 16, sticks: 2, speed: 3600, cl: 18, tags: ['DDR4', '16GB'],
  },
  {
    id: 'ram-teclast-32g-ddr4-3600', name: '台电 腾龙 32GB (16G×2) DDR4 3600', brand: '台电', price: 369,
    type: 'DDR4', capacity: 32, sticks: 2, speed: 3600, cl: 18, tags: ['DDR4', '32GB'],
  },
  {
    id: 'ram-asgard-32g-ddr4-3600', name: '阿斯加特 洛基 32GB (16G×2) DDR4 3600', brand: '阿斯加特', price: 419,
    type: 'DDR4', capacity: 32, sticks: 2, speed: 3600, cl: 18, tags: ['DDR4', '32GB'],
  },
  {
    id: 'ram-corsair-32g-ddr4-3600', name: '海盗船 复仇者 32GB (16G×2) DDR4 3600', brand: '海盗船', price: 519,
    type: 'DDR4', capacity: 32, sticks: 2, speed: 3600, cl: 18, tags: ['DDR4', '32GB'],
  },
  {
    id: 'ram-galaxy-16g-ddr5-6000', name: '影驰 金属大师 16GB (8G×2) DDR5 6000', brand: '影驰', price: 429,
    type: 'DDR5', capacity: 16, sticks: 2, speed: 6000, cl: 36, tags: ['DDR5', '16GB'],
  },
  {
    id: 'ram-tigo-32g-ddr5-6000', name: '金泰克 速虎 32GB (16G×2) DDR5 6000 CL32', brand: '金泰克', price: 649,
    type: 'DDR5', capacity: 32, sticks: 2, speed: 6000, cl: 32, tags: ['DDR5', '高性价比'],
  },
  {
    id: 'ram-netac-32g-ddr5-6000', name: '朗科 绝影 32GB (16G×2) DDR5 6000 CL32', brand: '朗科', price: 679,
    type: 'DDR5', capacity: 32, sticks: 2, speed: 6000, cl: 32, tags: ['DDR5', '高性价比'],
  },
  {
    id: 'ram-klevv-boltv-32g-ddr5-6000', name: '科赋 雷霆 BOLT V 32GB (16G×2) DDR5 6000 CL30', brand: '科赋', price: 829,
    type: 'DDR5', capacity: 32, sticks: 2, speed: 6000, cl: 30, tags: ['DDR5', '低时序'],
  },
  {
    id: 'ram-lexar-ares-32g-ddr5-6400', name: '雷克沙 Ares 战神 32GB (16G×2) DDR5 6400 CL32', brand: '雷克沙', price: 829,
    type: 'DDR5', capacity: 32, sticks: 2, speed: 6400, cl: 32, tags: ['DDR5', '高频'],
  },
  {
    id: 'ram-galaxy-32g-ddr5-6400', name: '影驰 星曜 32GB (16G×2) DDR5 6400 CL32', brand: '影驰', price: 849,
    type: 'DDR5', capacity: 32, sticks: 2, speed: 6400, cl: 32, tags: ['DDR5', '灯条'],
  },
  {
    id: 'ram-klevv-crasv-32g-ddr5-6000', name: '科赋 CRAS V 32GB (16G×2) DDR5 6000 CL30', brand: '科赋', price: 899,
    type: 'DDR5', capacity: 32, sticks: 2, speed: 6000, cl: 30, tags: ['DDR5', '灯条'],
  },
  {
    id: 'ram-asgard-bolachii-32g-ddr5-6000', name: '阿斯加特 博拉琪 II 32GB (16G×2) DDR5 6000 CL30', brand: '阿斯加特', price: 899,
    type: 'DDR5', capacity: 32, sticks: 2, speed: 6000, cl: 30, tags: ['DDR5', '灯条'],
  },
  {
    id: 'ram-asgard-valkyrie-32g-ddr5-6400', name: '阿斯加特 女武神 32GB (16G×2) DDR5 6400 CL32', brand: '阿斯加特', price: 949,
    type: 'DDR5', capacity: 32, sticks: 2, speed: 6400, cl: 32, tags: ['DDR5', '高频'],
  },
  {
    id: 'ram-sk-hynix-32g-ddr5-5600', name: 'SK海力士 普条 32GB (16G×2) DDR5 5600', brand: 'SK海力士', price: 539,
    type: 'DDR5', capacity: 32, sticks: 2, speed: 5600, cl: 46, tags: ['DDR5', '原厂颗粒'],
  },
  {
    id: 'ram-samsung-32g-ddr5-5600', name: '三星 普条 32GB (16G×2) DDR5 5600', brand: '三星', price: 549,
    type: 'DDR5', capacity: 32, sticks: 2, speed: 5600, cl: 46, tags: ['DDR5', '原厂颗粒'],
  },
  {
    id: 'ram-apacer-32g-ddr5-6000', name: '宇瞻 暗黑女神 32GB (16G×2) DDR5 6000 CL30', brand: '宇瞻', price: 799,
    type: 'DDR5', capacity: 32, sticks: 2, speed: 6000, cl: 30, tags: ['DDR5', '灯条'],
  },
];

/* ------------------------------------------------------------------ */
/* 固态硬盘                                                            */
/* ------------------------------------------------------------------ */

const ssds = [
  {
    id: 'ssd-kingston-nv3-500g', name: '金士顿 NV3 500GB', brand: '金士顿', price: 239,
    capacity: 500, capacityLabel: '500GB', iface: 'PCIe 4.0', read: 5000, write: 3000,
    tbw: 160, nand: 'QLC', score: 32, tags: ['入门', '500GB'],
  },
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
    id: 'ssd-lexar-nm790-1tb', name: '雷克沙 NM790 1TB', brand: '雷克沙', price: 459,
    capacity: 1000, capacityLabel: '1TB', iface: 'PCIe 4.0', read: 7400, write: 6500,
    tbw: 1000, nand: 'TLC', score: 80, tags: ['1TB', '无缓旗舰'],
  },
  {
    id: 'ssd-kioxia-g3-1tb', name: '铠侠 EXCERIA PLUS G3 1TB', brand: '铠侠', price: 489,
    capacity: 1000, capacityLabel: '1TB', iface: 'PCIe 4.0', read: 5000, write: 3900,
    tbw: 600, nand: 'TLC', score: 77, tags: ['1TB', '原厂颗粒'],
  },
  {
    id: 'ssd-wd-sn770-1tb', name: '西部数据 SN770 1TB', brand: '西部数据', price: 519,
    capacity: 1000, capacityLabel: '1TB', iface: 'PCIe 4.0', read: 5150, write: 4900,
    tbw: 600, nand: 'TLC', score: 77, tags: ['1TB', '游戏'],
  },
  {
    id: 'ssd-zhitai-tiplus7100-1tb', name: '致态 TiPlus7100 1TB', brand: '致态', price: 529,
    capacity: 1000, capacityLabel: '1TB', iface: 'PCIe 4.0', read: 7000, write: 6000,
    tbw: 600, nand: 'TLC', score: 82, tags: ['1TB', '甜点'],
  },
  {
    id: 'ssd-predator-gm7000-1tb', name: '宏碁掠夺者 GM7000 1TB', brand: '宏碁掠夺者', price: 529,
    capacity: 1000, capacityLabel: '1TB', iface: 'PCIe 4.0', read: 7400, write: 6700,
    tbw: 600, nand: 'TLC', score: 82, tags: ['1TB', '有缓'],
  },
  {
    id: 'ssd-samsung-990-evo-plus-1tb', name: '三星 990 EVO Plus 1TB', brand: '三星', price: 549,
    capacity: 1000, capacityLabel: '1TB', iface: 'PCIe 4.0', read: 7150, write: 6300,
    tbw: 600, nand: 'TLC', score: 80, tags: ['1TB', '低功耗'],
  },
  {
    id: 'ssd-kingston-kc3000-1tb', name: '金士顿 KC3000 1TB', brand: '金士顿', price: 569,
    capacity: 1000, capacityLabel: '1TB', iface: 'PCIe 4.0', read: 7000, write: 6000,
    tbw: 800, nand: 'TLC', score: 82, tags: ['1TB', '稳定'],
  },
  {
    id: 'ssd-wd-sn850x-1tb', name: '西部数据 WD_BLACK SN850X 1TB', brand: '西部数据', price: 599,
    capacity: 1000, capacityLabel: '1TB', iface: 'PCIe 4.0', read: 7300, write: 6300,
    tbw: 600, nand: 'TLC', score: 84, tags: ['1TB', '游戏'],
  },
  {
    id: 'ssd-aigo-p7000z-2tb', name: '爱国者 P7000Z 2TB', brand: '爱国者', price: 699,
    capacity: 2000, capacityLabel: '2TB', iface: 'PCIe 4.0', read: 7300, write: 6500,
    tbw: 1200, nand: 'TLC', score: 80, tags: ['2TB', '性价比'],
  },
  {
    id: 'ssd-zhitai-ti600-2tb', name: '致态 Ti600 2TB', brand: '致态', price: 749,
    capacity: 2000, capacityLabel: '2TB', iface: 'PCIe 4.0', read: 7000, write: 6000,
    tbw: 800, nand: 'QLC', score: 70, tags: ['2TB', '高性价比'],
  },
  {
    id: 'ssd-lexar-nm790-2tb', name: '雷克沙 NM790 2TB', brand: '雷克沙', price: 799,
    capacity: 2000, capacityLabel: '2TB', iface: 'PCIe 4.0', read: 7400, write: 6500,
    tbw: 2000, nand: 'TLC', score: 88, tags: ['2TB', '高性价比'],
  },
  {
    id: 'ssd-zhitai-tiplus7100-2tb', name: '致态 TiPlus7100 2TB', brand: '致态', price: 899,
    capacity: 2000, capacityLabel: '2TB', iface: 'PCIe 4.0', read: 7000, write: 6000,
    tbw: 1200, nand: 'TLC', score: 92, tags: ['2TB', '甜点'],
  },
  {
    id: 'ssd-predator-gm7000-2tb', name: '宏碁掠夺者 GM7000 2TB', brand: '宏碁掠夺者', price: 899,
    capacity: 2000, capacityLabel: '2TB', iface: 'PCIe 4.0', read: 7400, write: 6700,
    tbw: 1200, nand: 'TLC', score: 89, tags: ['2TB', '有缓'],
  },
  {
    id: 'ssd-kioxia-g3-2tb', name: '铠侠 EXCERIA PLUS G3 2TB', brand: '铠侠', price: 899,
    capacity: 2000, capacityLabel: '2TB', iface: 'PCIe 4.0', read: 5000, write: 3900,
    tbw: 1200, nand: 'TLC', score: 84, tags: ['2TB', '原厂颗粒'],
  },
  {
    id: 'ssd-samsung-990-pro-2tb', name: '三星 990 PRO 2TB', brand: '三星', price: 1099,
    capacity: 2000, capacityLabel: '2TB', iface: 'PCIe 4.0', read: 7450, write: 6900,
    tbw: 1200, nand: 'TLC', score: 95, tags: ['2TB', '旗舰'],
  },
  {
    id: 'ssd-wd-sn850x-2tb', name: '西部数据 WD_BLACK SN850X 2TB', brand: '西部数据', price: 1099,
    capacity: 2000, capacityLabel: '2TB', iface: 'PCIe 4.0', read: 7300, write: 6600,
    tbw: 1200, nand: 'TLC', score: 94, tags: ['2TB', '旗舰'],
  },
  {
    id: 'ssd-zhitai-tipro9000-2tb', name: '致态 TiPro9000 2TB', brand: '致态', price: 1399,
    capacity: 2000, capacityLabel: '2TB', iface: 'PCIe 5.0', read: 14000, write: 13000,
    tbw: 1200, nand: 'TLC', score: 100, tags: ['2TB', 'PCIe 5.0'],
  },
  {
    id: 'ssd-samsung-9100-pro-2tb', name: '三星 9100 PRO 2TB', brand: '三星', price: 1799,
    capacity: 2000, capacityLabel: '2TB', iface: 'PCIe 5.0', read: 14800, write: 13400,
    tbw: 1200, nand: 'TLC', score: 100, tags: ['2TB', 'PCIe 5.0'],
  },
  {
    id: 'ssd-wd-sn850x-4tb', name: '西部数据 WD_BLACK SN850X 4TB', brand: '西部数据', price: 1999,
    capacity: 4000, capacityLabel: '4TB', iface: 'PCIe 4.0', read: 7300, write: 6600,
    tbw: 2400, nand: 'TLC', score: 96, tags: ['4TB', '旗舰'],
  },
  {
    id: 'ssd-zhitai-tipro9000-4tb', name: '致态 TiPro9000 4TB', brand: '致态', price: 2899,
    capacity: 4000, capacityLabel: '4TB', iface: 'PCIe 5.0', read: 14000, write: 13000,
    tbw: 2400, nand: 'TLC', score: 100, tags: ['4TB', 'PCIe 5.0'],
  },

  /* ---- 一二三线品牌补充 ---- */
  {
    id: 'ssd-teclast-tp2000-1tb', name: '台电 腾龙 1TB', brand: '台电', price: 429,
    capacity: 1000, capacityLabel: '1TB', iface: 'PCIe 4.0', read: 7000, write: 5500,
    tbw: 600, nand: 'TLC', score: 76, tags: ['1TB', '入门'],
  },
  {
    id: 'ssd-crucial-p310-1tb', name: '英睿达 P310 1TB', brand: '英睿达', price: 469,
    capacity: 1000, capacityLabel: '1TB', iface: 'PCIe 4.0', read: 7100, write: 6000,
    tbw: 600, nand: 'TLC', score: 79, tags: ['1TB', '原厂颗粒'],
  },
  {
    id: 'ssd-hikvision-c4000-1tb', name: '海康威视 C4000 1TB', brand: '海康威视', price: 469,
    capacity: 1000, capacityLabel: '1TB', iface: 'PCIe 4.0', read: 7000, write: 6000,
    tbw: 600, nand: 'TLC', score: 79, tags: ['1TB', '安防大厂'],
  },
  {
    id: 'ssd-hp-fx900-plus-1tb', name: '惠普 FX900 Plus 1TB', brand: '惠普', price: 499,
    capacity: 1000, capacityLabel: '1TB', iface: 'PCIe 4.0', read: 7000, write: 6000,
    tbw: 600, nand: 'TLC', score: 80, tags: ['1TB', '高性价比'],
  },
  {
    id: 'ssd-xpg-s70-blade-1tb', name: '威刚 XPG 翼龙 S70 Blade 1TB', brand: '威刚', price: 549,
    capacity: 1000, capacityLabel: '1TB', iface: 'PCIe 4.0', read: 7400, write: 5500,
    tbw: 740, nand: 'TLC', score: 83, tags: ['1TB', '带缓存'],
  },
  {
    id: 'ssd-sandisk-extreme-pro-1tb', name: '闪迪 至尊超极速 1TB', brand: '闪迪', price: 599,
    capacity: 1000, capacityLabel: '1TB', iface: 'PCIe 4.0', read: 7300, write: 6300,
    tbw: 600, nand: 'TLC', score: 85, tags: ['1TB', '旗舰'],
  },
  {
    id: 'ssd-crucial-p310-2tb', name: '英睿达 P310 2TB', brand: '英睿达', price: 849,
    capacity: 2000, capacityLabel: '2TB', iface: 'PCIe 4.0', read: 7400, write: 6600,
    tbw: 1200, nand: 'TLC', score: 87, tags: ['2TB', '原厂颗粒'],
  },
  {
    id: 'ssd-hikvision-c4000-2tb', name: '海康威视 C4000 2TB', brand: '海康威视', price: 849,
    capacity: 2000, capacityLabel: '2TB', iface: 'PCIe 4.0', read: 7100, write: 6400,
    tbw: 1200, nand: 'TLC', score: 86, tags: ['2TB', '安防大厂'],
  },
  {
    id: 'ssd-hp-fx900-plus-2tb', name: '惠普 FX900 Plus 2TB', brand: '惠普', price: 899,
    capacity: 2000, capacityLabel: '2TB', iface: 'PCIe 4.0', read: 7100, write: 6300,
    tbw: 1200, nand: 'TLC', score: 86, tags: ['2TB', '高性价比'],
  },
  {
    id: 'ssd-xpg-s70-blade-2tb', name: '威刚 XPG 翼龙 S70 Blade 2TB', brand: '威刚', price: 949,
    capacity: 2000, capacityLabel: '2TB', iface: 'PCIe 4.0', read: 7400, write: 6800,
    tbw: 1480, nand: 'TLC', score: 91, tags: ['2TB', '带缓存'],
  },
  {
    id: 'ssd-sandisk-extreme-pro-2tb', name: '闪迪 至尊超极速 2TB', brand: '闪迪', price: 1099,
    capacity: 2000, capacityLabel: '2TB', iface: 'PCIe 4.0', read: 7300, write: 6600,
    tbw: 1200, nand: 'TLC', score: 93, tags: ['2TB', '旗舰'],
  },
  {
    id: 'ssd-seagate-firecuda-530-2tb', name: '希捷 酷玩 530 2TB', brand: '希捷', price: 1199,
    capacity: 2000, capacityLabel: '2TB', iface: 'PCIe 4.0', read: 7300, write: 6900,
    tbw: 1275, nand: 'TLC', score: 93, tags: ['2TB', '游戏旗舰'],
  },
  {
    id: 'ssd-corsair-mp600-pro-nh-2tb', name: '海盗船 MP600 PRO NH 2TB', brand: '海盗船', price: 1199,
    capacity: 2000, capacityLabel: '2TB', iface: 'PCIe 4.0', read: 7000, write: 6500,
    tbw: 1400, nand: 'TLC', score: 89, tags: ['2TB', '电竞'],
  },
  {
    id: 'ssd-gloway-yi-2tb', name: '光威 弈 2TB', brand: '光威', price: 699,
    capacity: 2000, capacityLabel: '2TB', iface: 'PCIe 4.0', read: 7100, write: 6500,
    tbw: 1200, nand: 'TLC', score: 82, tags: ['2TB', '高性价比'],
  },
  {
    id: 'ssd-fanxiang-s790-2tb', name: '梵想 S790 2TB', brand: '梵想', price: 699,
    capacity: 2000, capacityLabel: '2TB', iface: 'PCIe 4.0', read: 7450, write: 6500,
    tbw: 1200, nand: 'TLC', score: 84, tags: ['2TB', '高性价比'],
  },
  {
    id: 'ssd-kingbank-kp260-plus-2tb', name: '金百达 KP260 Plus 2TB', brand: '金百达', price: 729,
    capacity: 2000, capacityLabel: '2TB', iface: 'PCIe 4.0', read: 7000, write: 6500,
    tbw: 1200, nand: 'TLC', score: 83, tags: ['2TB', '高性价比'],
  },
  {
    id: 'ssd-dahua-c900-plus-2tb', name: '大华 C900 Plus 2TB', brand: '大华', price: 769,
    capacity: 2000, capacityLabel: '2TB', iface: 'PCIe 4.0', read: 7000, write: 6300,
    tbw: 1200, nand: 'TLC', score: 82, tags: ['2TB', '高性价比'],
  },
  {
    id: 'ssd-netac-nv7000-2tb', name: '朗科 NV7000 2TB', brand: '朗科', price: 799,
    capacity: 2000, capacityLabel: '2TB', iface: 'PCIe 4.0', read: 7400, write: 6700,
    tbw: 1200, nand: 'TLC', score: 87, tags: ['2TB', '带缓存'],
  },
  {
    id: 'ssd-crucial-t705-2tb', name: '英睿达 T705 2TB', brand: '英睿达', price: 1699,
    capacity: 2000, capacityLabel: '2TB', iface: 'PCIe 5.0', read: 14500, write: 12700,
    tbw: 1200, nand: 'TLC', score: 99, tags: ['2TB', 'PCIe 5.0'],
  },
  {
    id: 'ssd-colorful-cn700-2tb', name: '七彩虹 CN700 2TB', brand: '七彩虹', price: 699,
    capacity: 2000, capacityLabel: '2TB', iface: 'PCIe 4.0', read: 7000, write: 6500,
    tbw: 1200, nand: 'TLC', score: 82, tags: ['2TB', '高性价比'],
  },
  {
    id: 'ssd-lenovo-save-2tb', name: '联想 拯救者 2TB', brand: '联想', price: 799,
    capacity: 2000, capacityLabel: '2TB', iface: 'PCIe 4.0', read: 7300, write: 6500,
    tbw: 1280, nand: 'TLC', score: 85, tags: ['2TB', '整机大厂'],
  },
  {
    id: 'ssd-gigabyte-aorus-gen4-2tb', name: '技嘉 AORUS Gen4 7000s 2TB', brand: '技嘉', price: 1099,
    capacity: 2000, capacityLabel: '2TB', iface: 'PCIe 4.0', read: 7000, write: 6850,
    tbw: 1400, nand: 'TLC', score: 90, tags: ['2TB', '带缓存'],
  },
  {
    id: 'ssd-solidigm-p44-pro-2tb', name: 'Solidigm P44 Pro 2TB', brand: 'Solidigm', price: 1199,
    capacity: 2000, capacityLabel: '2TB', iface: 'PCIe 4.0', read: 7000, write: 6500,
    tbw: 1200, nand: 'TLC', score: 93, tags: ['2TB', '旗舰'],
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
    id: 'psu-greatwall-550w', name: '长城 额定550W 铜牌直出', brand: '长城', price: 279,
    wattage: 550, efficiency: '80PLUS 铜牌', atx3: false, modular: '直出', warranty: '3年',
    tags: ['入门', '550W'],
  },
  {
    id: 'psu-huntkey-wd600k', name: '航嘉 WD600K 600W 金牌直出', brand: '航嘉', price: 359,
    wattage: 600, efficiency: '80PLUS 金牌', atx3: false, modular: '直出', warranty: '5年',
    tags: ['600W', '金牌'],
  },
  {
    id: 'psu-sama-650w', name: '先马 黑钻 650W 金牌全模组', brand: '先马', price: 399,
    wattage: 650, efficiency: '80PLUS 金牌', atx3: false, modular: '全模组', warranty: '5年',
    tags: ['650W', '金牌'],
  },
  {
    id: 'psu-segotep-gm650w', name: '鑫谷 GM650W 冰山版 金牌全模组', brand: '鑫谷', price: 439,
    wattage: 650, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '5年',
    tags: ['650W', 'ATX 3.0'],
  },
  {
    id: 'psu-thermalright-tg750', name: '利民 TG750 金牌全模组', brand: '利民', price: 469,
    wattage: 750, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '5年',
    tags: ['750W', 'ATX 3.1'],
  },
  {
    id: 'psu-sama-750w', name: '先马 黑钻 750W 金牌全模组', brand: '先马', price: 499,
    wattage: 750, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '5年',
    tags: ['750W', 'ATX 3.1'],
  },
  {
    id: 'psu-coolermaster-gx3-650', name: '酷冷至尊 GX III GOLD 650W', brand: '酷冷至尊', price: 549,
    wattage: 650, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '10年',
    tags: ['650W', 'ATX 3.1'],
  },
  {
    id: 'psu-msi-a750gl', name: '微星 MAG A750GL PCIE5', brand: '微星', price: 569,
    wattage: 750, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '10年',
    tags: ['750W', 'ATX 3.1'],
  },
  {
    id: 'psu-delta-mx750', name: '台达 MX750 金牌全模组', brand: '台达', price: 599,
    wattage: 750, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '7年',
    tags: ['750W', 'ATX 3.1'],
  },
  {
    id: 'psu-greatwall-gx850', name: '长城 猎金部落 GX850 金牌全模组', brand: '长城', price: 699,
    wattage: 850, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '7年',
    tags: ['850W', 'ATX 3.1'],
  },
  {
    id: 'psu-msi-a850gl', name: '微星 MAG A850GL PCIE5', brand: '微星', price: 749,
    wattage: 850, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '10年',
    tags: ['850W', 'ATX 3.1'],
  },
  {
    id: 'psu-phanteks-amp-gh-850', name: '追风者 AMP GH 850W 金牌全模组', brand: '追风者', price: 799,
    wattage: 850, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '10年',
    tags: ['850W', 'ATX 3.1'],
  },
  {
    id: 'psu-superflower-850w', name: '振华 LEADEX VII 850W', brand: '振华', price: 799,
    wattage: 850, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '10年',
    tags: ['850W', 'ATX 3.1'],
  },
  {
    id: 'psu-seasonic-gx850', name: '海韵 FOCUS GX-850 ATX3.1', brand: '海韵', price: 899,
    wattage: 850, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '10年',
    tags: ['850W', 'ATX 3.1'],
  },
  {
    id: 'psu-superflower-1000w', name: '振华 LEADEX VII 1000W', brand: '振华', price: 1099,
    wattage: 1000, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '10年',
    tags: ['1000W', 'ATX 3.1'],
  },
  {
    id: 'psu-corsair-rm1000e', name: '海盗船 RM1000e 1000W', brand: '海盗船', price: 1099,
    wattage: 1000, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '7年',
    tags: ['1000W', 'ATX 3.1'],
  },
  {
    id: 'psu-seasonic-vertex-1000', name: '海韵 VERTEX GX-1000', brand: '海韵', price: 1299,
    wattage: 1000, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '10年',
    tags: ['1000W', 'ATX 3.1'],
  },
  {
    id: 'psu-seasonic-1200w', name: '海韵 FOCUS GX-1200 1200W', brand: '海韵', price: 1499,
    wattage: 1200, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '10年',
    tags: ['1200W', 'ATX 3.1'],
  },
  {
    id: 'psu-corsair-rm1200x', name: '海盗船 RM1200x SHIFT', brand: '海盗船', price: 1599,
    wattage: 1200, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '10年',
    tags: ['1200W', 'ATX 3.1'],
  },
  {
    id: 'psu-superflower-1300w', name: '振华 LEADEX VII 1300W', brand: '振华', price: 1799,
    wattage: 1300, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '10年',
    tags: ['1300W', 'ATX 3.1'],
  },

  /* ---- 一二三线品牌补充 ---- */
  {
    id: 'psu-goldenfield-gp700g', name: '金河田 龙霸 700W 金牌直出', brand: '金河田', price: 329,
    wattage: 700, efficiency: '80PLUS 金牌', atx3: false, modular: '直出', warranty: '3年',
    tags: ['700W', '入门'],
  },
  {
    id: 'psu-aigo-es750', name: '爱国者 ES750 金牌全模组', brand: '爱国者', price: 459,
    wattage: 750, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '5年',
    tags: ['750W', 'ATX 3.1'],
  },
  {
    id: 'psu-antec-ne650-gold', name: '安钛克 NE650 金牌全模组', brand: '安钛克', price: 499,
    wattage: 650, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '7年',
    tags: ['650W', 'ATX 3.1'],
  },
  {
    id: 'psu-fsp-vita-gm-650', name: '全汉 VITA GM 650W 金牌全模组', brand: '全汉', price: 529,
    wattage: 650, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '5年',
    tags: ['650W', 'ATX 3.1'],
  },
  {
    id: 'psu-thermaltake-gf1-650', name: '曜越 Toughpower GF1 650W 金牌全模组', brand: '曜越', price: 569,
    wattage: 650, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '10年',
    tags: ['650W', 'ATX 3.1'],
  },
  {
    id: 'psu-xpg-core-reactor-750', name: '威刚 XPG 魔核 750W 金牌全模组', brand: '威刚', price: 599,
    wattage: 750, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '7年',
    tags: ['750W', 'ATX 3.1'],
  },
  {
    id: 'psu-cougar-gx800', name: '骨伽 GX800 金牌全模组', brand: '骨伽', price: 649,
    wattage: 800, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '7年',
    tags: ['800W', 'ATX 3.1'],
  },
  {
    id: 'psu-asus-tuf-750w', name: '华硕 TUF GAMING 750W 金牌全模组', brand: '华硕', price: 699,
    wattage: 750, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '10年',
    tags: ['750W', 'TUF'],
  },
  {
    id: 'psu-gigabyte-ud850gm', name: '技嘉 UD850GM 850W 金牌全模组', brand: '技嘉', price: 699,
    wattage: 850, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '5年',
    tags: ['850W', 'ATX 3.1'],
  },
  {
    id: 'psu-goldenfield-gx1050', name: '金河田 龙霸 1050W 金牌全模组', brand: '金河田', price: 799,
    wattage: 1050, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '5年',
    tags: ['1050W', 'ATX 3.1'],
  },
  {
    id: 'psu-bequiet-pure-power-12m-750', name: 'be quiet! Pure Power 12 M 750W', brand: '德商必酷', price: 799,
    wattage: 750, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '10年',
    tags: ['750W', '静音'],
  },
  {
    id: 'psu-silverstone-da850-gold', name: '银欣 DA850-G 金牌全模组', brand: '银欣', price: 799,
    wattage: 850, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '5年',
    tags: ['850W', 'ATX 3.1'],
  },
  {
    id: 'psu-thermaltake-gf3-850', name: '曜越 Toughpower GF3 850W 金牌全模组', brand: '曜越', price: 849,
    wattage: 850, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '10年',
    tags: ['850W', 'ATX 3.1'],
  },
  {
    id: 'psu-antec-hcg850-gold', name: '安钛克 HCG850 金牌全模组', brand: '安钛克', price: 899,
    wattage: 850, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '10年',
    tags: ['850W', 'ATX 3.1'],
  },
  {
    id: 'psu-fsp-hydro-g-pro-850', name: '全汉 Hydro G PRO 850W 金牌全模组', brand: '全汉', price: 899,
    wattage: 850, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '10年',
    tags: ['850W', 'ATX 3.1'],
  },
  {
    id: 'psu-fsp-cannon-pro-1000', name: '全汉 Cannon Pro 1000W 金牌全模组', brand: '全汉', price: 1199,
    wattage: 1000, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '10年',
    tags: ['1000W', 'ATX 3.1'],
  },
  {
    id: 'psu-asus-rog-strix-1000w', name: '华硕 ROG STRIX 1000W 金牌全模组', brand: '华硕', price: 1399,
    wattage: 1000, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '10年',
    tags: ['1000W', 'ROG'],
  },
  {
    id: 'psu-antec-signature-1000', name: '安钛克 Signature 1000W 白金全模组', brand: '安钛克', price: 1499,
    wattage: 1000, efficiency: '80PLUS 白金', atx3: true, modular: '全模组', warranty: '10年',
    tags: ['1000W', '白金'],
  },
  {
    id: 'psu-bequiet-straight-power-12-1000', name: 'be quiet! Straight Power 12 1000W', brand: '德商必酷', price: 1499,
    wattage: 1000, efficiency: '80PLUS 白金', atx3: true, modular: '全模组', warranty: '10年',
    tags: ['1000W', '静音'],
  },
  {
    id: 'psu-gigabyte-aorus-p1200w', name: '技嘉 AORUS P1200W 白金全模组', brand: '技嘉', price: 1699,
    wattage: 1200, efficiency: '80PLUS 白金', atx3: true, modular: '全模组', warranty: '10年',
    tags: ['1200W', '旗舰'],
  },
  {
    id: 'psu-deepcool-pq850g', name: '九州风神 PQ850G 850W 金牌全模组', brand: '九州风神', price: 799,
    wattage: 850, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '10年',
    tags: ['850W', 'ATX 3.1'],
  },
  {
    id: 'psu-nzxt-c850-gold', name: '恩杰 C850 Gold 850W 金牌全模组', brand: '恩杰', price: 899,
    wattage: 850, efficiency: '80PLUS 金牌', atx3: true, modular: '全模组', warranty: '10年',
    tags: ['850W', 'ATX 3.1'],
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
    id: 'cooler-thermalright-ba120', name: '利民 BA120', brand: '利民', price: 99,
    type: '单塔风冷', height: 154, radiator: 0, tdp: 180, noise: 31, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['6热管', '高性价比'],
  },
  {
    id: 'cooler-deepcool-ak400', name: '九州风神 AK400 冰立方', brand: '九州风神', price: 109,
    type: '单塔风冷', height: 155, radiator: 0, tdp: 150, noise: 30, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['4热管', '静音'],
  },
  {
    id: 'cooler-thermalright-pa120-se', name: '利民 PA120 SE', brand: '利民', price: 139,
    type: '双塔风冷', height: 155, radiator: 0, tdp: 245, noise: 33, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['6热管', '甜点'],
  },
  {
    id: 'cooler-thermalright-ps120-se', name: '利民 PS120 SE', brand: '利民', price: 179,
    type: '双塔风冷', height: 157, radiator: 0, tdp: 265, noise: 33, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['7热管', '双塔'],
  },
  {
    id: 'cooler-thermalright-pa140-se', name: '利民 PA140 SE', brand: '利民', price: 199,
    type: '双塔风冷', height: 160, radiator: 0, tdp: 280, noise: 33, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['双塔', '140mm'],
  },
  {
    id: 'cooler-deepcool-ag620', name: '九州风神 AG620 大霜塔', brand: '九州风神', price: 229,
    type: '双塔风冷', height: 157, radiator: 0, tdp: 240, noise: 32.5, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['双塔', '静音'],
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
    id: 'cooler-noctua-nhu12s-redux', name: '猫头鹰 NH-U12S redux', brand: '猫头鹰', price: 349,
    type: '单塔风冷', height: 158, radiator: 0, tdp: 180, noise: 31, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['猫头鹰', '静音'],
  },
  {
    id: 'cooler-thermalright-frozen-magic-240', name: '利民 冰封棱镜 240 ARGB', brand: '利民', price: 329,
    type: '240 水冷', height: 0, radiator: 240, tdp: 250, noise: 34, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['240水冷', 'ARGB'],
  },
  {
    id: 'cooler-valkyrie-a360', name: '瓦尔基里 A360', brand: '瓦尔基里', price: 399,
    type: '360 水冷', height: 0, radiator: 360, tdp: 310, noise: 35, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['360水冷', '高性价比'],
  },
  {
    id: 'cooler-thermalright-frozen-magic-360', name: '利民 冰封棱镜 360 ARGB', brand: '利民', price: 429,
    type: '360 水冷', height: 0, radiator: 360, tdp: 300, noise: 34.5, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['360水冷', 'ARGB'],
  },
  {
    id: 'cooler-valkyrie-b360', name: '瓦尔基里 B360', brand: '瓦尔基里', price: 499,
    type: '360 水冷', height: 0, radiator: 360, tdp: 325, noise: 35.5, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['360水冷', '性能'],
  },
  {
    id: 'cooler-valkyrie-gl360', name: '瓦尔基里 GL360', brand: '瓦尔基里', price: 549,
    type: '360 水冷', height: 0, radiator: 360, tdp: 340, noise: 36, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['360水冷', '性能'],
  },
  {
    id: 'cooler-phanteks-glacier-one-360', name: '追风者 Glacier One 360 M25', brand: '追风者', price: 699,
    type: '360 水冷', height: 0, radiator: 360, tdp: 320, noise: 36, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['360水冷', '静音'],
  },
  {
    id: 'cooler-noctua-nhd15-g2', name: '猫头鹰 NH-D15 G2', brand: '猫头鹰', price: 949,
    type: '双塔风冷', height: 168, radiator: 0, tdp: 300, noise: 34, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['双塔旗舰', '静音'],
  },
  {
    id: 'cooler-lianli-galahad-ii-360', name: '联力 Galahad II 360', brand: '联力', price: 999,
    type: '360 水冷', height: 0, radiator: 360, tdp: 340, noise: 36, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['360水冷', '旗舰'],
  },
  {
    id: 'cooler-nzxt-kraken-360', name: '恩杰 Kraken 360', brand: '恩杰', price: 1099,
    type: '360 水冷', height: 0, radiator: 360, tdp: 320, noise: 36, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['360水冷', 'LCD屏'],
  },

  /* ---- 一二三线品牌补充 ---- */
  {
    id: 'cooler-idcooling-se214-xt', name: 'ID-COOLING SE-214-XT', brand: 'ID-COOLING', price: 79,
    type: '单塔风冷', height: 152, radiator: 0, tdp: 180, noise: 31, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['4热管', '入门'],
  },
  {
    id: 'cooler-jonsbo-cr1000-evo', name: '乔思伯 CR1000 EVO', brand: '乔思伯', price: 79,
    type: '单塔风冷', height: 155, radiator: 0, tdp: 180, noise: 30, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['4热管', '静音'],
  },
  {
    id: 'cooler-segotep-ice-tower-4', name: '鑫谷 冰封 4 热管风冷', brand: '鑫谷', price: 89,
    type: '单塔风冷', height: 154, radiator: 0, tdp: 180, noise: 31, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['4热管', '入门'],
  },
  {
    id: 'cooler-pccooler-rz400', name: '超频三 RZ400', brand: '超频三', price: 99,
    type: '单塔风冷', height: 155, radiator: 0, tdp: 180, noise: 31, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['4热管', '高性价比'],
  },
  {
    id: 'cooler-coolermaster-hyper212-black', name: '酷冷至尊 Hyper 212 黑武士', brand: '酷冷至尊', price: 129,
    type: '单塔风冷', height: 152, radiator: 0, tdp: 150, noise: 32, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['4热管', '经典'],
  },
  {
    id: 'cooler-pccooler-gi-c240', name: '超频三 巨浪 240 水冷', brand: '超频三', price: 299,
    type: '240 水冷', height: 0, radiator: 240, tdp: 250, noise: 34, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['240水冷', '高性价比'],
  },
  {
    id: 'cooler-sama-ice-rainbow-360', name: '先马 冰虹 360 水冷', brand: '先马', price: 349,
    type: '360 水冷', height: 0, radiator: 360, tdp: 300, noise: 35, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['360水冷', '高性价比'],
  },
  {
    id: 'cooler-pccooler-dc360', name: '超频三 DC360 水冷', brand: '超频三', price: 399,
    type: '360 水冷', height: 0, radiator: 360, tdp: 310, noise: 35, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['360水冷', 'ARGB'],
  },
  {
    id: 'cooler-jonsbo-tg360', name: '乔思伯 TG-360 水冷', brand: '乔思伯', price: 399,
    type: '360 水冷', height: 0, radiator: 360, tdp: 300, noise: 35, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['360水冷', 'ARGB'],
  },
  {
    id: 'cooler-idcooling-fx360-pro', name: 'ID-COOLING FX360 PRO', brand: 'ID-COOLING', price: 429,
    type: '360 水冷', height: 0, radiator: 360, tdp: 320, noise: 35, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['360水冷', '性能'],
  },
  {
    id: 'cooler-greatwall-magic-360', name: '长城 盖世 360 水冷', brand: '长城', price: 429,
    type: '360 水冷', height: 0, radiator: 360, tdp: 310, noise: 35, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['360水冷', 'ARGB'],
  },
  {
    id: 'cooler-antec-vortex-360', name: '安钛克 VORTEX 360 ARGB', brand: '安钛克', price: 549,
    type: '360 水冷', height: 0, radiator: 360, tdp: 310, noise: 35, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['360水冷', 'ARGB'],
  },
  {
    id: 'cooler-corsair-a115', name: '海盗船 A115 双塔风冷', brand: '海盗船', price: 599,
    type: '双塔风冷', height: 160, radiator: 0, tdp: 250, noise: 34, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['双塔', '静音'],
  },
  {
    id: 'cooler-coolermaster-masterliquid-360l', name: '酷冷至尊 冰神 G360 幻境', brand: '酷冷至尊', price: 699,
    type: '360 水冷', height: 0, radiator: 360, tdp: 320, noise: 36, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['360水冷', 'ARGB'],
  },
  {
    id: 'cooler-msi-mag-coreliquid-360', name: '微星 MAG CORELIQUID 360R V2', brand: '微星', price: 699,
    type: '360 水冷', height: 0, radiator: 360, tdp: 320, noise: 36, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['360水冷', 'ARGB'],
  },
  {
    id: 'cooler-asus-tuf-tc360', name: '华硕 TUF GAMING 破冰手 360 ARGB', brand: '华硕', price: 799,
    type: '360 水冷', height: 0, radiator: 360, tdp: 320, noise: 36, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['360水冷', 'TUF'],
  },
  {
    id: 'cooler-gigabyte-aorus-waterforce-ii-360', name: '技嘉 AORUS WATERFORCE II 360', brand: '技嘉', price: 899,
    type: '360 水冷', height: 0, radiator: 360, tdp: 330, noise: 36, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['360水冷', '旗舰'],
  },
  {
    id: 'cooler-corsair-icue-h150i-elite-lcd', name: '海盗船 iCUE H150i ELITE LCD XT', brand: '海盗船', price: 1399,
    type: '360 水冷', height: 0, radiator: 360, tdp: 340, noise: 36, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['360水冷', 'LCD屏'],
  },
  {
    id: 'cooler-asus-rog-ryujin-iii-360', name: '华硕 ROG 龙神 III 360 ARGB', brand: '华硕', price: 2399,
    type: '360 水冷', height: 0, radiator: 360, tdp: 350, noise: 36, sockets: ALL_SOCKETS,
    stockOnly: false, tags: ['360水冷', '旗舰LCD'],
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
    id: 'case-aigo-yogo-m2', name: '爱国者 YOGO M2', brand: '爱国者', price: 149,
    formFactors: ['M-ATX'], maxGpuLen: 320, maxCoolerHeight: 160, maxRad: 240,
    includedFans: 1, airflow: 3, tags: ['入门', 'M-ATX'],
  },
  {
    id: 'case-sama-yidashi-3', name: '先马 易大师 3', brand: '先马', price: 169,
    formFactors: ['ATX', 'M-ATX'], maxGpuLen: 350, maxCoolerHeight: 165, maxRad: 240,
    includedFans: 3, airflow: 4, tags: ['高性价比', 'ATX'],
  },
  {
    id: 'case-huntkey-gx580h', name: '航嘉 GX580H', brand: '航嘉', price: 199,
    formFactors: ['ATX', 'M-ATX'], maxGpuLen: 330, maxCoolerHeight: 160, maxRad: 240,
    includedFans: 2, airflow: 4, tags: ['高性价比', 'ATX'],
  },
  {
    id: 'case-sama-yujian-air', name: '先马 朱雀 Air', brand: '先马', price: 199,
    formFactors: ['ATX', 'M-ATX'], maxGpuLen: 360, maxCoolerHeight: 165, maxRad: 240,
    includedFans: 4, airflow: 5, tags: ['风道优秀', 'ATX'],
  },
  {
    id: 'case-huntkey-s920', name: '航嘉 S920 暴风眼', brand: '航嘉', price: 229,
    formFactors: ['M-ATX'], maxGpuLen: 360, maxCoolerHeight: 160, maxRad: 240,
    includedFans: 0, airflow: 3, tags: ['海景房', 'M-ATX'],
  },
  {
    id: 'case-greatwall-km7', name: '长城 阿基米德 KM-7', brand: '长城', price: 249,
    formFactors: ['ATX', 'M-ATX'], maxGpuLen: 380, maxCoolerHeight: 170, maxRad: 360,
    includedFans: 4, airflow: 5, tags: ['风道优秀', 'ATX'],
  },
  {
    id: 'case-aigo-xingcan-dalan', name: '爱国者 星璨大岚', brand: '爱国者', price: 299,
    formFactors: ['ATX', 'M-ATX'], maxGpuLen: 400, maxCoolerHeight: 170, maxRad: 360,
    includedFans: 4, airflow: 5, tags: ['海景房', '风扇套装'],
  },
  {
    id: 'case-jonsbo-d31', name: '乔思伯 D31', brand: '乔思伯', price: 349,
    formFactors: ['M-ATX'], maxGpuLen: 400, maxCoolerHeight: 168, maxRad: 360,
    includedFans: 0, airflow: 4, tags: ['海景房', '360冷排'],
  },
  {
    id: 'case-lianli-lancool-207', name: '联力 LANCOOL 207', brand: '联力', price: 399,
    formFactors: ['ATX', 'M-ATX'], maxGpuLen: 365, maxCoolerHeight: 180, maxRad: 360,
    includedFans: 5, airflow: 5, tags: ['大风量', '高性价比'],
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
    id: 'case-phanteks-g360a', name: '追风者 G360A', brand: '追风者', price: 449,
    formFactors: ['ATX', 'M-ATX'], maxGpuLen: 400, maxCoolerHeight: 175, maxRad: 360,
    includedFans: 4, airflow: 5, tags: ['风道优秀', 'ATX'],
  },
  {
    id: 'case-msi-mag-pano-m100r', name: '微星 MAG PANO M100R PZ', brand: '微星', price: 499,
    formFactors: ['M-ATX'], maxGpuLen: 390, maxCoolerHeight: 175, maxRad: 360,
    includedFans: 4, airflow: 5, tags: ['海景房', 'M-ATX'],
  },
  {
    id: 'case-lianli-lancool-216', name: '联力 216', brand: '联力', price: 499,
    formFactors: ['ATX', 'M-ATX'], maxGpuLen: 392, maxCoolerHeight: 180, maxRad: 360,
    includedFans: 3, airflow: 5, tags: ['大风量', 'ATX'],
  },
  {
    id: 'case-jonsbo-tk2', name: '乔思伯 TK-2', brand: '乔思伯', price: 599,
    formFactors: ['ATX', 'M-ATX'], maxGpuLen: 420, maxCoolerHeight: 170, maxRad: 360,
    includedFans: 0, airflow: 4, tags: ['海景房', 'ATX'],
  },
  {
    id: 'case-coolermaster-haf500', name: '酷冷至尊 HAF 500', brand: '酷冷至尊', price: 699,
    formFactors: ['ATX', 'M-ATX'], maxGpuLen: 410, maxCoolerHeight: 167, maxRad: 360,
    includedFans: 3, airflow: 5, tags: ['高风量', 'ATX'],
  },
  {
    id: 'case-phanteks-nv5', name: '追风者 NV5', brand: '追风者', price: 699,
    formFactors: ['ATX', 'M-ATX'], maxGpuLen: 420, maxCoolerHeight: 165, maxRad: 360,
    includedFans: 4, airflow: 5, tags: ['海景房', 'ATX'],
  },
  {
    id: 'case-lianli-o11d-evo', name: '联力 包豪斯 O11D EVO', brand: '联力', price: 899,
    formFactors: ['ATX', 'M-ATX'], maxGpuLen: 420, maxCoolerHeight: 167, maxRad: 360,
    includedFans: 0, airflow: 5, tags: ['海景房', '高端'],
  },
  {
    id: 'case-lianli-o11d-evo-xl', name: '联力 包豪斯 O11D EVO XL', brand: '联力', price: 1499,
    formFactors: ['ATX', 'M-ATX'], maxGpuLen: 460, maxCoolerHeight: 167, maxRad: 360,
    includedFans: 0, airflow: 5, tags: ['海景房', '旗舰'],
  },

  /* ---- 一二三线品牌补充 ---- */
  {
    id: 'case-aigo-yogo-m3', name: '爱国者 YOGO M3', brand: '爱国者', price: 199,
    formFactors: ['M-ATX'], maxGpuLen: 330, maxCoolerHeight: 160, maxRad: 240,
    includedFans: 2, airflow: 3, tags: ['海景房', 'M-ATX'],
  },
  {
    id: 'case-goldenfield-magician-4', name: '金河田 魔术师 4', brand: '金河田', price: 199,
    formFactors: ['ATX', 'M-ATX'], maxGpuLen: 330, maxCoolerHeight: 165, maxRad: 240,
    includedFans: 2, airflow: 3, tags: ['入门', 'ATX'],
  },
  {
    id: 'case-segotep-beidou-3', name: '鑫谷 北斗 3', brand: '鑫谷', price: 229,
    formFactors: ['ATX', 'M-ATX'], maxGpuLen: 360, maxCoolerHeight: 165, maxRad: 240,
    includedFans: 3, airflow: 4, tags: ['高性价比', 'ATX'],
  },
  {
    id: 'case-gigabyte-c301-glass', name: '技嘉 C301 GLASS', brand: '技嘉', price: 399,
    formFactors: ['ATX', 'M-ATX'], maxGpuLen: 380, maxCoolerHeight: 170, maxRad: 360,
    includedFans: 4, airflow: 5, tags: ['海景房', 'ATX'],
  },
  {
    id: 'case-antec-p20c', name: '安钛克 P20C', brand: '安钛克', price: 399,
    formFactors: ['ATX', 'M-ATX'], maxGpuLen: 375, maxCoolerHeight: 175, maxRad: 360,
    includedFans: 3, airflow: 4, tags: ['风道优秀', 'ATX'],
  },
  {
    id: 'case-silverstone-fara-h1m', name: '银欣 法拉 H1M', brand: '银欣', price: 399,
    formFactors: ['M-ATX'], maxGpuLen: 320, maxCoolerHeight: 160, maxRad: 240,
    includedFans: 1, airflow: 3, tags: ['小机箱', 'M-ATX'],
  },
  {
    id: 'case-fractal-pop-air', name: '分形工艺 Pop Air', brand: '分形工艺', price: 499,
    formFactors: ['ATX', 'M-ATX'], maxGpuLen: 380, maxCoolerHeight: 170, maxRad: 360,
    includedFans: 2, airflow: 4, tags: ['高性价比', 'ATX'],
  },
  {
    id: 'case-corsair-4000d-airflow', name: '海盗船 4000D Airflow', brand: '海盗船', price: 549,
    formFactors: ['ATX', 'M-ATX'], maxGpuLen: 360, maxCoolerHeight: 170, maxRad: 360,
    includedFans: 2, airflow: 4, tags: ['风道优秀', 'ATX'],
  },
  {
    id: 'case-coolermaster-td500-mesh-v2', name: '酷冷至尊 TD500 MESH V2', brand: '酷冷至尊', price: 599,
    formFactors: ['ATX', 'M-ATX'], maxGpuLen: 410, maxCoolerHeight: 165, maxRad: 360,
    includedFans: 3, airflow: 5, tags: ['风道优秀', 'ATX'],
  },
  {
    id: 'case-nzxt-h5-flow', name: '恩杰 H5 Flow', brand: '恩杰', price: 599,
    formFactors: ['ATX', 'M-ATX'], maxGpuLen: 365, maxCoolerHeight: 165, maxRad: 240,
    includedFans: 2, airflow: 4, tags: ['风道优秀', 'ATX'],
  },
  {
    id: 'case-asus-tuf-gt302', name: '华硕 TUF GAMING GT302', brand: '华硕', price: 599,
    formFactors: ['ATX', 'M-ATX'], maxGpuLen: 400, maxCoolerHeight: 175, maxRad: 360,
    includedFans: 4, airflow: 5, tags: ['风道优秀', 'TUF'],
  },
  {
    id: 'case-bequiet-pure-base-500dx', name: 'be quiet! Pure Base 500DX', brand: '德商必酷', price: 699,
    formFactors: ['ATX', 'M-ATX'], maxGpuLen: 369, maxCoolerHeight: 190, maxRad: 360,
    includedFans: 3, airflow: 4, tags: ['静音', 'ATX'],
  },
  {
    id: 'case-antec-c8', name: '安钛克 C8 海景房', brand: '安钛克', price: 799,
    formFactors: ['ATX', 'M-ATX'], maxGpuLen: 440, maxCoolerHeight: 170, maxRad: 360,
    includedFans: 4, airflow: 5, tags: ['海景房', '高端'],
  },
  {
    id: 'case-nzxt-h7-flow', name: '恩杰 H7 Flow', brand: '恩杰', price: 899,
    formFactors: ['ATX', 'M-ATX'], maxGpuLen: 400, maxCoolerHeight: 175, maxRad: 360,
    includedFans: 2, airflow: 5, tags: ['风道优秀', 'ATX'],
  },
  {
    id: 'case-fractal-north', name: '分形工艺 North', brand: '分形工艺', price: 999,
    formFactors: ['ATX', 'M-ATX'], maxGpuLen: 355, maxCoolerHeight: 170, maxRad: 360,
    includedFans: 2, airflow: 4, tags: ['设计感', 'ATX'],
  },
  {
    id: 'case-thermaltake-core-p5', name: '曜越 Core P5 开放式机箱', brand: '曜越', price: 999,
    formFactors: ['ATX', 'M-ATX'], maxGpuLen: 400, maxCoolerHeight: 180, maxRad: 360,
    includedFans: 0, airflow: 4, tags: ['开放式', '高端'],
  },
  {
    id: 'case-corsair-6500x', name: '海盗船 6500X 海景房', brand: '海盗船', price: 1099,
    formFactors: ['ATX', 'M-ATX'], maxGpuLen: 400, maxCoolerHeight: 175, maxRad: 360,
    includedFans: 0, airflow: 4, tags: ['海景房', '高端'],
  },
  {
    id: 'case-asus-rog-hyperion-gr701', name: '华硕 ROG Hyperion GR701', brand: '华硕', price: 2899,
    formFactors: ['ATX', 'M-ATX'], maxGpuLen: 460, maxCoolerHeight: 190, maxRad: 360,
    includedFans: 4, airflow: 5, tags: ['旗舰', 'ROG'],
  },
];

/**
 * 显卡 AIB 品牌覆盖：同一芯片由多家板卡厂出货，用于换件搜索与详情展示；
 * 报价仍按芯片型号统一估算，选卡时可据此到对应品牌旗舰店核价。
 */
const NVIDIA_AIB_BRANDS = ['华硕', '微星', '技嘉', '七彩虹', '影驰', '索泰', '铭瑄', '耕升', '映众', '万丽'];
const AMD_AIB_BRANDS = ['蓝宝石', '撼讯', '讯景', '华硕', '技嘉', '盈通', '瀚铠', '铭瑄'];
const INTEL_AIB_BRANDS = ['蓝戟', '宏碁掠夺者', '铭瑄', '华擎', '撼与'];
for (const gpu of gpus) {
  if (gpu.integrated) continue;
  gpu.aibs = gpu.vendor === 'NVIDIA'
    ? NVIDIA_AIB_BRANDS
    : gpu.vendor === 'AMD' ? AMD_AIB_BRANDS : INTEL_AIB_BRANDS;
}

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
