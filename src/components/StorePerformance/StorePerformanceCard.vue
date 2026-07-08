<template>
  <div class="store-performance-card" :class="{ 'has-warning': hasWarning }">
    <!-- 卡片头部 -->
    <div class="card-header">
      <div class="shop-info">
        <span class="platform-tag" :class="`platform-${platform}`">{{ platformName }}</span>
        <span class="shop-name">{{ store.name }}</span>
      </div>
      <div class="order-count">{{ store.exceptionOrders }} 单异常</div>
    </div>

    <!-- 核心指标 -->
    <div class="metrics-section">
      <div class="metric-row" v-for="indicator in displayIndicators" :key="indicator.key">
        <div class="metric-label">
          <span :class="`status-icon status-${getMetricStatus(store.values[indicator.key], indicator)}`">
            {{ getStatusIcon(getMetricStatus(store.values[indicator.key], indicator)) }}
          </span>
          <span>{{ indicator.name }}</span>
        </div>
        <div class="metric-value" :class="`status-${getMetricStatus(store.values[indicator.key], indicator)}`">
          {{ formatValue(store.values[indicator.key]) }}{{ indicator.unit }} / {{ indicator.threshold }}{{ indicator.unit }}
        </div>
      </div>
    </div>

    <!-- 卡片底部 -->
    <div class="card-footer">
      <div class="sync-info">
        <span class="sync-time">📊 最近30天数据</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { AMAZON_INDICATORS, WALMART_INDICATORS } from '@/mock/storePerformance'

const props = defineProps({
  store: { type: Object, required: true },
  platform: { type: String, required: true }
})

const platformName = computed(() => {
  return props.platform === 'amazon' ? '亚马逊' : '沃尔玛'
})

const displayIndicators = computed(() => {
  return props.platform === 'amazon' ? AMAZON_INDICATORS : WALMART_INDICATORS.slice(0, 4)
})

const hasWarning = computed(() => {
  return displayIndicators.value.some(ind => {
    const status = getMetricStatus(props.store.values[ind.key], ind)
    return status === 'warn' || status === 'bad'
  })
})

function getMetricStatus(value, indicator) {
  if (value == null) return 'na'
  const v = Number(value)
  if (indicator.op === 'gte') {
    if (v >= indicator.warn) return 'good'
    if (v >= indicator.threshold) return 'warn'
    return 'bad'
  } else {
    if (v <= indicator.warn) return 'good'
    if (v <= indicator.threshold) return 'warn'
    return 'bad'
  }
}

function getStatusIcon(status) {
  const icons = {
    good: '✅',
    warn: '⚠️',
    bad: '🔴',
    na: '—'
  }
  return icons[status] || '—'
}

function formatValue(value) {
  if (value == null) return '—'
  return Number(value).toFixed(2)
}
</script>

<style scoped>
.store-performance-card {
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 16px;
  background: #fff;
  transition: all 0.3s;
  height: 100%;
  display: flex;
  flex-direction: column;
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
  flex: 1;
  min-width: 0;
}

.platform-tag {
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}

.platform-amazon {
  background: #fff3e0;
  color: #ff9800;
}

.platform-walmart {
  background: #e3f2fd;
  color: #2196f3;
}

.shop-name {
  font-weight: 600;
  font-size: 14px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.order-count {
  color: #8c98a8;
  font-size: 12px;
  white-space: nowrap;
}

.metrics-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.metric-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 0;
  font-size: 13px;
}

.metric-label {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #262626;
}

.status-icon {
  font-size: 14px;
}

.metric-value {
  font-weight: 500;
  text-align: right;
}

.status-good .metric-value,
.metric-value.status-good {
  color: #52c41a;
}

.status-warn .metric-value,
.metric-value.status-warn {
  color: #faad14;
}

.status-bad .metric-value,
.metric-value.status-bad {
  color: #ff4d4f;
}

.status-na .metric-value,
.metric-value.status-na {
  color: #8c8c8c;
}

.card-footer {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
}

.sync-time {
  font-size: 12px;
  color: #8c98a8;
}
