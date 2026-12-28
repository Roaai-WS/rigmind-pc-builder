/**
 * 兼容性校验引擎
 * build: { cpu, mobo, gpu, ram, ssd, psu, cooler, case } —— 均为目录中的配件对象
 */

export function roundUp50(value) {
  return Math.ceil(Math.max(0, value) / 50) * 50;
}

/** 整机推荐电源功率：CPU 峰值 + 显卡功耗 + 150W 余量，并不低于显卡厂商建议值 */
export function requiredPsuWattage(build) {
  const cpuPeak = build.cpu?.peak || 0;
  const gpuTdp = build.gpu?.tdp || 0;
  const gpuMin = build.gpu?.psuMin || 0;
  return Math.max(gpuMin, roundUp50(cpuPeak + gpuTdp + 150));
}

function issue(check, code, parts, message) {
  return { check, code, parts, message };
}

const CHECK_LABELS = [
  ['cpu-mobo', '处理器 ↔ 主板'],
  ['ram-mobo', '内存 ↔ 主板'],
  ['gpu-cpu', '显卡 ↔ 处理器'],
  ['gpu-case', '显卡 ↔ 机箱'],
  ['mobo-case', '主板 ↔ 机箱'],
  ['cooler', '散热器 ↔ 处理器 / 机箱'],
  ['psu-power', '电源 ↔ 整机功率'],
  ['psu-gpu', '电源 ↔ 显卡供电'],
];

export function checkBuildCompat(build) {
  const errors = [];
  const warnings = [];
  if (!build || !build.cpu || !build.mobo || !build.gpu || !build.ram || !build.ssd || !build.psu || !build.cooler || !build.case) {
    return {
      ok: false,
      errors: [issue('cpu-mobo', 'INCOMPLETE', [], '配置单不完整，缺少必要配件。')],
      warnings: [],
      checks: CHECK_LABELS.map(([key, label]) => ({ key, label, ok: false, detail: '配置不完整' })),
      requiredPsu: 0,
      psuHeadroom: 0,
    };
  }
  const { cpu, mobo, gpu, ram, psu, cooler, case: pcCase } = build;

  /* 1. CPU ↔ 主板 */
  if (cpu.socket !== mobo.socket) {
    errors.push(issue('cpu-mobo', 'SOCKET_MISMATCH', ['cpu', 'mobo'], `处理器为 ${cpu.socket} 接口，主板为 ${mobo.socket} 接口，无法安装。`));
  }
  if (!cpu.ramTypes.includes(mobo.ramType)) {
    errors.push(issue('cpu-mobo', 'CPU_RAM_TYPE', ['cpu', 'mobo'], `${cpu.name} 不支持 ${mobo.ramType} 内存。`));
  }
  if (cpu.peak >= 130 && mobo.vrmTier < 2) {
    errors.push(issue('cpu-mobo', 'VRM_TOO_WEAK', ['cpu', 'mobo'], `${mobo.name} 的供电规格不足以稳定发挥 ${cpu.name}（峰值 ${cpu.peak}W）。`));
  }

  /* 2. 内存 ↔ 主板 */
  if (ram.type !== mobo.ramType) {
    errors.push(issue('ram-mobo', 'RAM_TYPE_MISMATCH', ['ram', 'mobo'], `内存为 ${ram.type}，主板仅支持 ${mobo.ramType}。`));
  }
  if (ram.sticks > mobo.ramSlots) {
    errors.push(issue('ram-mobo', 'RAM_SLOTS', ['ram', 'mobo'], `内存需要 ${ram.sticks} 个插槽，主板只有 ${mobo.ramSlots} 个。`));
  }
  if (ram.capacity > mobo.maxMemory) {
    errors.push(issue('ram-mobo', 'RAM_CAPACITY', ['ram', 'mobo'], `内存容量 ${ram.capacity}GB 超过主板上限 ${mobo.maxMemory}GB。`));
  }
  if (ram.type === mobo.ramType && ram.speed > mobo.maxRamSpeed) {
    warnings.push(issue('ram-mobo', 'RAM_DOWNCLOCK', ['ram', 'mobo'], `内存标称 ${ram.speed}MT/s 高于主板支持上限 ${mobo.maxRamSpeed}MT/s，可能降频运行。`));
  }

  /* 3. 显卡 ↔ 处理器 */
  if (gpu.integrated) {
    const supported = Array.isArray(gpu.igpuFor) && gpu.igpuFor.includes(cpu.id);
    if (!supported) {
      errors.push(issue('gpu-cpu', 'IGPU_MISMATCH', ['gpu', 'cpu'], `${gpu.name} 仅集成在特定处理器中，与 ${cpu.name} 不匹配。`));
    }
  }

  /* 4. 显卡 ↔ 机箱 */
  if (!gpu.integrated && gpu.length > pcCase.maxGpuLen) {
    errors.push(issue('gpu-case', 'GPU_TOO_LONG', ['gpu', 'case'], `机箱限长 ${pcCase.maxGpuLen}mm，该显卡长 ${gpu.length}mm，装不下。`));
  }

  /* 5. 主板 ↔ 机箱 */
  if (!pcCase.formFactors.includes(mobo.formFactor)) {
    errors.push(issue('mobo-case', 'FORM_FACTOR', ['mobo', 'case'], `机箱仅支持 ${pcCase.formFactors.join(' / ')} 板型，无法安装 ${mobo.formFactor} 主板。`));
  }

  /* 6. 散热器 ↔ 处理器 / 机箱 */
  if (!cooler.sockets.includes(cpu.socket)) {
    errors.push(issue('cooler', 'COOLER_SOCKET', ['cooler', 'cpu'], `散热器扣具不支持 ${cpu.socket} 接口。`));
  }
  if (cooler.stockOnly && !cpu.coolerIncluded) {
    errors.push(issue('cooler', 'NO_STOCK_COOLER', ['cooler', 'cpu'], `${cpu.name} 不附带原装散热器，请选择独立散热器。`));
  }
  if (cooler.tdp < cpu.peak) {
    errors.push(issue('cooler', 'COOLER_TDP', ['cooler', 'cpu'], `散热器解热能力 ${cooler.tdp}W 低于处理器峰值功耗 ${cpu.peak}W。`));
  }
  if (cooler.radiator > 0) {
    if (pcCase.maxRad < cooler.radiator) {
      errors.push(issue('cooler', 'RADIATOR_TOO_BIG', ['cooler', 'case'], `机箱最大支持 ${pcCase.maxRad}mm 冷排，无法安装 ${cooler.radiator}mm 水冷。`));
    }
  } else if (cooler.height > pcCase.maxCoolerHeight) {
    errors.push(issue('cooler', 'COOLER_TOO_TALL', ['cooler', 'case'], `机箱限高 ${pcCase.maxCoolerHeight}mm，散热器高 ${cooler.height}mm，装不下。`));
  }
  if (cooler.tdp >= cpu.peak && cooler.tdp < cpu.peak * 1.08) {
    warnings.push(issue('cooler', 'COOLER_TIGHT', ['cooler', 'cpu'], `散热器解热余量较小（${cooler.tdp}W / 峰值 ${cpu.peak}W），高负载时风扇噪音可能偏高。`));
  }

  /* 7. 电源 ↔ 整机功率 */
  const requiredPsu = requiredPsuWattage(build);
  const psuHeadroom = psu.wattage - requiredPsu;
  if (psu.wattage < requiredPsu) {
    const minText = gpu.psuMin > 0 && gpu.psuMin >= roundUp50(cpu.peak + gpu.tdp + 150)
      ? `显卡建议至少 ${gpu.psuMin}W`
      : `按 CPU 峰值 + 显卡功耗 + 150W 余量计算至少需要 ${requiredPsu}W`;
    errors.push(issue('psu-power', 'PSU_TOO_SMALL', ['psu'], `当前电源 ${psu.wattage}W 不足：${minText}。`));
  } else if (psuHeadroom < 50) {
    warnings.push(issue('psu-power', 'PSU_TIGHT', ['psu'], `电源余量仅 ${psuHeadroom}W，后续升级显卡建议预留更多功率。`));
  }

  /* 8. 电源 ↔ 显卡供电 */
  if (gpu.tdp >= 300 && !psu.atx3) {
    errors.push(issue('psu-gpu', 'NEED_ATX3', ['psu', 'gpu'], `该显卡功耗达 ${gpu.tdp}W，需要搭配 ATX 3.x 规范电源以承受瞬时功耗。`));
  }

  const checks = CHECK_LABELS.map(([key, label]) => {
    const failed = errors.filter((item) => item.check === key);
    return {
      key,
      label,
      ok: failed.length === 0,
      detail: failed.length ? failed.map((item) => item.message).join(' ') : '通过',
    };
  });

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    checks,
    requiredPsu,
    psuHeadroom,
  };
}
