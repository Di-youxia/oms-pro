# 多平台店铺绩效监控模块 - 技术规格文档

**版本**: v1.0  
**日期**: 2026-07-08  
**项目**: OMS-Pro 运营驾驶舱扩展  
**作者**: 产品战略团队  
**状态**: 待技术评审

---

## 执行摘要

### 问题
公司在 Amazon、Walmart 等平台运营 56 个自发货店铺（月 6 万单），物流履约指标分散在各平台后台，运营需逐一登录抄录到 Excel，效率低、实时性差、无法快速定位问题。

### 解决方案
在 OMS-Pro 运营驾驶舱新增"店铺绩效"模块，通过对接平台 API，每日 6:00 自动同步 Amazon 4 指标、Walmart 4 指标，按平台分组展示卡片，异常指标⚠️红色标识，一眼看出整体健康度。

### 价值
- 节省 80% 巡检时间（从逐平台登录变为一屏展示）
- 提前发现异常（每日自动同步 vs 1-3 天人工巡检）
- 为第二期根因分析（钻取订单明细）奠定基础

### 交付范围
**第一期（本期）**: API 对接 + 基础展示 + Mock 数据  
**第二期**: 趋势图 + 根因分析 + 真实后端

---

## 目录

1. [核心决策](#1-核心决策)
2. [用户故事](#2-用户故事)
3. [功能需求](#3-功能需求)
4. [数据模型](#4-数据模型)
5. [API 对接规格](#5-api-对接规格)
6. [前端组件设计](#6-前端组件设计)
7. [Mock 数据实现](#7-mock-数据实现)
8. [异常处理](#8-异常处理)
9. [权限控制](#9-权限控制)
10. [验收标准](#10-验收标准)
11. [风险与限制](#11-风险与限制)
12. [后续迭代](#12-后续迭代)

---

## 1. 核心决策

### 1.1 关键决策表

| 决策项 | 选择 | 理由 | 影响 |
|--------|------|------|------|
| **支持平台** | Amazon、Walmart（第一期） | 订单量占比 70%+ | 其他平台第二期扩展 |
| **展示方式** | 卡片 + 平台分组，按订单量排序 | 56 店铺需分组；高单量优先关注 | 需统计最近 30 天订单量 |
| **健康度判断** | 核心指标超标 = ⚠️红色 | 避免非关键指标干扰 | 只看 4 核心指标即可 |
| **数据刷新** | 每日 6:00 自动 + 手动全量刷新 | 满足每日巡检需求，降低 API 成本 | 需定时任务 + 手动按钮 |
| **异常容错** | API 失败显示旧数据 + "已过期 X 天" | 保证可用性 | 7 天内数据可参考 |
| **历史数据** | 第一期存储但不展示 | 为趋势图做准备 | 每日存快照到数据库 |
| **技术方案** | 第一期 Mock 数据 | 后端未就绪，先完成前端 | 后端接口预留字段 |

### 1.2 业务规模（基于真实订单数据分析）

| 维度 | 数据 | 说明 |
|------|------|------|
| **店铺总数** | 56 个 | 分布在 Amazon、Walmart、TEMU、TikTok 等平台 |
| **月订单量** | 6 万+ | 基于近一个月订单数据统计 |
| **Top 3 店铺** | SERWALL_US (511单/月)<br/>SHENGSHENG_US (239单/月)<br/>AODU_US (212单/月) | 按订单量降序排列 |
| **平台分布** | Amazon ~28 店铺<br/>Walmart ~12 店铺<br/>其他 ~16 店铺 | 估算值，待店铺管理系统确认 |

---

## 2. 用户故事

### 2.1 用户角色

| 角色 | 职责 | 关注点 | 频率 |
|------|------|--------|------|
| **运营专员** | 负责 3-5 店铺日常运营 | 自己店铺指标是否达标 | 每日 1 次 |
| **运营主管** | 管理团队，整体把控 | 所有店铺健康度，异常数量 | 每日 1 次 |
| **物流主管** | 优化履约表现 | OTDR、VTR、按时发货率 | 每日 1 次 |

### 2.2 主场景：运营专员的每日巡检

**用户故事**:  
作为一名运营专员，我希望每天早上打开运营驾驶舱就能看到我负责的 5 个店铺的核心绩效指标，以便快速发现异常并及时处理。

**使用流程**:
1. 早上 8:00 登录 OMS，进入运营驾驶舱
2. 页面自动加载"店铺绩效"模块（位于"每日业绩"与"SKU 库存"之间）
3. 看到 Amazon 分组下的 3 个店铺卡片，Walmart 分组下的 2 个店铺卡片
4. 快速扫描，发现 "SERWALL_US" 卡片中 **OTDR: 94.2% ⚠️** 红色标识
5. 点击店铺卡片右下角"详情 →"（第一期暂不实现，仅占位）
6. （当前）手动登录 Amazon Seller Central，定位具体问题订单
7. 联系物流商处理延迟发货问题

**验收标准**:
- [ ] 页面加载时间 < 2 秒
- [ ] 只显示该运营有权限的店铺（权限系统已有）
- [ ] 异常指标用 ⚠️ 红色标识，正常指标用 ✅ 绿色
- [ ] 每个卡片显示 4 个核心指标 + 订单量 + 更新时间

### 2.3 次场景：手动刷新

**触发**: 收到平台预警邮件，需立即查看最新指标

**流程**:
1. 点击"店铺绩效"模块顶部"🔄 刷新全部"按钮
2. 按钮变为 Loading 状态，显示"正在同步数据..."
3. 等待 5-10 秒（模拟 API 调用）
4. 页面自动更新为最新数据
5. 查看刷新后的指标数值

**验收标准**:
- [ ] 刷新按钮有 Loading 状态
- [ ] 刷新失败时显示错误提示
- [ ] 刷新成功后更新"最后同步时间"

---

## 3. 功能需求

### 3.1 功能清单

| 编号 | 功能 | 优先级 | 说明 |
|------|------|--------|------|
| F01 | 店铺绩效卡片展示 | P0 | 按平台分组，卡片展示核心指标 |
| F02 | 每日自动同步（Mock） | P0 | 模拟每天 6:00 刷新数据 |
| F03 | 手动刷新全部 | P0 | 顶部按钮，触发全量刷新 |
| F04 | 异常状态识别 | P0 | 超标指标 ⚠️ 红色，正常 ✅ 绿色 |
| F05 | 数据过期标记 | P0 | 显示"数据已过期 X 天"（Mock 暂不实现） |
| F06 | 权限过滤 | P0 | 基于现有权限体系，只显示有权限店铺 |
| F07 | 订单量统计 | P0 | 统计最近 30 天订单量，用于排序 |
| F08 | 汇总信息展示 | P1 | 顶部显示"🔴 3 异常 / 🟢 53 正常" |

### 3.2 监控指标详细定义

#### 3.2.1 Amazon 核心指标（Top 4）

| 指标名称 | 英文缩写 | 目标值 | 超标判断 | 数据源 API |
|---------|---------|--------|---------|------------|
| **迟发率** | LSR | ≤ 2.5% | 当前值 > 2.5% | GET_V2_SELLER_FEEDBACK_DATA |
| **准时交货率** | OTDR | ≥ 95% | 当前值 < 95% | GET_V2_SELLER_FEEDBACK_DATA |
| **有效追踪率** | VTR | ≥ 95% | 当前值 < 95% | GET_V2_SELLER_FEEDBACK_DATA |
| **预配送取消率** | PCR | ≤ 2.5% | 当前值 > 2.5% | GET_V2_SELLER_FEEDBACK_DATA |

**说明**:
- LSR (Late Shipment Rate): 发货晚于承诺时间的订单占比
- OTDR (On-Time Delivery Rate): 按时送达的订单占比
- VTR (Valid Tracking Rate): 有有效追踪号的订单占比
- PCR (Pre-fulfillment Cancel Rate): 发货前取消的订单占比

#### 3.2.2 Walmart 核心指标（Top 4）

| 指标名称 | 英文 | 目标值 | 超标判断 | 数据源 API |
|---------|------|--------|---------|------------|
| **准时交付** | On-Time Delivery | ≥ 95% | 当前值 < 95% | Valid Tracking Rate Summaries |
| **有效跟踪** | Valid Tracking | ≥ 95% | 当前值 < 95% | Valid Tracking Rate Summaries |
| **取消率** | Cancellation Rate | ≤ 2% | 当前值 > 2% | Valid Tracking Rate Summaries |
| **按时发货** | On-Time Ship Rate | ≥ 99% | 当前值 < 99% | （需确认 API，可能需另外调用） |

---

## 4. 数据模型

### 4.1 店铺绩效数据结构（前端 Mock）

```javascript
// src/mock/storePerformance.js

export const STORE_PERFORMANCE_DATA = [
  {
    id: 'amazon_serwall_us',
    platform: 'amazon',
    platformName: '亚马逊',
    shopName: 'SERWALL_US',
    shopAccount: 'serwall@example.com',
    orderCount30d: 511,  // 最近 30 天订单量
    lastSyncAt: '2026-07-08 06:00:00',
    dataExpiredDays: 0,  // 数据过期天数（0 = 最新）
    metrics: {
      amazon: {
        lsr: { value: 1.8, target: 2.5, status: 'normal' },  // 迟发率
        otdr: { value: 94.2, target: 95, status: 'warning' }, // 准时交货率 ⚠️
        vtr: { value: 96.5, target: 95, status: 'normal' },   // 有效追踪率
        pcr: { value: 2.1, target: 2.5, status: 'normal' }    // 预配送取消率
      }
    },
    reportPeriod: '最近 30 天'  // 平台报告周期
  },
  {
    id: 'walmart_wenna_us_wam',
    platform: 'walmart',
    platformName: '沃尔玛',
    shopName: 'WENNA_US_WAM',
    shopAccount: 'wenna@example.com',
    orderCount30d: 65,
    lastSyncAt: '2026-07-08 06:00:00',
    dataExpiredDays: 0,
    metrics: {
      walmart: {
        onTimeDelivery: { value: 96.5, target: 95, status: 'normal' },
        validTracking: { value: 97.2, target: 95, status: 'normal' },
        cancellationRate: { value: 1.5, target: 2, status: 'normal' },
        onTimeShip: { value: 98.8, target: 99, status: 'warning' } // ⚠️
      }
    },
    reportPeriod: '最近 30 天'
  }
  // ... 其他 54 个店铺
]

// 指标状态枚举
export const METRIC_STATUS = {
  normal: { icon: '✅', color: '#52c41a', text: '正常' },
  warning: { icon: '⚠️', color: '#ff4d4f', text: '超标' },
  expired: { icon: '⏰', color: '#faad14', text: '过期' }
}
```

### 4.2 数据库 Schema（为第二期准备）

虽然第一期使用 Mock 数据，但需预留数据库表结构：

```sql
-- 店铺绩效历史表（每日快照）
CREATE TABLE store_performance_history (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  shop_id VARCHAR(50) NOT NULL COMMENT '店铺 ID',
  platform VARCHAR(20) NOT NULL COMMENT '平台: amazon, walmart',
  snapshot_date DATE NOT NULL COMMENT '快照日期',

  -- Amazon 指标
  lsr_value DECIMAL(5,2) COMMENT '迟发率 %',
  lsr_target DECIMAL(5,2) DEFAULT 2.5,
  otdr_value DECIMAL(5,2) COMMENT '准时交货率 %',
  otdr_target DECIMAL(5,2) DEFAULT 95,
  vtr_value DECIMAL(5,2) COMMENT '有效追踪率 %',
  vtr_target DECIMAL(5,2) DEFAULT 95,
  pcr_value DECIMAL(5,2) COMMENT '预配送取消率 %',
  pcr_target DECIMAL(5,2) DEFAULT 2.5,

  -- Walmart 指标
  on_time_delivery DECIMAL(5,2) COMMENT '准时交付 %',
  valid_tracking DECIMAL(5,2) COMMENT '有效跟踪 %',
  cancellation_rate DECIMAL(5,2) COMMENT '取消率 %',
  on_time_ship DECIMAL(5,2) COMMENT '按时发货 %',

  -- 元数据
  order_count_30d INT COMMENT '最近30天订单量',
  report_period VARCHAR(50) COMMENT '报告周期',
  sync_at DATETIME COMMENT '同步时间',
  api_response TEXT COMMENT '原始 API 响应（JSON）',

  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_shop_date (shop_id, snapshot_date),
  INDEX idx_platform (platform),
  INDEX idx_snapshot_date (snapshot_date)
) COMMENT='店铺绩效历史快照';
```

---

## 5. API 对接规格

### 5.1 Amazon SP-API 对接

#### 5.1.1 认证方式

- **API**: Amazon Selling Partner API (SP-API)
- **认证**: OAuth 2.0 + LWA (Login with Amazon)
- **凭证管理**: 每个店铺独立配置（在"平台配置"页面维护）
  - Client ID
  - Client Secret
  - Refresh Token

#### 5.1.2 核心 API 调用

**报告类型**: `GET_V2_SELLER_FEEDBACK_DATA`
**官方文档**: https://developer-docs.amazon.com/sp-api/docs/report-type-values-performance#xml-customer-metrics-report

**请求步骤**:
1. 创建报告请求: `POST /reports/2021-06-30/reports`
2. 轮询报告状态: `GET /reports/2021-06-30/reports/{reportId}`
3. 下载报告: `GET /reports/2021-06-30/documents/{documentId}`
4. 解析 XML 数据

**字段映射表**:

| OMS 指标 | SP-API 字段路径 | 取值示例 | 说明 |
|---------|----------------|---------|------|
| LSR (迟发率) | `//LateShipmentRate` | `0.018` (1.8%) | 需乘以 100 转为百分比 |
| OTDR (准时交货率) | `//OnTimeDeliveryRate` | `0.942` (94.2%) | 需乘以 100 |
| VTR (有效追踪率) | `//ValidTrackingRate` | `0.965` (96.5%) | 需乘以 100 |
| PCR (预配送取消率) | `//PreFulfillmentCancelRate` | `0.021` (2.1%) | 需乘以 100 |
| 报告周期 | `//ReportStartDate` + `//ReportEndDate` | `2026-06-01` ~ `2026-06-30` | 滚动 30 天 |

**示例 XML 响应**:
```xml
<CustomerMetricsReport>
  <ShipmentPerformance>
    <LateShipmentRate>0.018</LateShipmentRate>
    <OnTimeDeliveryRate>0.942</OnTimeDeliveryRate>
    <ValidTrackingRate>0.965</ValidTrackingRate>
    <PreFulfillmentCancelRate>0.021</PreFulfillmentCancelRate>
  </ShipmentPerformance>
  <ReportStartDate>2026-06-01</ReportStartDate>
  <ReportEndDate>2026-06-30</ReportEndDate>
</CustomerMetricsReport>
```

**取值逻辑**:
```javascript
// 解析 Amazon XML 响应
function parseAmazonMetrics(xmlString) {
  const parser = new DOMParser()
  const xml = parser.parseFromString(xmlString, 'text/xml')

  return {
    lsr: parseFloat(xml.querySelector('LateShipmentRate')?.textContent || 0) * 100,
    otdr: parseFloat(xml.querySelector('OnTimeDeliveryRate')?.textContent || 0) * 100,
    vtr: parseFloat(xml.querySelector('ValidTrackingRate')?.textContent || 0) * 100,
    pcr: parseFloat(xml.querySelector('PreFulfillmentCancelRate')?.textContent || 0) * 100,
    reportPeriod: `${xml.querySelector('ReportStartDate')?.textContent} ~ ${xml.querySelector('ReportEndDate')?.textContent}`
  }
}
```

### 5.2 Walmart API 对接

#### 5.2.1 认证方式

- **API**: Walmart Marketplace API
- **认证**: Consumer ID + Private Key (RSA 签名)
- **凭证管理**: 每个店铺独立配置

#### 5.2.2 核心 API 调用

**端点**: `GET /v3/insights/validTrackingRate/summary`
**官方文档**: https://developer.walmart.com/us-marketplace/docs/valid-tracking-rate-summaries

**字段映射表**:

| OMS 指标 | Walmart API 字段 | 取值示例 | 说明 |
|---------|-----------------|---------|------|
| 准时交付 | `onTimeDeliveryRate` | `96.5` | 已是百分比 |
| 有效跟踪 | `validTrackingRate` | `97.2` | 已是百分比 |
| 取消率 | `cancellationRate` | `1.5` | 已是百分比 |
| 按时发货 | `onTimeShipRate` | `98.8` | **需确认字段名或另外调用 API** |

**示例 JSON 响应**:
```json
{
  "summary": {
    "onTimeDeliveryRate": 96.5,
    "validTrackingRate": 97.2,
    "cancellationRate": 1.5,
    "reportPeriod": {
      "startDate": "2026-06-01",
      "endDate": "2026-06-30"
    }
  }
}
```

**取值逻辑**:
```javascript
// 解析 Walmart JSON 响应
function parseWalmartMetrics(jsonResponse) {
  const { summary } = jsonResponse

  return {
    onTimeDelivery: summary.onTimeDeliveryRate,
    validTracking: summary.validTrackingRate,
    cancellationRate: summary.cancellationRate,
    onTimeShip: summary.onTimeShipRate || null,  // 待确认
    reportPeriod: `${summary.reportPeriod.startDate} ~ ${summary.reportPeriod.endDate}`
  }
}
```

### 5.3 API 调用频率限制

| 平台 | 速率限制 | OMS 策略 |
|------|---------|---------|
| Amazon SP-API | 15 次/分钟 | 每次刷新间隔 5 秒，最多 12 店铺/分钟 |
| Walmart API | 5000 次/天 | 每日自动同步 1 次，手动刷新不限 |

---

## 6. 前端组件设计

### 6.1 组件层次结构

```
OperationDashboard.vue (运营驾驶舱页面)
├── (现有内容：每日业绩、SKU库存等)
│
└── StorePerformanceModule.vue (新增模块) ← 插入位置
    ├── ModuleHeader (模块头部)
    │   ├── 标题："店铺绩效监控"
    │   ├── 汇总信息：🔴 3 异常 / 🟢 53 正常
    │   └── 刷新按钮：🔄 刷新全部
    │
    └── PerformanceCardList (卡片列表)
        ├── PlatformGroup (平台分组) - Amazon
        │   ├── GroupHeader: "🛒 Amazon 店铺 (28 个)"
        │   └── StorePerformanceCard (店铺卡片) × N
        │       ├── CardHeader: 店铺名 + 订单量
        │       ├── MetricRow × 4 (指标行)
        │       └── CardFooter: 更新时间 + 详情按钮
        │
        └── PlatformGroup - Walmart
            └── StorePerformanceCard × N
```

### 6.2 核心组件：StorePerformanceCard.vue

```vue
<template>
  <div class="store-performance-card" :class="{ 'has-warning': hasWarning }">
    <!-- 卡片头部 -->
    <div class="card-header">
      <div class="shop-info">
        <PlatformTag :platform="store.platform" />
        <span class="shop-name">{{ store.shopName }}</span>
      </div>
      <div class="order-count">{{ store.orderCount30d }} 单</div>
    </div>

    <!-- 核心指标 -->
    <div class="metrics-section">
      <div class="section-title">核心指标：</div>

      <!-- Amazon 指标 -->
      <template v-if="store.platform === 'amazon'">
        <MetricRow
          v-for="key in ['lsr', 'otdr', 'vtr', 'pcr']"
          :key="key"
          :label="METRIC_LABELS.amazon[key]"
          :value="store.metrics.amazon[key].value"
          :target="store.metrics.amazon[key].target"
          :status="store.metrics.amazon[key].status"
          :unit="'%'"
        />
      </template>

      <!-- Walmart 指标 -->
      <template v-else-if="store.platform === 'walmart'">
        <MetricRow
          v-for="key in ['onTimeDelivery', 'validTracking', 'cancellationRate', 'onTimeShip']"
          :key="key"
          :label="METRIC_LABELS.walmart[key]"
          :value="store.metrics.walmart[key].value"
          :target="store.metrics.walmart[key].target"
          :status="store.metrics.walmart[key].status"
          :unit="'%'"
        />
      </template>
    </div>

    <!-- 卡片底部 -->
    <div class="card-footer">
      <div class="sync-info">
        <span class="sync-time">📊 最后同步: {{ formatTime(store.lastSyncAt) }}</span>
        <span v-if="store.dataExpiredDays > 0" class="expired-tag">
          ⏰ 数据已过期 {{ store.dataExpiredDays }} 天
        </span>
      </div>
      <a-button size="small" type="link" disabled>详情 →</a-button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import PlatformTag from '@/components/PlatformTag.vue'
import MetricRow from './MetricRow.vue'

const props = defineProps({
  store: { type: Object, required: true }
})

const METRIC_LABELS = {
  amazon: {
    lsr: '迟发率',
    otdr: '准时交货率',
    vtr: '有效追踪率',
    pcr: '预配送取消率'
  },
  walmart: {
    onTimeDelivery: '准时交付',
    validTracking: '有效跟踪',
    cancellationRate: '取消率',
    onTimeShip: '按时发货'
  }
}

const hasWarning = computed(() => {
  const metrics = props.store.metrics[props.store.platform]
  return Object.values(metrics).some(m => m.status === 'warning')
})

function formatTime(timeStr) {
  return timeStr.slice(5, 16).replace(' ', ' ')  // "06-30 06:00"
}
</script>

<style scoped>
.store-performance-card {
  border: 1px solid #d9d9d9;
  border-radius: 8px;
  padding: 16px;
  background: #fff;
  transition: all 0.3s;
}

.store-performance-card.has-warning {
  border-color: #ff4d4f;
  box-shadow: 0 0 0 2px rgba(255, 77, 79, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.shop-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.shop-name {
  font-weight: 600;
  font-size: 14px;
}

.order-count {
  color: #8c98a8;
  font-size: 12px;
}

.metrics-section {
  margin-bottom: 12px;
}

.section-title {
  font-size: 12px;
  color: #8c98a8;
  margin-bottom: 8px;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
}

.sync-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.sync-time {
  font-size: 12px;
  color: #8c98a8;
}

.expired-tag {
  font-size: 12px;
  color: #faad14;
  font-weight: 500;
}
</style>
```

### 6.3 MetricRow 组件（指标行）

```vue
<template>
  <div class="metric-row" :class="`status-${status}`">
    <span class="metric-label">{{ METRIC_STATUS[status].icon }} {{ label }}</span>
    <span class="metric-value">
      {{ value.toFixed(1) }}{{ unit }} / {{ target }}{{ unit }}
    </span>
  </div>
</template>

<script setup>
import { METRIC_STATUS } from '@/mock/storePerformance'

defineProps({
  label: String,
  value: Number,
  target: Number,
  status: String,  // 'normal' | 'warning'
  unit: { type: String, default: '%' }
})
</script>

<style scoped>
.metric-row {
  display: flex;
  justify-content: space-between;
  padding: 6px 0;
  font-size: 13px;
}

.metric-label {
  color: #262626;
}

.metric-value {
  font-weight: 500;
}

.status-warning .metric-value {
  color: #ff4d4f;
}

.status-normal .metric-value {
  color: #52c41a;
}
</style>
```

---

## 7. Mock 数据实现

### 7.1 Mock 数据生成策略

第一期使用 Mock 数据，基于真实业务规模（56 店铺）生成模拟数据：

**生成规则**:
1. **店铺列表**: 基于 `订单数据_26062300006304.xlsx` 提取的真实店铺名
2. **订单量**: 从真实数据统计的最近 30 天订单量
3. **指标数值**: 随机生成，但保证：
   - 80% 店铺正常（绿色）
   - 15% 店铺有 1 个指标异常（红色）
   - 5% 店铺有 2+ 个指标异常
4. **异常店铺**: 优先在高单量店铺中生成异常（模拟真实场景）

### 7.2 完整 Mock 数据文件

```javascript
// src/mock/storePerformance.js

// 从真实订单数据提取的店铺列表（Top 20）
const REAL_STORES = [
  { name: 'SERWALL_US', platform: 'amazon', orders: 511 },
  { name: 'SHENGSHENG_US', platform: 'amazon', orders: 239 },
  { name: 'AODU_US', platform: 'amazon', orders: 212 },
  { name: 'VisionVortex_LOS', platform: 'lowes', orders: 131 },
  { name: 'BOXIAO_US', platform: 'amazon', orders: 113 },
  { name: 'CHIMENG_US', platform: 'amazon', orders: 86 },
  { name: 'WENNA_US_WAM', platform: 'walmart', orders: 65 },
  { name: 'LUNARREST_TM', platform: 'temu', orders: 56 },
  { name: 'REXUN_US', platform: 'amazon', orders: 55 },
  { name: 'YOHO_WF', platform: 'wayfair', orders: 53 },
  { name: 'VisionVortex_HD', platform: 'homedepot', orders: 46 },
  { name: 'DIYFAIROUTDOOR_TK', platform: 'tiktok', orders: 44 },
  { name: 'BOXIAO_US_WAM', platform: 'walmart', orders: 42 },
  { name: 'ONEP-BOAHAUS-Dropship-US', platform: 'amazon', orders: 33 },
  { name: 'NATURION_US_WAM', platform: 'walmart', orders: 29 },
  { name: 'AK77_LOS', platform: 'lowes', orders: 24 },
  { name: 'Chewy_US', platform: 'other', orders: 22 },
  { name: 'HomeLoom_TM', platform: 'temu', orders: 19 },
  { name: 'KUMAN_US', platform: 'amazon', orders: 18 },
  { name: 'FUNDAZE_US_WAM', platform: 'walmart', orders: 18 }
]

// 生成 Amazon 指标（带随机异常）
function generateAmazonMetrics(shopName, orderCount) {
  const isHighVolume = orderCount > 100
  const shouldHaveIssue = isHighVolume ? Math.random() < 0.25 : Math.random() < 0.1

  const metrics = {
    lsr: generateMetric(1.5, 2.5, 2.5, 'lower', shouldHaveIssue && Math.random() < 0.3),
    otdr: generateMetric(92, 98, 95, 'higher', shouldHaveIssue && Math.random() < 0.5),
    vtr: generateMetric(93, 99, 95, 'higher', shouldHaveIssue && Math.random() < 0.3),
    pcr: generateMetric(0.5, 2.5, 2.5, 'lower', shouldHaveIssue && Math.random() < 0.2)
  }

  return { amazon: metrics }
}

// 生成 Walmart 指标
function generateWalmartMetrics(shopName, orderCount) {
  const isHighVolume = orderCount > 40
  const shouldHaveIssue = isHighVolume ? Math.random() < 0.2 : Math.random() < 0.08

  const metrics = {
    onTimeDelivery: generateMetric(93, 99, 95, 'higher', shouldHaveIssue && Math.random() < 0.4),
    validTracking: generateMetric(94, 99, 95, 'higher', shouldHaveIssue && Math.random() < 0.3),
    cancellationRate: generateMetric(0.5, 2.5, 2, 'lower', shouldHaveIssue && Math.random() < 0.2),
    onTimeShip: generateMetric(97, 100, 99, 'higher', shouldHaveIssue && Math.random() < 0.3)
  }

  return { walmart: metrics }
}

// 生成单个指标（带异常控制）
function generateMetric(min, max, target, direction, forceIssue) {
  let value

  if (forceIssue) {
    // 生成异常值
    if (direction === 'higher') {
      value = target - (Math.random() * 3 + 0.5)  // 低于目标
    } else {
      value = target + (Math.random() * 1.5 + 0.3)  // 高于目标
    }
  } else {
    // 生成正常值
    value = min + Math.random() * (max - min)
  }

  const status = checkStatus(value, target, direction)

  return {
    value: Number(value.toFixed(2)),
    target,
    status
  }
}

// 判断指标状态
function checkStatus(value, target, direction) {
  if (direction === 'higher') {
    return value >= target ? 'normal' : 'warning'
  } else {
    return value <= target ? 'normal' : 'warning'
  }
}

// 生成完整店铺列表
export const STORE_PERFORMANCE_DATA = REAL_STORES
  .filter(s => ['amazon', 'walmart'].includes(s.platform))  // 第一期只支持这两个平台
  .map(s => ({
    id: `${s.platform}_${s.name.toLowerCase()}`,
    platform: s.platform,
    platformName: s.platform === 'amazon' ? '亚马逊' : '沃尔玛',
    shopName: s.name,
    shopAccount: `${s.name.toLowerCase()}@example.com`,
    orderCount30d: s.orders,
    lastSyncAt: '2026-07-08 06:00:00',
    dataExpiredDays: 0,
    metrics: s.platform === 'amazon'
      ? generateAmazonMetrics(s.name, s.orders)
      : generateWalmartMetrics(s.name, s.orders),
    reportPeriod: '最近 30 天'
  }))

// 指标状态样式
export const METRIC_STATUS = {
  normal: { icon: '✅', color: '#52c41a', text: '正常' },
  warning: { icon: '⚠️', color: '#ff4d4f', text: '超标' },
  expired: { icon: '⏰', color: '#faad14', text: '过期' }
}

// 导出汇总统计
export function getStoreSummary(stores) {
  const total = stores.length
  const warnings = stores.filter(s => {
    const metrics = s.metrics[s.platform]
    return Object.values(metrics).some(m => m.status === 'warning')
  }).length

  return {
    total,
    normal: total - warnings,
    warning: warnings
  }
}
```

---

## 8. 异常处理与容错

### 8.1 异常场景定义

| 场景 | 触发条件 | 处理策略 | UI 表现 |
|------|---------|---------|---------|
| **API 调用失败** | HTTP 500、超时、网络错误 | 显示旧数据 + "数据已过期 X 天" | ⏰ 黄色标记 |
| **Token 过期** | 401 Unauthorized | 提示"需重新授权" | 🔒 红色标记 + 跳转授权页 |
| **数据异常** | OTDR = 0% 或 150% | 标记"数据异常，请人工核查" | ❓ 橙色标记 |
| **连续 3 天失败** | dataExpiredDays > 3 | 显示旧数据 + 突出警告 | ⏰ 红色闪烁 |
| **连续 7 天失败** | dataExpiredDays > 7 | 隐藏该店铺或标记"数据过旧，不可信" | 灰色禁用 |

### 8.2 容错逻辑流程图

```
手动刷新 / 定时任务触发
        ↓
    调用平台 API
        ↓
    ┌───────────┐
    │ 成功？    │
    └─┬─────┬───┘
      Yes   No
      ↓     ↓
  ┌─────┐ ┌──────────────┐
  │更新 │ │使用缓存数据   │
  │数据 │ │dataExpiredDays++│
  └─────┘ └──────────────┘
      ↓         ↓
  ┌──────────────┐
  │ 数据校验     │
  │ 0% < value < 100%?│
  └─┬──────┬─────┘
    Yes   No
    ↓     ↓
  正常  标记"数据异常"
```

### 8.3 错误处理代码示例

```javascript
// src/utils/apiErrorHandler.js

export async function fetchStoreMetrics(shopId, platform) {
  try {
    const response = await callPlatformAPI(shopId, platform)

    // 数据校验
    const validated = validateMetrics(response.data, platform)

    if (!validated.isValid) {
      console.warn(`店铺 ${shopId} 数据异常:`, validated.errors)
      return {
        success: false,
        useCache: true,
        reason: 'DATA_INVALID',
        errors: validated.errors
      }
    }

    return {
      success: true,
      data: validated.data,
      syncAt: new Date().toISOString()
    }

  } catch (error) {
    console.error(`店铺 ${shopId} API 调用失败:`, error)

    // 根据错误类型决定策略
    if (error.status === 401) {
      return {
        success: false,
        useCache: false,
        reason: 'AUTH_EXPIRED',
        message: '授权已过期，请重新配置'
      }
    }

    return {
      success: false,
      useCache: true,
      reason: 'API_ERROR',
      message: error.message
    }
  }
}

// 数据校验
function validateMetrics(data, platform) {
  const errors = []

  if (platform === 'amazon') {
    if (data.otdr < 0 || data.otdr > 100) {
      errors.push('OTDR 数值异常')
    }
    if (data.lsr < 0 || data.lsr > 100) {
      errors.push('LSR 数值异常')
    }
  }

  return {
    isValid: errors.length === 0,
    data,
    errors
  }
}
```

---

## 9. 权限控制

### 9.1 权限规则

基于现有 OMS 权限体系（已在"权限管理"页面配置）：

| 角色 | 可见范围 | 操作权限 |
|------|---------|---------|
| **运营专员** | 只看自己负责的店铺（3-5 个） | 查看、手动刷新 |
| **运营主管** | 看所有店铺（56 个） | 查看、手动刷新 |
| **物流主管** | 看所有店铺 | 查看、手动刷新 |
| **系统管理员** | 看所有店铺 | 查看、刷新、配置 |

### 9.2 权限过滤逻辑

```javascript
// src/composables/useStorePermission.js

import { computed } from 'vue'
import { useUserStore } from '@/stores/user'
import { STORE_PERFORMANCE_DATA } from '@/mock/storePerformance'

export function useStorePermission() {
  const userStore = useUserStore()

  // 获取当前用户有权限的店铺列表
  const authorizedStores = computed(() => {
    const user = userStore.currentUser

    // 主管/管理员：看全部
    if (['ops_manager', 'admin'].includes(user.role)) {
      return STORE_PERFORMANCE_DATA
    }

    // 运营专员：只看自己的店铺
    if (user.role === 'ops_staff') {
      const myShopIds = user.permissions.shops || []  // ['amazon_serwall_us', 'walmart_wenna_us_wam']
      return STORE_PERFORMANCE_DATA.filter(s => myShopIds.includes(s.id))
    }

    return []
  })

  return {
    authorizedStores
  }
}
```

---

## 10. 验收标准

### 10.1 功能验收清单

| 编号 | 验收项 | 验收标准 | 优先级 |
|------|-------|---------|--------|
| AC01 | 模块位置 | 在"每日业绩"与"SKU 库存"之间插入 | P0 |
| AC02 | 卡片展示 | 按平台分组，卡片按订单量降序排列 | P0 |
| AC03 | 指标显示 | Amazon 4 指标、Walmart 4 指标正确显示 | P0 |
| AC04 | 异常标识 | 超标指标 ⚠️ 红色，正常指标 ✅ 绿色 | P0 |
| AC05 | 汇总信息 | 顶部显示"🔴 X 异常 / 🟢 Y 正常" | P1 |
| AC06 | 手动刷新 | 点击刷新按钮，5-10 秒后数据更新 | P0 |
| AC07 | 权限过滤 | 运营专员只看自己店铺，主管看全部 | P0 |
| AC08 | 响应速度 | 页面加载 < 2 秒，刷新 < 10 秒 | P0 |
| AC09 | Mock 数据 | 56 店铺数据，80% 正常，20% 异常 | P0 |
| AC10 | 数据存储 | LocalStorage 存储历史快照（模拟） | P1 |

### 10.2 UI 验收截图（期望效果）

```
┌─────────────────────────────────────────────────────────┐
│  店铺绩效监控            🔴 3 异常 / 🟢 11 正常  [🔄 刷新全部] │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  🛒 Amazon 店铺 (9 个)                                  │
│  ┌──────────────┬──────────────┬──────────────┐        │
│  │ SERWALL_US   │ SHENGSHENG_US│ AODU_US      │        │
│  │ 511 单       │ 239 单       │ 212 单       │        │
│  │ ────────     │ ────────     │ ────────     │        │
│  │⚠️迟发率 1.8%  │✅迟发率 1.5%  │✅迟发率 2.0%  │        │
│  │⚠️OTDR 94.2%  │✅OTDR 96.5%  │✅OTDR 95.8%  │        │
│  │✅VTR 96.5%   │✅VTR 97.2%   │⚠️VTR 93.5%   │        │
│  │✅取消率 2.1%  │✅取消率 1.8%  │✅取消率 2.0%  │        │
│  │ ────────     │ ────────     │ ────────     │        │
│  │📊06-30 06:00│📊06-30 06:00│📊06-30 06:00│        │
│  │     [详情 →] │     [详情 →] │     [详情 →] │        │
│  └──────────────┴──────────────┴──────────────┘        │
│                                                         │
│  🏪 Walmart 店铺 (5 个)                                 │
│  ┌──────────────┬──────────────┬──────────────┐        │
│  │ WENNA_US_WAM │ BOXIAO_US_WAM│ NATURION_US  │        │
│  │ 65 单        │ 42 单        │ 29 单        │        │
│  │ ────────     │ ────────     │ ────────     │        │
│  │✅准时交付96.5%│✅准时交付97.0%│✅准时交付95.5%│        │
│  │✅有效跟踪97.2%│✅有效跟踪96.8%│✅有效跟踪95.2%│        │
│  │✅取消率 1.5% │✅取消率 1.2% │✅取消率 1.8% │        │
│  │⚠️按时发货98.8%│✅按时发货99.2%│✅按时发货99.0%│        │
│  └──────────────┴──────────────┴──────────────┘        │
└─────────────────────────────────────────────────────────┘
```

---

## 11. 风险与限制

### 11.1 技术风险

| 风险 | 影响 | 缓解措施 | 状态 |
|------|------|---------|------|
| **Amazon SP-API 复杂度** | 报告异步生成，需轮询 | 第一期用 Mock，第二期再实现 | ✅ 已规避 |
| **Walmart 按时发货字段缺失** | API 文档未明确此字段 | 待技术调研，可能需另外调用 API | ⚠️ 待确认 |
| **API 速率限制** | Amazon 15次/分钟，56 店铺需 4 分钟 | 分批同步，增加进度提示 | ⚠️ 需设计 |
| **数据过期无感知** | 用户看旧数据但不知道 | 突出显示"已过期 X 天" | ✅ 已设计 |

### 11.2 业务风险

| 风险 | 影响 | 缓解措施 |
|------|------|---------|
| **平台 API 变更** | 字段名或结构变化导致解析失败 | 版本号管理，兼容多版本 |
| **店铺授权失效** | Token 过期无法同步 | 定期检查授权状态，提前提醒 |
| **指标定义变化** | 平台调整目标值（如 OTDR 95% → 97%） | 目标值可配置，不写死 |

### 11.3 第一期限制（Non-goals）

以下功能**第一期不做**，留待后续迭代：

| 功能 | 原因 | 计划 |
|------|------|------|
| 真实 API 对接 | 后端未就绪 | 第二期 |
| 趋势图展示 | 需历史数据积累 | 第二期 |
| 根因分析（钻取订单） | 需订单关联逻辑 | 第二期 |
| 邮件/钉钉告警 | 需通知服务 | 第三期 |
| 自定义指标阈值 | 需配置界面 | 第三期 |
| 其他平台（TEMU/TikTok） | 优先级低 | 第三期 |

---

## 12. 后续迭代规划

### 第二期（预计 Q3 2026）

**主题**: 真实数据 + 趋势分析

- [ ] 后端 API 实现（Node.js / Python）
- [ ] 真实对接 Amazon SP-API + Walmart API
- [ ] 定时任务（Cron）每日 6:00 自动同步
- [ ] 历史数据库表实现
- [ ] 趋势图组件（ECharts 折线图）
- [ ] 根因分析：钻取到订单明细

### 第三期（预计 Q4 2026）

**主题**: 智能预警 + 平台扩展

- [ ] 异常自动告警（邮件/钉钉/企微）
- [ ] SLA 预警（距离阈值 < 1% 时黄灯）
- [ ] 自定义指标目标值
- [ ] 扩展支持 TEMU、TikTok、Wayfair 等平台
- [ ] 绩效报告导出（PDF/Excel）

---

## 附录

### A. 参考资料

- [Amazon SP-API 文档 - 绩效报告](https://developer-docs.amazon.com/sp-api/docs/report-type-values-performance)
- [Walmart API 文档 - Valid Tracking Rate](https://developer.walmart.com/us-marketplace/docs/valid-tracking-rate-summaries)
- [OMS-Pro 现有权限体系](../prd-oms-order-management-executable-2026-06-03.md#11-权限模型规格)

### B. 变更记录

| 日期 | 版本 | 变更内容 | 作者 |
|------|------|---------|------|
| 2026-07-08 | v1.0 | 初始版本，完成发现访谈 | 产品战略团队 |

---

**下一步行动**:

1. ✅ 技术评审（前端团队 + 后端团队）
2. ⏳ UI 设计评审（与现有驾驶舱风格统一）
3. ⏳ 开发排期（预计 2 周）
4. ⏳ 联调测试（Mock 数据）
5. ⏳ 用户验收（运营团队试用）

**规格文档已完成！** 📝
