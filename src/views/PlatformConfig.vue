<template>
  <div class="page-card">
    <div class="head">
      <span class="title">平台配置 · 适配器管理（13 平台）</span>
      <a-button type="primary">新增平台适配器</a-button>
    </div>

    <a-table :columns="columns" :data-source="rows" row-key="value" size="small" bordered :pagination="false">
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'platform'">
          <PlatformTag :platform="record.value" /> <span class="muted">{{ record.label }}</span>
        </template>
        <template v-else-if="column.key === 'mode'">
          <a-tag :color="record.mode === 'Webhook' ? 'green' : 'blue'">{{ record.mode }}</a-tag>
        </template>
        <template v-else-if="column.key === 'health'">
          <a-badge :status="record.health === '正常' ? 'success' : record.health === '限流' ? 'warning' : 'error'" :text="record.health" />
        </template>
        <template v-else-if="column.key === 'enabled'">
          <a-switch :checked="record.enabled" size="small" />
        </template>
        <template v-else-if="column.key === 'action'">
          <a-space><a class="cell-link">编辑</a><a class="cell-link">状态映射</a><a class="cell-link">测试</a></a-space>
        </template>
      </template>
    </a-table>
  </div>
</template>

<script setup>
import PlatformTag from '@/components/PlatformTag.vue'
import { PLATFORMS } from '@/mock/constants'

const modes = ['Webhook', '轮询(5min)']
const healths = ['正常', '正常', '限流', '密钥过期']
const rows = PLATFORMS.map((p, i) => ({
  ...p,
  mode: modes[i % modes.length],
  interval: i % 2 === 0 ? '实时' : '300s',
  qps: 10 + (i % 5),
  health: healths[i % healths.length],
  enabled: i % 7 !== 0
}))

const columns = [
  { title: '平台', key: 'platform', width: 180 },
  { title: '拉取模式', key: 'mode', width: 120 },
  { title: '轮询间隔', dataIndex: 'interval', width: 100 },
  { title: 'QPS', dataIndex: 'qps', width: 80 },
  { title: 'API 健康', key: 'health', width: 120 },
  { title: '启用', key: 'enabled', width: 80 },
  { title: '操作', key: 'action', width: 180 }
]
</script>

<style scoped>
.head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
.title { font-size: 15px; font-weight: 600; }
.muted { color: #5a6678; }
</style>
