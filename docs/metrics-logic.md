# 店铺绩效指标取值逻辑说明

## 1. 指标定义概述

### 1.1 指标字段结构
每个指标包含以下字段：
```javascript
{
  key: 'OTDR',           // 指标唯一标识
  name: '准时交付',       // 显示名称
  period: '过去30天',     // 统计周期
  threshold: 90,         // 达标阈值
  warn: 92,              // 预警阈值
  op: 'gte',             // 比较操作符：gte(>=) 或 lte(<=)
  unit: '%',             // 单位
  desc: '标准: 90% 或以上' // 说明
}
```

### 1.2 状态判定逻辑
```javascript
function getStatus(value, indicator) {
  if (value == null) return 'na'  // 无数据
  
  const v = Number(value)
  
  if (indicator.op === 'gte') {  // 越高越好的指标
    if (v >= indicator.warn) return 'good'    // ✅ 正常（绿色）
    if (v >= indicator.threshold) return 'warn'  // ⚠️ 预警（黄色）
    return 'bad'                                // 🔴 异常（红色）
  } else {  // 'lte' - 越低越好的指标
    if (v <= indicator.warn) return 'good'    // ✅ 正常（绿色）
    if (v <= indicator.threshold) return 'warn'  // ⚠️ 预警（黄色）
    return 'bad'                                // 🔴 异常（红色）
  }
}
```

---

## 2. Amazon 平台指标

### 2.1 指标配置
```javascript
AMAZON_INDICATORS = [
  { 
    key: 'OTDR', 
    name: '准时交付', 
    threshold: 90,  // 必须 >= 90%
    warn: 92,       // 建议 >= 92%
    op: 'gte',      // 越高越好
    unit: '%'
  },
  { 
    key: 'VTR', 
    name: '有效追踪', 
    threshold: 95,  // 必须 >= 95%
    warn: 97,       // 建议 >= 97%
    op: 'gte',
    unit: '%'
  },
  { 
    key: 'CR', 
    name: '配送前取消', 
    threshold: 2.5, // 必须 <= 2.5%
    warn: 1.5,      // 建议 <= 1.5%
    op: 'lte',      // 越低越好
    unit: '%'
  },
  { 
    key: 'LSR', 
    name: '迟发率', 
    threshold: 4,   // 必须 <= 4%
    warn: 2.5,      // 建议 <= 2.5%
    op: 'lte',
    unit: '%'
  }
]
```

### 2.2 API 数据源 (Amazon SP-API V2)
**报告类型**: `GET_V2_SELLER_PERFORMANCE_REPORT`
**获取方式**: 通过 `Reports API` 请求并下载 JSON 格式报告。

#### 字段映射详细规格 (performanceMetrics)

| OMS 指标 | 报告字段路径 | 说明 | 达标条件 |
| :--- | :--- | :--- | :--- |
| **迟发率 (LSR)** | `lateShipmentRate.rate` | 30天内延迟发货订单占比 | <= 4% |
| **有效追踪率 (VTR)** | `validTrackingRate.rate` | 30天内有有效追踪信息的订单占比 | >= 95% |
| **准时交付率 (OTDR)** | `onTimeDeliveryRate.rate` | 30天内准时送达客户的订单占比 | >= 90% |
| **预配送取消率 (PCR)** | `preFulfillmentCancellationRate.rate` | 卖家在发货前取消的订单占比 | <= 2.5% |
| **订单缺陷率 (ODR)** | `orderDefectRate.mfn.rate` | 60天内存在缺陷（负评/索赔/拒付）的自发货订单占比 | <= 1% |

#### 取值逻辑代码参考 (JavaScript)
```javascript
/**
 * 解析 GET_V2_SELLER_PERFORMANCE_REPORT 报告数据
 * @param {Object} reportData - 报告 JSON 原始内容
 */
function parseAmazonV2Report(reportData) {
  const metrics = reportData.performanceMetrics;
  
  // 转换函数：确保百分比格式统一（如果 API 返回 0.015，转换为 1.5）
  const toPercent = (val) => (val != null ? Number(val) * 100 : null);

  return {
    LSR: toPercent(metrics.lateShipmentRate?.rate),
    OTDR: toPercent(metrics.onTimeDeliveryRate?.rate),
    VTR: toPercent(metrics.validTrackingRate?.rate),
    CR: toPercent(metrics.preFulfillmentCancellationRate?.rate),
    ODR: toPercent(metrics.orderDefectRate?.mfn?.rate),
    // 基础信息
    AHR: reportData.accountHealthRating?.ahrStatus,
    period: metrics.lateShipmentRate?.reportingDateRange?.reportingDateTo
  };
}
```


### 2.4 Mock 数据示例
```javascript
{
  code: 'BOXIAO_US',
  name: 'BOXIAO',
  values: {
    OTDR: 87.21,  // 低于 90% → 🔴 异常
    VTR: 99.77,   // 高于 97% → ✅ 正常
    CR: 0,        // 低于 1.5% → ✅ 正常
    LSR: 0.02     // 低于 2.5% → ✅ 正常
  },
  exceptionOrders: 14  // 异常订单数（基于OTDR计算）
}
```

---

## 3. Walmart 平台指标

### 3.1 指标配置
```javascript
WALMART_INDICATORS = [
  { key: 'OTDR', name: '准时送达', threshold: 90, warn: 93, op: 'gte', unit: '%' },
  { key: 'VTR', name: '有效追踪', threshold: 99, warn: 99.5, op: 'gte', unit: '%' },
  { key: 'CR', name: '订单取消', threshold: 2, warn: 1, op: 'lte', unit: '%' },
  { key: 'SRR', name: '卖家回复率', threshold: 95, warn: 97, op: 'gte', unit: '%' },
  { key: 'LSR', name: '延迟发货', threshold: 5, warn: 3, op: 'lte', unit: '%' },
  { key: 'RR', name: '退货率', threshold: 6, warn: 4, op: 'lte', unit: '%', period: '过去60天' },
  { key: 'NFR', name: '负面反馈', threshold: 2, warn: 1, op: 'lte', unit: '%', period: '过去60天' },
  { key: 'INR', name: '未收到商品', threshold: 2, warn: 1, op: 'lte', unit: '%', period: '过去60天' }
]
```

### 3.2 API 数据源（真实API）

**API 家族**: Walmart Marketplace **Seller Performance API**（Insights 下的绩效指标）
**基础域名**: `https://marketplace.walmartapis.com`
**响应格式**: JSON
**关键特征**：与 Amazon 单份聚合报告不同，Walmart **每个指标是一个独立的 `summary` 端点**，需要分别调用后再聚合。

#### 端点映射表（Summary 端点，返回 JSON）

| OMS 指标 | 端点路径 | 默认周期 | 支持周期 | 达标条件 |
| :--- | :--- | :--- | :--- | :--- |
| **准时送达 (OTDR)** | `GET /v3/insights/performance/otd/summary` | 30 天 | 14/30/60/90 天 | >= 90% |
| **有效追踪 (VTR)** | `GET /v3/insights/performance/vtr/summary` | 30 天 | 14/30/60/90 天 | >= 99% |
| **订单取消 (CR)** | `GET /v3/insights/performance/cancellations/summary` | 30 天 | 14/30/60/90 天 | <= 2% |
| **卖家回复率 (SRR)** | `GET /v3/insights/performance/srr/summary` | 30 天 | 14/30/60/90 天 | >= 95% |
| **延迟发货 (LSR)** | `GET /v3/insights/performance/lateShipment/summary` | 30 天 | 14/30/60/90 天 | <= 5% |
| **退货率 (RR)** | `GET /v3/insights/performance/returns/summary` | 60 天 | 14/30/60/90 天 | <= 6% |
| **负面反馈 (NFR)** | `GET /v3/insights/performance/negativeFeedback/summary` | 60 天 | 14/30/60/90 天 | <= 2% |
| **未收到商品 (INR)** | `GET /v3/insights/performance/inr/summary` | 60 天 | 14/30/60/90 天 | <= 2% |

> 除 Summary（JSON）端点外，每个指标还有对应的 **Report 端点（下载 .xlsx）**，用于根因分析，本模块只用 Summary 端点。

#### 单个 Summary 端点响应结构（以 OTDR 为例）

```json
{
  "payload": {
    "reportDurationInDays": 30,
    "cumulativeRate": 3.2,                // ⚠️ 关键取值字段（含义见下）
    "cumulativeRateTrend": "IMPROVING",   // 趋势指示
    "ordersImpacted": 42,                 // 受影响订单/客户数
    "ordersImpactedTrend": "DECLINING",
    "performanceStandard": 5,             // Walmart 定义的达标线
    "riskLevel": "STANDARD",              // AT_RISK / STANDARD 等风险等级
    "updatedTimestamp": "2026-06-04T06:30:00Z"
  },
  "sellerAccountableDrivers": { /* 计入绩效标准的驱动因素明细 */ },
  "nonAccountableDrivers":    { /* 不计入绩效标准的驱动因素明细 */ },
  "status": "OK"
}
```

**取值语义（来自官方文档，务必注意）**：
- `sellerAccountableDrivers`：**计入**卖家绩效标准的指标（我们判定用这个）。
- `nonAccountableDrivers`：**不计入**绩效标准的指标（仅供参考）。
- 若响应只有单个 `Cumulative` 比率，应解释为 **卖家可归责比率（seller-accountable）**。
- 若同时返回 `Seller Accountable` 与 `Overall/Cumulative`，则第二个是 **总比率 = 可归责 + 不可归责**；`Overall` 与 `Cumulative` 在此语境等价可互换。
- **判定店铺状态时，统一取「卖家可归责比率」**，避免把平台/物流方原因算到卖家头上。

### 3.3 取值逻辑
```javascript
/**
 * 解析单个 Walmart Seller Performance summary 端点响应
 * @param {Object} resp - 单个指标端点的原始 JSON
 * @returns {{rate:number|null, standard:number|null, risk:string|null, impacted:number|null, period:number|null}}
 */
function parseWalmartMetricSummary(resp) {
  if (!resp || resp.status !== 'OK' || !resp.payload) return { rate: null }
  const p = resp.payload
  return {
    // Walmart 返回的已是百分比数值（如 3.2 表示 3.2%），无需 ×100
    // 统一取「卖家可归责」累计比率
    rate: p.cumulativeRate ?? null,
    standard: p.performanceStandard ?? null,   // Walmart 官方达标线
    risk: p.riskLevel ?? null,                 // AT_RISK / STANDARD
    impacted: p.ordersImpacted ?? null,        // 受影响订单数（可用于异常订单数）
    period: p.reportDurationInDays ?? null
  }
}

/**
 * 依次调用 8 个端点并聚合为店铺 values（伪代码，真实实现走后端代理）
 */
async function fetchWalmartStoreMetrics(client) {
  const endpoints = {
    OTDR: '/v3/insights/performance/otd/summary',
    VTR:  '/v3/insights/performance/vtr/summary',
    CR:   '/v3/insights/performance/cancellations/summary',
    SRR:  '/v3/insights/performance/srr/summary',
    LSR:  '/v3/insights/performance/lateShipment/summary',
    RR:   '/v3/insights/performance/returns/summary',
    NFR:  '/v3/insights/performance/negativeFeedback/summary',
    INR:  '/v3/insights/performance/inr/summary'
  }

  const values = {}
  for (const [key, path] of Object.entries(endpoints)) {
    try {
      const resp = await client.get(path)   // 需带 WM 鉴权头（见下）
      values[key] = parseWalmartMetricSummary(resp).rate
    } catch (e) {
      values[key] = null                     // 单指标失败不影响其它指标
    }
  }
  return values
}
```

#### 鉴权与请求头
Walmart Marketplace API 采用 OAuth2（token 端点获取 `access_token`），每次请求需带：
- `Authorization: Bearer <access_token>`
- `WM_SEC.ACCESS_TOKEN: <access_token>`
- `WM_QOS.CORRELATION_ID: <uuid>`（每次请求唯一）
- `WM_SVC.NAME: Walmart Marketplace`
- `Accept: application/json`

> ⚠️ token 与密钥属于敏感信息，必须存放在后端/密钥管理服务中，前端不得直接持有；建议由后端代理统一调用后再下发给看板。

### 3.4 Mock 数据示例
```javascript
{
  code: 'BOXIAO_WM',
  name: 'BOXIAO',
  values: {
    OTDR: 93.3,   // 92% < 93.3 < 93% → ⚠️ 预警
    VTR: 97.8,    // 低于 99% → 🔴 异常
    CR: 1.2,      // 低于 2% → ✅ 正常
    SRR: 96.5,    // 95% < 96.5 < 97% → ⚠️ 预警
    LSR: 4.1,     // 3% < 4.1 < 5% → ⚠️ 预警
    RR: 3.8,      // 低于 4% → ✅ 正常
    NFR: 1.4,     // 1% < 1.4 < 2% → ⚠️ 预警
    INR: 0.9      // 低于 1% → ✅ 正常
  },
  exceptionOrders: 8
}
```

---

## 4. 店铺状态判定规则

### 4.1 核心指标定义
**Amazon核心指标**（4个）：OTDR、VTR、CR、LSR
**Walmart核心指标**（前4个）：OTDR、VTR、CR、SRR

### 4.2 店铺状态判定逻辑
```javascript
function getStoreStatus(store, indicators) {
  // 只判断前4个核心指标
  const coreIndicators = indicators.slice(0, 4)

  let hasGood = false
  let hasWarn = false
  let hasBad = false

  coreIndicators.forEach(ind => {
    const value = store.values[ind.key]
    const status = getStatus(value, ind)

    if (status === 'good') hasGood = true
    if (status === 'warn') hasWarn = true
    if (status === 'bad') hasBad = true
  })

  // 判定优先级：异常 > 预警 > 正常
  if (hasBad) return 'bad'       // 🔴 任何一个核心指标异常 → 店铺异常
  if (hasWarn) return 'warn'     // ⚠️ 有预警但无异常 → 店铺预警
  return 'good'                  // ✅ 全部正常 → 店铺正常
}
```

### 4.3 视觉反馈
```javascript
// 卡片边框颜色
const cardClass = {
  good: '',                    // 正常：默认边框
  warn: 'border-warning',      // 预警：黄色边框
  bad: 'border-danger'         // 异常：红色边框 + 阴影
}

// 指标状态图标
const statusIcon = {
  good: '✅',   // 正常
  warn: '⚠️',   // 预警
  bad: '🔴',    // 异常
  na: '—'      // 无数据
}
```

---

## 5. 异常订单数计算

### 5.1 计算逻辑
```javascript
// 基于超标指标反推异常订单数
function calculateExceptionOrders(store, indicators) {
  let totalOrders = store.orderCount30d || 1000  // 假设月订单量
  let exceptionCount = 0

  indicators.forEach(ind => {
    const value = store.values[ind.key]
    const status = getStatus(value, ind)

    if (status === 'bad' || status === 'warn') {
      // 按比例计算该指标导致的异常订单数
      if (ind.op === 'lte') {
        // 越低越好的指标：实际值超出部分 × 总订单
        const excess = Math.max(0, value - ind.threshold)
        exceptionCount += Math.ceil(totalOrders * excess / 100)
      } else {
        // 越高越好的指标：缺口 × 总订单
        const gap = Math.max(0, ind.threshold - value)
        exceptionCount += Math.ceil(totalOrders * gap / 100)
      }
    }
  })

  return exceptionCount
}
```

### 5.2 Mock 数据中的值
```javascript
// 示例：BOXIAO_US 店铺
{
  values: { OTDR: 87.21 },  // 低于90%达标线，缺口2.79%
  orderCount30d: 500,        // 假设月订单500单
  exceptionOrders: 14        // 500 × 2.79% ≈ 14单
}
```

---

## 6. 平台整体指标计算

### 6.1 汇总逻辑
```javascript
function computePlatformValues(stores, indicators) {
  const result = {}

  indicators.forEach(ind => {
    // 过滤掉空值和NaN
    const validValues = stores
      .map(s => s.values[ind.key])
      .filter(v => v != null && !Number.isNaN(v))

    // 计算平均值
    if (validValues.length > 0) {
      const sum = validValues.reduce((a, b) => a + b, 0)
      result[ind.key] = Number((sum / validValues.length).toFixed(2))
    } else {
      result[ind.key] = null
    }
  })

  return result
}
```

### 6.2 示例
```javascript
// Amazon 8个店铺的 OTDR 平均值
const amazonOTDR = [87.21, 89.31, 100, 60, 99.36, 94.87, 79.49, 95.6]
const avgOTDR = amazonOTDR.reduce((a,b) => a+b) / 8  // = 88.23%
```

---

## 7. 数据过期处理

### 7.1 判定逻辑
```javascript
function getDataExpiredDays(lastSyncTime) {
  const now = new Date()
  const lastSync = new Date(lastSyncTime)
  const diffMs = now - lastSync
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  return diffDays
}

function shouldShowExpiredWarning(expiredDays) {
  return expiredDays > 1  // 超过1天显示过期警告
}

function shouldHideData(expiredDays) {
  return expiredDays > 7  // 超过7天不再显示数据
}
```

### 7.2 UI 展示
```javascript
// 卡片底部显示
if (dataExpiredDays > 0 && dataExpiredDays <= 7) {
  显示：⏰ 数据已过期 X 天
}

if (dataExpiredDays > 7) {
  显示：❌ 数据已过期，请联系技术支持
  // 指标值全部显示为 "—"
}
```

---

## 8. 刷新机制

### 8.1 自动刷新
- **触发时间**：每天早上 6:00
- **刷新范围**：所有已授权且状态为"启用"的店铺
- **失败重试**：3次，间隔5分钟

### 8.2 手动刷新
- **触发方式**：点击"刷新全部"按钮
- **执行逻辑**：
  ```javascript
  async function refreshAllStores() {
    showLoading('正在刷新店铺绩效数据...')

    for (const store of enabledStores) {
      try {
        await fetchStoreMetrics(store.code)
        await delay(5000)  // 遵守API速率限制
      } catch (error) {
        logError(`${store.name} 刷新失败: ${error.message}`)
      }
    }

    showSuccess('店铺绩效数据已刷新')
  }
  ```

---

## 9. 总结

### 9.1 关键要点
1. **数据来源差异**：
   - Amazon：单份聚合报告 `GET_V2_SELLER_PERFORMANCE_REPORT`，`rate` 为小数需 ×100。
   - Walmart：**每个指标是独立 Summary 端点**（`/v3/insights/performance/*/summary`），`cumulativeRate` 已是百分比，无需转换，需分别调用后聚合。
2. **Walmart 取「卖家可归责比率」**：优先用 `sellerAccountableDrivers` / 单一 `cumulativeRate`，`Overall/Cumulative` 为可归责+不可归责的总和，仅供参考。
3. **核心指标只有前4个**，用于判定店铺整体状态。
4. **gte 指标越高越好**（OTDR、VTR），**lte 指标越低越好**（CR、LSR）。
5. **预警阈值优于达标阈值**：warn是建议值，threshold是必须满足的最低要求。
6. **数据过期7天后不再显示**，避免误导决策。
7. **鉴权信息属敏感数据**：Walmart OAuth token / Amazon SP-API 凭证必须由后端持有，前端不得直接调用。

### 9.2 Mock数据 vs 真实API
当前第一期使用Mock数据模拟，真实API对接在第二期实现。Mock数据已包含：
- ✅ 真实店铺名称（来自 `店铺核心绩效指标跟进.xlsx`）
- ✅ 真实指标数值（部分真实数据 + 合理模拟）
- ✅ 异常订单示例（含原因、建议等详细信息）
- ✅ 完整的8个Walmart指标（虽然卡片只显示前4个）
