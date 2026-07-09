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

### 2.2 API 数据源（真实API）
**API**: Amazon SP-API `GetCustomerMetrics`
**响应格式**: XML

```xml
<CustomerMetricsReport>
  <ShipmentPerformance>
    <LateShipmentRate>0.018</LateShipmentRate>           <!-- 迟发率 1.8% -->
    <OnTimeDeliveryRate>0.942</OnTimeDeliveryRate>       <!-- 准时交付 94.2% -->
    <ValidTrackingRate>0.965</ValidTrackingRate>         <!-- 有效追踪 96.5% -->
    <PreFulfillmentCancelRate>0.021</PreFulfillmentCancelRate>  <!-- 取消率 2.1% -->
  </ShipmentPerformance>
</CustomerMetricsReport>
```

### 2.3 取值逻辑
```javascript
function parseAmazonMetrics(xmlString) {
  const parser = new DOMParser()
  const xml = parser.parseFromString(xmlString, 'text/xml')
  
  // Amazon API 返回的是小数（0-1），需要 × 100 转换为百分比
  return {
    LSR: parseFloat(xml.querySelector('LateShipmentRate')?.textContent || 0) * 100,
    OTDR: parseFloat(xml.querySelector('OnTimeDeliveryRate')?.textContent || 0) * 100,
    VTR: parseFloat(xml.querySelector('ValidTrackingRate')?.textContent || 0) * 100,
    CR: parseFloat(xml.querySelector('PreFulfillmentCancelRate')?.textContent || 0) * 100
  }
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
**API**: Walmart Marketplace API `/v3/insights/validTrackingRate/summary`
**响应格式**: JSON

```json
{
  "summary": {
    "onTimeDeliveryRate": 96.5,      // 准时送达（已是百分比）
    "validTrackingRate": 97.2,       // 有效跟踪
    "cancellationRate": 1.5,         // 取消率
    "sellerResponseRate": 98.0,      // 卖家回复率
    "lateShipmentRate": 3.2,         // 延迟发货
    "returnRate": 4.1,               // 退货率
    "negativeFeedbackRate": 1.2,     // 负面反馈
    "itemNotReceivedRate": 0.8       // 未收到商品
  }
}
```

### 3.3 取值逻辑
```javascript
function parseWalmartMetrics(jsonResponse) {
  const { summary } = jsonResponse

  // Walmart API 返回的已经是百分比，无需转换
  return {
    OTDR: summary.onTimeDeliveryRate,
    VTR: summary.validTrackingRate,
    CR: summary.cancellationRate,
    SRR: summary.sellerResponseRate,
    LSR: summary.lateShipmentRate,
    RR: summary.returnRate,
    NFR: summary.negativeFeedbackRate,
    INR: summary.itemNotReceivedRate
  }
}
```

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
1. **Amazon API 返回小数需 ×100**，Walmart API 已是百分比
2. **核心指标只有前4个**，用于判定店铺整体状态
3. **gte 指标越高越好**（OTDR、VTR），**lte 指标越低越好**（CR、LSR）
4. **预警阈值优于达标阈值**：warn是建议值，threshold是必须满足的最低要求
5. **数据过期7天后不再显示**，避免误导决策

### 9.2 Mock数据 vs 真实API
当前第一期使用Mock数据模拟，真实API对接在第二期实现。Mock数据已包含：
- ✅ 真实店铺名称（来自 `店铺核心绩效指标跟进.xlsx`）
- ✅ 真实指标数值（部分真实数据 + 合理模拟）
- ✅ 异常订单示例（含原因、建议等详细信息）
- ✅ 完整的8个Walmart指标（虽然卡片只显示前4个）
