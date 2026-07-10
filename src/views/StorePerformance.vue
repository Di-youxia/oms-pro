<template>
  <div class="perf-page">
    <!-- 顶部操作条 -->
    <div class="perf-head">
      <div class="head-left">
        <span class="title">店铺绩效看板</span>
        <a-tag color="blue" class="head-tag">自发货 · 美国站</a-tag>
      </div>
      <div class="head-right">
        <span class="muted">最近同步：{{ lastSyncTime }}</span>
        <a-tag v-if="syncing" color="processing" class="syncing-tag">
          <SyncOutlined spin /> 同步中
        </a-tag>
        <a-button type="primary" size="small" :disabled="syncing" @click="onSyncNow">
          <template #icon><ReloadOutlined /></template>立即同步
        </a-button>
      </div>
    </div>

    <!-- 筛选区 -->
    <div class="perf-filter">
      <a-radio-group v-model:value="timeRange" size="small" button-style="solid">
        <a-radio-button value="1">今天</a-radio-button>
        <a-radio-button value="7">最近 7 天</a-radio-button>
        <a-radio-button value="30">最近 30 天</a-radio-button>
        <a-radio-button value="custom">自定义</a-radio-button>
      </a-radio-group>
      <a-range-picker v-if="timeRange === 'custom'" v-model:value="customRange" size="small" style="width: 240px" />
      <span class="filter-label">站点：</span>
      <a-select v-model:value="site" size="small" style="width: 110px" :options="siteOptions" />
      <span class="filter-label">事业部：</span>
      <a-select v-model:value="buFilter" size="small" style="width: 160px" :options="buOptions" allow-clear placeholder="全部" />
      <span class="filter-label">状态：</span>
      <a-select v-model:value="statusFilter" size="small" style="width: 110px" :options="statusOptions" allow-clear placeholder="全部" />
    </div>

    <!-- 平台 Tab -->
    <a-tabs v-model:activeKey="activePlatform" class="perf-tabs" size="small">
      <a-tab-pane v-for="p in platforms" :key="p.key">
        <template #tab>
          <span>
            <span class="tab-name">{{ p.name }}</span>
            <a-badge v-if="platformBadge(p) > 0" :count="platformBadge(p)" :number-style="{ backgroundColor: '#ff4d4f' }" :offset="[6, -2]" />
          </span>
        </template>

        <!-- 平台 KPI 卡片墙（参考截图样式） -->
        <div class="kpi-wall">
          <div v-for="ind in p.indicators" :key="ind.key" class="kpi-card" :class="kpiStatusClass(platformValue(p, ind.key), ind)">
            <div class="kpi-title">{{ ind.name }}</div>
            <div class="kpi-period">{{ ind.period }}</div>
            <div class="kpi-value">
              <span class="num">{{ fmtVal(platformValue(p, ind.key)) }}</span>
              <span class="unit">{{ ind.unit }}</span>
            </div>
            <div class="kpi-std">{{ ind.desc }}</div>
            <div class="kpi-status">
              <a-tag v-if="kpiStatus(platformValue(p, ind.key), ind) === 'good'" color="success">
                <CheckCircleFilled /> 好的
              </a-tag>
              <a-tag v-else-if="kpiStatus(platformValue(p, ind.key), ind) === 'warn'" color="warning">
                <ExclamationCircleFilled /> 警视器
              </a-tag>
              <a-tag v-else-if="kpiStatus(platformValue(p, ind.key), ind) === 'bad'" color="error">
                <CloseCircleFilled /> 异常
              </a-tag>
              <a-tag v-else color="default">— 暂无数据</a-tag>
            </div>
            <div class="kpi-action">
              <a-button type="link" size="small" @click="focusIndicator(ind.key)">查看详情</a-button>
            </div>
          </div>
        </div>

        <!-- 店铺表格 -->
        <a-card size="small" class="store-card" :body-style="{ padding: 0 }">
          <template #title>
            <span class="store-card-title">店铺明细 · 共 {{ filteredStores(p).length }} 家 · 异常 {{ badStoreCount(p) }} 家</span>
          </template>
          <a-table
            :columns="storeColumns(p)"
            :data-source="filteredStores(p)"
            :pagination="false"
            size="small"
            row-key="code"
            :expand-row-by-click="true"
            :expanded-row-keys="expandedKeys"
            @expand="onExpand"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'storeName'">
                <span class="store-name">{{ record.name }}</span>
                <a-tag color="default" class="store-erp">{{ record.erp }}</a-tag>
              </template>
              <template v-else-if="column.key && column.key.startsWith('ind_')">
                <PerfCell :value="record.values[column.indKey]" :indicator="column.indicator" />
              </template>
              <template v-else-if="column.key === 'exceptionOrders'">
                <a-tag v-if="record.exceptionOrders > 0" color="red">{{ record.exceptionOrders }} 单</a-tag>
                <a-tag v-else color="green">0 单</a-tag>
              </template>
              <template v-else-if="column.key === 'lastSync'">
                <span class="muted">{{ lastSyncTime }}</span>
              </template>
              <template v-else-if="column.key === 'status'">
                <a-tag :color="storeStatus(record, p).color">{{ storeStatus(record, p).text }}</a-tag>
              </template>
            </template>

            <!-- 展开行：店铺级 KPI 卡 + 异常订单 mini 表 -->
            <template #expandedRowRender="{ record }">
              <div class="store-expand">
                <div class="expand-section-title">指标详情</div>
                <div class="kpi-wall mini">
                  <div v-for="ind in p.indicators" :key="ind.key" class="kpi-card mini" :class="kpiStatusClass(record.values[ind.key], ind)">
                    <div class="kpi-title">{{ ind.name }}</div>
                    <div class="kpi-value"><span class="num">{{ fmtVal(record.values[ind.key]) }}</span><span class="unit">{{ ind.unit }}</span></div>
                    <div class="kpi-std">{{ ind.desc }}</div>
                    <a-tag v-if="kpiStatus(record.values[ind.key], ind) === 'good'" color="success" size="small">好的</a-tag>
                    <a-tag v-else-if="kpiStatus(record.values[ind.key], ind) === 'warn'" color="warning" size="small">警视</a-tag>
                    <a-tag v-else-if="kpiStatus(record.values[ind.key], ind) === 'bad'" color="error" size="small">异常</a-tag>
                    <a-tag v-else size="small">暂无</a-tag>
                  </div>
                </div>

                <div class="expand-section-title">
                  异常订单
                  <a-tag color="red" v-if="record.orders.length > 0">{{ record.orders.length }} 单</a-tag>
                  <a-tag color="green" v-else>无</a-tag>
                </div>
                <a-table
                  v-if="record.orders.length > 0"
                  :columns="orderColumns"
                  :data-source="record.orders"
                  :pagination="false"
                  size="small"
                  row-key="orderId"
                  class="order-mini-table"
                >
                  <template #bodyCell="{ column, record: row }">
                    <template v-if="column.key === 'type'">
                      <a-tag color="volcano">{{ row.type }}</a-tag>
                    </template>
                    <template v-else-if="column.key === 'rule'">
                      <a-tag color="orange">{{ row.rule }}</a-tag>
                    </template>
                  </template>
                </a-table>
                <a-empty v-else description="暂无异常订单" :image="emptyImage" />
              </div>
            </template>
          </a-table>
        </a-card>
      </a-tab-pane>
    </a-tabs>
  </div>
</template>

<script setup>
import { ref, computed, h, watch } from 'vue'
import { message, Empty } from 'ant-design-vue'
import { useRoute } from 'vue-router'
import {
  ReloadOutlined, SyncOutlined,
  CheckCircleFilled, ExclamationCircleFilled, CloseCircleFilled
} from '@ant-design/icons-vue'
import { PERFORMANCE_PLATFORMS, computePlatformValues, getStatus } from '@/mock/storePerformance'

const emptyImage = Empty.PRESENTED_IMAGE_SIMPLE
const route = useRoute()

// 顶部状态
const platforms = PERFORMANCE_PLATFORMS
const activePlatform = ref(platforms[0].key)
const syncing = ref(false)
const lastSyncTime = ref(fmtNow())

function fmtNow() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}
function onSyncNow() {
  if (syncing.value) return
  syncing.value = true
  message.success('同步任务已提交，预计 2 分钟后完成')
  setTimeout(() => {
    syncing.value = false
    lastSyncTime.value = fmtNow()
    message.success('同步完成，绩效数据已刷新')
  }, 8000)
}

// 筛选
const timeRange = ref('7')
const customRange = ref([])
const site = ref('US')
const siteOptions = [
  { value: 'US', label: '美国 (US)' },
  { value: 'CA', label: '加拿大 (CA)', disabled: true },
  { value: 'MX', label: '墨西哥 (MX)', disabled: true }
]
const buFilter = ref(undefined)
const buOptions = computed(() => {
  const set = new Set()
  platforms.forEach((p) => p.stores.forEach((s) => set.add(s.bu)))
  return Array.from(set).map((v) => ({ value: v, label: v }))
})
const statusFilter = ref(undefined)
const statusOptions = [
  { value: 'good', label: '全部达标' },
  { value: 'warn', label: '存在警示' },
  { value: 'bad', label: '存在异常' }
]

// 平台层指标值（按店铺均值）
function platformValue(p, indKey) {
  const cache = platformValuesCache.value[p.key] || (platformValuesCache.value[p.key] = computePlatformValues(p.stores, p.indicators))
  return cache[indKey]
}
const platformValuesCache = ref({})

// 状态判定（包装 getStatus）
function kpiStatus(value, ind) { return getStatus(value, ind) }
function kpiStatusClass(value, ind) { return `s-${kpiStatus(value, ind)}` }
function fmtVal(v) {
  if (v == null) return '—'
  return Number(v).toFixed(v >= 10 ? 1 : 2)
}

// 店铺整体状态：任一指标 bad → 异常；任一 warn → 警示；否则 达标
function storeStatus(store, p) {
  let hasBad = false, hasWarn = false, hasData = false
  p.indicators.forEach((ind) => {
    const v = store.values[ind.key]
    if (v == null) return
    hasData = true
    const s = getStatus(v, ind)
    if (s === 'bad') hasBad = true
    else if (s === 'warn') hasWarn = true
  })
  if (!hasData) return { text: '暂无数据', color: 'default' }
  if (hasBad) return { text: '异常', color: 'error' }
  if (hasWarn) return { text: '警示', color: 'warning' }
  return { text: '达标', color: 'success' }
}

function platformBadge(p) {
  return p.stores.filter((s) => storeStatus(s, p).text === '异常').length
}
function badStoreCount(p) {
  return p.stores.filter((s) => storeStatus(s, p).text === '异常').length
}

function filteredStores(p) {
  let arr = p.stores.filter((s) => s.site === site.value)
  if (buFilter.value) arr = arr.filter((s) => s.bu === buFilter.value)
  if (statusFilter.value) arr = arr.filter((s) => {
    const st = storeStatus(s, p).text
    if (statusFilter.value === 'good') return st === '达标'
    if (statusFilter.value === 'warn') return st === '警示'
    if (statusFilter.value === 'bad') return st === '异常'
    return true
  })
  return arr
}

// 表格列
function storeColumns(p) {
  const indCols = p.indicators.map((ind) => ({
    title: `${ind.name} (${ind.key})`,
    key: `ind_${ind.key}`,
    indKey: ind.key,
    indicator: ind,
    width: 110,
    align: 'center'
  }))
  return [
    { title: '店铺', key: 'storeName', width: 180, fixed: 'left' },
    { title: '站点', dataIndex: 'site', width: 60 },
    { title: '事业部', dataIndex: 'bu', width: 130 },
    ...indCols,
    { title: '异常订单', key: 'exceptionOrders', width: 90, align: 'center' },
    { title: '最近同步', key: 'lastSync', width: 130 },
    { title: '状态', key: 'status', width: 80, align: 'center', fixed: 'right' }
  ]
}

const orderColumns = [
  { title: '订单号', dataIndex: 'orderId', width: 180 },
  { title: '下单时间', dataIndex: 'orderTime', width: 130 },
  { title: '应发货时间', dataIndex: 'dueShipTime', width: 130 },
  { title: '实际发货', dataIndex: 'actualShipTime', width: 130 },
  { title: '物流上网', dataIndex: 'trackingTime', width: 130 },
  { title: '命中规则', key: 'rule', width: 140 },
  { title: '异常类型', key: 'type', width: 110 },
  { title: '原因', dataIndex: 'reason', ellipsis: true },
  { title: '处置建议', dataIndex: 'suggest', ellipsis: true }
]

// 展开行
const expandedKeys = ref([])
function onExpand(expanded, record) {
  if (expanded) expandedKeys.value = [...expandedKeys.value, record.code]
  else expandedKeys.value = expandedKeys.value.filter((k) => k !== record.code)
}

function applyRouteSelection() {
  const platform = typeof route.query.platform === 'string' ? route.query.platform : ''
  const shop = typeof route.query.shop === 'string' ? route.query.shop : ''

  if (platform && platforms.some((item) => item.key === platform)) {
    activePlatform.value = platform
  }

  if (!shop) return

  const currentPlatform = platforms.find((item) => item.key === activePlatform.value)
  if (!currentPlatform) return

  const matchedStore = currentPlatform.stores.find((item) =>
    item.erp === shop || item.code === shop || item.name === shop
  )

  if (matchedStore) {
    expandedKeys.value = [matchedStore.code]
  }
}

function focusIndicator(key) {
  message.info(`已在下方店铺表高亮 ${key} 列（原型示意）`)
}

// 内联绩效单元格组件（用 render function 简化）
const PerfCell = {
  props: ['value', 'indicator'],
  setup(props) {
    return () => {
      if (props.value == null) return h('span', { class: 'cell-na' }, '—')
      const st = getStatus(props.value, props.indicator)
      const cls = `cell-val s-${st}`
      const num = Number(props.value).toFixed(props.value >= 10 ? 1 : 2)
      return h('span', { class: cls }, `${num}${props.indicator.unit}`)
    }
  }
}

watch(
  () => [route.query.platform, route.query.shop],
  () => {
    applyRouteSelection()
  },
  { immediate: true }
)
</script>

<style scoped>
.perf-page { padding: 4px; }
.perf-head {
  display: flex; align-items: center; justify-content: space-between;
  padding: 8px 12px; background: #fff; border-radius: 4px; margin-bottom: 8px;
}
.head-left { display: flex; align-items: center; gap: 10px; }
.title { font-size: 16px; font-weight: 600; color: #1f1f1f; }
.head-tag { font-size: 12px; }
.head-right { display: flex; align-items: center; gap: 12px; }
.muted { color: #8c8c8c; font-size: 12px; }
.syncing-tag { margin: 0; }

.perf-filter {
  display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
  padding: 8px 12px; background: #fff; border-radius: 4px; margin-bottom: 8px;
}
.filter-label { font-size: 12px; color: #595959; margin-left: 6px; }

.perf-tabs { background: #fff; border-radius: 4px; padding: 0 12px; }
.perf-tabs :deep(.ant-tabs-nav) { margin-bottom: 8px; }
.tab-name { font-weight: 500; }

/* KPI 卡片墙 */
.kpi-wall { display: flex; flex-wrap: wrap; gap: 10px; padding: 8px 0 14px; }
.kpi-card {
  flex: 0 0 calc((100% - 50px) / 6);
  min-width: 180px;
  background: #fff; border: 1px solid #e8e8e8; border-radius: 6px;
  padding: 12px 14px; display: flex; flex-direction: column; gap: 4px;
  transition: border-color .2s, box-shadow .2s;
}
.kpi-card:hover { box-shadow: 0 2px 8px rgba(0,0,0,.06); }
.kpi-card.s-good { border-left: 3px solid #52c41a; }
.kpi-card.s-warn { border-left: 3px solid #faad14; }
.kpi-card.s-bad { border-left: 3px solid #ff4d4f; }
.kpi-card.s-na { border-left: 3px solid #d9d9d9; }
.kpi-title { font-size: 14px; font-weight: 600; color: #1f1f1f; }
.kpi-period { font-size: 12px; color: #8c8c8c; }
.kpi-value { display: flex; align-items: baseline; gap: 2px; margin: 4px 0 2px; }
.kpi-value .num { font-size: 24px; font-weight: 700; color: #1f1f1f; line-height: 1.1; }
.kpi-value .unit { font-size: 14px; color: #595959; }
.kpi-std { font-size: 12px; color: #8c8c8c; }
.kpi-status { margin-top: 4px; }
.kpi-action { margin-top: auto; text-align: right; }
.kpi-action :deep(.ant-btn) { padding: 0; height: auto; }

.kpi-wall.mini { padding: 4px 0 10px; }
.kpi-card.mini { padding: 8px 10px; min-width: 140px; flex: 0 0 calc((100% - 50px) / 6); }
.kpi-card.mini .kpi-value .num { font-size: 18px; }

/* 店铺表格 */
.store-card { margin-top: 8px; margin-bottom: 12px; }
.store-card-title { font-size: 13px; font-weight: 600; }
.store-name { font-weight: 600; color: #1f1f1f; margin-right: 6px; }
.store-erp { font-size: 11px; color: #8c8c8c; }

/* 表格单元格状态色 */
:deep(.cell-val) { font-weight: 600; font-variant-numeric: tabular-nums; }
:deep(.cell-val.s-good) { color: #52c41a; }
:deep(.cell-val.s-warn) { color: #faad14; }
:deep(.cell-val.s-bad) { color: #ff4d4f; }
:deep(.cell-na) { color: #bfbfbf; }

/* 展开区域 */
.store-expand { padding: 8px 4px 4px; background: #fafafa; border-radius: 4px; }
.expand-section-title {
  font-size: 13px; font-weight: 600; color: #1f1f1f;
  margin: 6px 0 6px; display: flex; align-items: center; gap: 6px;
}
.order-mini-table :deep(.ant-table-thead > tr > th) { background: #f0f5ff; font-size: 12px; }
</style>
