# 机算局 RIGMIND · 一键配电脑 / 模拟跑分 / 六平台比价

面向阿里云 **ESA 函数和 Pages** 打造的全栈 PC 装机工具：输入预算和想要的性能，一次生成 3 套兼容方案，自动校验 8 项硬件兼容性、模拟游戏帧率与跑分，并摊开京东 / 天猫 / 拼多多 / 淘宝 / 苏宁易购 / 抖音商城六平台价格。

- 零第三方依赖：原生 ES Module + 内联 SVG + 纯 CSS，无需 `npm install`
- 前端静态资源与 ESA 边缘函数共用同一套核心算法（`public/js/core/`）
- 单个边缘函数入口 `functions/index.js`，符合 ESA「单次最多 4 个子请求、网关等待 10 秒、CPU 100ms」的限制
- 比价采用双模式：开箱即用的「参考价快照」与配置聚合源后自动开启的「实时比价」

> 重要说明：默认部署后展示的是 **2026-12-28 参考价快照**（非当天实时行情），每个报价卡片都能跳转对应平台的实时搜索页核价。只有配置了 `PRICE_API_URL` 实时比价聚合源，页面才会显示各平台当天最低到手价。

## 当前部署

| 项目 | 地址 / 状态 |
| --- | --- |
| GitHub 仓库（public） | https://github.com/Roaai-WS/rigmind-pc-builder |
| 阿里云 ESA 函数和 Pages | 项目 `rigmind-pc-builder`，生产分支 `main`，推送后自动构建并部署到生产环境 |
| 默认访问域名 | `rigmind-pc-builder-1307559453781038.debug.er.aliyun-esa.net` |
| 线上 API 实测 | `/api/health`、`/api/recommend`、`/api/benchmark`、`/api/prices` 在 ESA 边缘均返回 200（2026-12-28） |
| 比价模式 | 参考价快照（未配置实时聚合源）；配置函数变量后自动切换实时比价 |

说明：默认访问域名属于 ESA 控制台的测试/预览域名，首次访问需在控制台项目卡片点击「访问」获取带 `esa_er_token` 的链接（token 约 60 分钟有效）；需要长期公开访问时，请在项目「域名」页签绑定已接入 ESA 的生产域名。

---

## 1. 功能一览

| 模块 | 说明 |
| --- | --- |
| 一键装机 | 输入预算（¥2,000–¥40,000）、6 种性能目标、分辨率与装机偏好，输出「满血推荐 / 甜点均衡 / 省钱轻装」三套方案 |
| 兼容性引擎 | 处理器↔主板（接口 / 内存类型 / 供电）、内存↔主板（类型 / 插槽 / 容量）、显卡↔处理器（核显）、显卡↔机箱（限长）、主板↔机箱（板型）、散热器↔处理器/机箱（扣具 / 解热 / 限高 / 冷排）、电源↔整机功率、电源↔显卡 ATX 3.x 供电，共 8 项 |
| 模拟跑分台 | 5 款游戏帧率（CS2、永劫无间、三角洲行动、黑神话：悟空、赛博朋克 2077）、1% Low、1080P/2K/4K、原生/超分/超分+帧生成、光追开关、RIG 综合分、CPU 单/多核、显卡、内存、SSD 子项、4 项生产力耗时与 CPU/GPU 匹配度 |
| 六平台比价 | 每个配件可展开六平台到手价，最低价高亮；点击卡片跳转对应平台实时搜索；支持「刷新比价」 |
| 换件模拟 | 仅允许兼容配件替换，实时预览 RIG 跑分、目标达成度、价格与预算变化，确认后立即重算并写入分享链接 |
| 分享与导出 | 当前配置编码进 URL，可复制配置单文本、复制分享链接、打印/另存 PDF |
| 边缘函数 API | `/api/health`、`/api/catalog`、`/api/recommend`、`/api/benchmark`、`/api/prices` |

---

## 2. 本地运行

要求：Node.js 18+（开发时使用 Node 22.23.4）。**不需要安装任何依赖。**

```bash
node scripts/dev-server.mjs
# 或 npm run dev
# 打开 http://127.0.0.1:8787
```

本地开发服务器 `scripts/dev-server.mjs` 会：

- 托管 `public/` 静态资源
- 把 `/api/*` 交给真实的 `functions/index.js` 处理（与 ESA 运行时相同的请求/响应模型）
- 自动读取工作区根目录的 `.dev.vars`（可选，参考 `.dev.vars.example`）来联调实时比价源

常用检查：

```bash
npm test          # 22 个单元/接口测试
npm run verify    # 234 组预算×目标×偏好穷举自检，681 套方案、5448 项兼容性检查
```

---

## 3. 部署到阿里云 ESA 函数和 Pages

项目已经包含 `esa.jsonc`，核心配置如下：

```json
{
  "name": "rigmind-pc-builder",
  "entry": "./functions/index.js",
  "installCommand": "",
  "buildCommand": "",
  "assets": { "directory": "./public", "notFoundStrategy": "singlePageApplication" },
  "dev": { "port": 8787 }
}
```

### 方式 A：控制台导入 GitHub 仓库（推荐，无需本地安装 CLI）

1. 把本项目推送到你的 GitHub 仓库（`.tmp/`、`.workbuddy/`、`.dev.vars` 已在 `.gitignore` 中忽略）。
2. 登录 [阿里云 ESA 控制台](https://esa.console.aliyun.com/edge/pages/list)，进入 **边缘计算和 AI → 函数和 Pages**，单击 **创建**。
3. 选择 **导入 GitHub 仓库**，授权并选择对应仓库与生产分支。
4. 构建配置会被根目录的 `esa.jsonc` 接管：安装命令与构建命令为空、静态资源目录 `./public`、函数入口 `./functions/index.js`。按向导完成部署。
5. 部署完成后会得到 `*.er.aliyun-esa.net` 公共预览域名；需要自定义域名时，在项目「域名」页签绑定已接入 ESA 并激活的站点域名。

### 方式 B：使用 ESA CLI（需要你自行安装 CLI）

```bash
npm i -g esa-cli@latest        # 或使用 npx esa-cli@latest
esa-cli login                  # 按提示用 RAM 用户 AK/SK 登录
esa-cli dev                    # 本地按 ESA 运行时调试
esa-cli deploy --environment production
```

说明：CLI 需使用具备 ESA 操作权限的 RAM 用户（例如授予 `AliyunESAFullAccess`，生产环境建议按最小权限收敛）。本仓库开发过程中**未安装** CLI，部署步骤以上述官方文档为准：
[ESA 函数和 Pages CLI 工具](https://help.aliyun.com/zh/edge-security-acceleration/esa/user-guide/functions-and-pages-cli-tool)、[ESA CLI 仓库](https://github.com/aliyun/alibabacloud-esa-cli)。

### 函数变量与实时比价源

在 ESA 控制台项目「构建信息 → 函数变量」中添加（敏感值勾选「加密存储」），**保存后需要重新部署版本才会生效**：

| 变量 | 必填 | 说明 |
| --- | --- | --- |
| `PRICE_API_URL` | 是（开启实时比价时） | 你的比价聚合服务地址，支持 HTTPS（本地联调可用 HTTP） |
| `PRICE_API_KEY` | 否 | 以 `Authorization: Bearer <key>` 发送给聚合服务 |
| `PRICE_API_TIMEOUT_MS` | 否 | 聚合源超时，默认 6500，范围 1200–8500（网关 10 秒内必须返回） |

代码中的读取方式遵循 ESA 文档：`fetch(request, context, env)`，`env` 是**第三个参数**；同时兼容把 env 作为第二个参数传入的旧运行时。整个比价请求只向聚合源发起 **1 次**批量 POST，不会触发 4 个子请求上限。

### 比价聚合源契约

请求：`POST PRICE_API_URL`

```json
{
  "items": [
    {
      "id": "gpu-rx-9070-16g",
      "name": "AMD Radeon RX 9070 16G",
      "category": "gpu",
      "keyword": "AMD Radeon RX 9070 16G 显卡",
      "referencePrice": 3999
    }
  ],
  "platforms": ["jd", "tmall", "pdd", "taobao", "suning", "douyin"],
  "currency": "CNY"
}
```

响应支持以下任一结构（推荐第一种）：

```json
{
  "offers": {
    "gpu-rx-9070-16g": [
      {
        "platform": "pdd",
        "price": 3799,
        "shop": "百亿补贴",
        "title": "AMD Radeon RX 9070 16G 显卡",
        "url": "https://mobile.yangkeduo.com/...",
        "coupon": "平台券后"
      },
      {
        "platform": "jd",
        "price": 3859,
        "shop": "京东自营",
        "url": "https://item.jd.com/....html"
      }
    ]
  }
}
```

兼容的其它结构：`{ "data": { "offers": { ... } } }`、`{ "data": { "results": [{ "id": "...", "offers": [...] }] } }`、`{ "results": [...] }`、`{ "items": [...] }`。

归一化规则：

- 平台别名支持 `jd/jingdong/京东`、`tmall/tm/天猫`、`pdd/pinduoduo/拼多多`、`taobao/tb/淘宝`、`suning/sn/苏宁`、`douyin/dy/抖音`。
- 价格字段支持 `price / finalPrice / final_price / promoPrice / couponPrice / lowPrice`，必须是大于 0 的有效数字；每个平台只保留最低的一条，最终最多 6 条并按价格升序。
- 非 `http(s)` 协议的链接会被丢弃并回退到对应平台搜索页，避免 `javascript:` 等注入。
- 若聚合源请求失败、超时、返回空报价，或只返回部分配件：失败配件自动回退参考价快照，响应中 `mode` / `partial` / `warning` / `modes` 会明确标记；前端绝不把回退价标成实时价。

> 为什么不直接由边缘函数爬六大平台？各平台商品搜索页普遍有登录、签名、验证码与反爬限制，且一次整机比价需要 8 件 × 6 平台 = 48 次请求，远超 ESA 单次 4 个子请求和 10 秒等待限制。因此采用「聚合源批量查询 + 明确回退」的架构；聚合源可部署在你的云函数 / 自有服务器上，使用各平台官方开放接口或已授权的第三方电商数据 API。

---

## 4. 数据口径

### 硬件目录（数据快照 `2026-12-28`）

共 398 件：59 款 CPU、83 款主板（12 个品牌）、51 款显卡（41 款独显 + 10 款核显）、39 款内存（19 个品牌）、46 款固态（25 个品牌）、43 款电源（25 个品牌）、39 款散热器（20 个品牌）、38 款机箱（20 个品牌）。显卡记录芯片型号与主流 AIB 品牌（华硕、微星、技嘉、七彩虹、影驰、索泰、蓝宝石、撼讯、讯景、蓝戟等），可在换件弹窗直接搜索品牌名。数据位于 `public/js/core/catalog.js`，可直接维护。

### 性能模拟

- CPU：模拟 Cinebench R23 单核 / 多核锚点、游戏性能指数；GPU：模拟 3DMark Time Spy Graphics 锚点、光追能力、显存；内存：容量 / 频率 / 时序综合指数；SSD：顺序读取、容量、TBW 与定位评分。
- 基准锚点：RTX 5060 + R9 9800X3D = 100%。游戏帧率根据 GPU 相对性能、CPU 敏感度、分辨率、光追与超分档位缩放；电竞网游设置 CPU 上限；帧生成只放大平均帧，1% Low 按渲染帧估算。
- RIG 综合分 `= CPU 多核×0.35 + CPU 单核×3 + GPU 图形×0.9 + 内存指数×18 + SSD 评分×20`，仅用于本工具内横向比较。
- 目标拟合分：各性能目标对 7 项能力加权（单项上限 125%），100 分约为命中该目标参考线；方案排序还会叠加「木桶平衡惩罚」（防止入门 CPU 硬拖旗舰显卡、单通道内存拖累独显）与偏好加成，但页面展示的拟合分不加偏好加成。
- **所有分数、帧率与耗时均为模拟估算，不是官方跑分或实测数据。**

### 价格

- 目录 `price` 为 2026-12-28 的公开市场参考快照；规划器、总价、比价面板的参考模式均以它为准。
- 参考模式下，每个配件按确定性规则生成六平台参考到手价（最低价恒等于目录价），并标注「参考最低 / 参考价」；跳转链接为对应平台的真实搜索 URL。
- 实时模式由聚合源返回的报价替换对应配件的报价，总价、预算结余、方案卡片会同步重算。

### 公开数据与参考来源

- TechPowerUp GPU Database — https://www.techpowerup.com/gpu-specs/
- 3DMark — https://www.3dmark.com/
- Cinebench — https://www.maxon.net/en/cinebench
- Geekbench Browser — https://browser.geekbench.com/
- NanoReview — https://nanoreview.net/en/cpu-list
- PassMark — https://www.cpubenchmark.net/

---

## 5. API 端点

所有响应为 `application/json; charset=utf-8`，`Cache-Control: no-store`，带 `Access-Control-Allow-Origin: *`。导航请求在 SPA 回退策略下可能返回 `index.html`，API 请使用 `fetch` / `curl` 调用。

| 方法与路径 | 请求 | 说明 |
| --- | --- | --- |
| `GET /api/health` | — | 服务状态、目录计数、当前比价模式（不暴露聚合源地址与密钥） |
| `GET /api/catalog` | — | 元数据、性能目标、分类与全部配件 |
| `POST /api/recommend` | `{ "budget": 8000, "profileId": "aaa2k", "resolution": "1440p", "preference": "balanced" }` | 生成 1–3 套方案；字段别名 `profile/res/pref` 亦可；预算夹取到 2000–40000 |
| `POST /api/benchmark` | `{ "items": { "cpu": "...", ..., "case": "..." }, "profileId": "aaa2k", "resolution": "1440p", "mode": "native", "rt": false }` | 兼容则返回完整模拟结果；不兼容返回 `422` 与错误明细 |
| `GET|POST /api/prices` | `?ids=id1,id2` 或 `{ "ids": ["id1", "id2"] }`（最多 16 个） | 参考价 / 实时价（取决于函数变量配置）；返回 `mode`、`partial`、`offers`、`modes`、`asOf`、`warning` |

`profileId` 取值：`esports`（电竞高帧）、`aaa2k`（2K 3A 高画质）、`aaa4k`（4K 光追旗舰）、`creator`（视频创作）、`balanced`（全能均衡）、`office`（学习办公）。
`resolution` 取值：`1080p`、`1440p`、`4k`；`preference` 取值：`value`、`balanced`、`upgrade`。

示例：

```bash
curl -s http://127.0.0.1:8787/api/health

curl -s -X POST http://127.0.0.1:8787/api/recommend \
  -H 'content-type: application/json' \
  -d '{"budget":8000,"profileId":"aaa2k","resolution":"1440p","preference":"balanced"}'

curl -s 'http://127.0.0.1:8787/api/prices?ids=gpu-rx-9070-16g,cpu-r5-7500f'
```

---

## 6. 目录结构

```text
.
├─ esa.jsonc                     # ESA Pages / 边缘函数构建配置
├─ package.json                  # 仅脚本，无任何依赖
├─ functions/
│  ├─ index.js                   # ESA 函数入口：API 路由、校验、缓存、回退
│  └─ price-provider.js          # 实时比价聚合源适配器（1 次批量子请求）
├─ public/
│  ├─ index.html                 # 单页结构、内联 SVG 图标库、弹窗
│  ├─ styles.css                 # 响应式样式、打印样式
│  ├─ app.js                     # 前端控制器（渲染、交互、分享、比价）
│  └─ js/core/                   # 浏览器与边缘函数共用核心（纯 ES Module）
│     ├─ catalog.js              # 398 件硬件目录与规格标签
│     ├─ profiles.js             # 6 种性能目标 / 分辨率 / 偏好
│     ├─ compat.js               # 8 项兼容性规则与电源计算
│     ├─ benchmark.js            # 帧率 / 跑分 / 生产力 / 瓶颈模拟
│     ├─ planner.js              # 枚举、支撑组合、方案选择、换件评估
│     ├─ pricing.js              # 六平台元数据、搜索链接、参考价生成
│     └─ urlstate.js             # 分享链接参数编解码
├─ scripts/
│  ├─ dev-server.mjs             # 零依赖本地开发服务器（静态 + 真实函数入口）
│  └─ verify.mjs                 # 全量规划/兼容自检
└─ tests/
   ├─ core.test.mjs              # 目录、兼容、跑分、规划、比价、分享链接测试
   └─ api.test.mjs               # 接口、实时聚合源（含鉴权/部分缺失/失败回退）测试
```

---

## 7. 验证结果（开发环境实测）

- `npm test`：22 / 22 通过（核心 10 项 + 接口 12 项），含本地模拟聚合源的实时比价、Bearer 鉴权、部分缺失回退、401/500/空响应回退、旧 env 参数签名兼容。
- `npm run verify`：**PASS**，问题计数 0；覆盖 234 组（6 性能目标 × 3 偏好 × 13 预算档），检查 681 套方案、5448 项兼容性检查；全部方案满足兼容性、预算约束、价格阶梯 A ≥ B ≥ C 与方案唯一性。
- 规划器按预算裁剪候选区间，并把「内存 × 固态」合并为帕累托组合包（允许最多 2 分拟合近似）、对支撑配件预排序与跨请求缓存，再用「Top 候选桶」代替把全部组合建成对象：本地全量模式单次规划约 3–8 ms（Node 22，Windows，预热后），首次冷调用约 8–50 ms。
- ESA 免费版单请求 CPU 很紧，边缘 `/api/recommend` 使用 `lite` 精简候选集（24 款高频 CPU × 20 款高频显卡；主板 / 内存 / 固态 / 电源 / 散热 / 机箱仍扫描全量 398 件目录），浏览器与本地运行默认使用全量目录。离线矩阵里精简模式同样覆盖 234 组、702 套方案且 0 问题；线上实测 2,000–40,000 元 14 组预算×目标×偏好组合全部返回 200（墙钟约 60–650 ms，含冷启动与网络）。函数内另做 64 条推荐结果缓存；不要在函数顶层预热，会触发实例初始化的资源限制。

---

## 8. 已知限制与后续可做

- 参考价是快照估算，**不是实时行情**；真正的「当天全平台最低价」需要你配置已获授权的比价聚合源，并遵守各平台开放接口条款与频率限制。
- 性能为模拟估算；若需更贴近实测，可持续用公开评测数据校准 `catalog.js` 中的 `cb1 / cbM / game / ts / rt` 锚点。
- 目录价格与型号需定期维护；新增配件时同步补充兼容字段即可被规划器自动枚举。
- 平台搜索链接可能因平台登录、地区或风控要求跳转首页或要求验证，实际到手价以平台结算页为准。
- 无用户账号与云端存储；输入偏好保存在浏览器 `localStorage`，当前配置通过 URL 分享。
- 比价聚合源若超过 ESA 网关 10 秒会被断开，请把聚合服务耗时控制在 6 秒内。
