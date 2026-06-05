<template>
  <div class="dashboard">
    <a-row :gutter="10">
      <a-col v-for="k in kpis" :key="k.label" :span="6">
        <a-card size="small">
          <a-statistic :title="k.label" :value="k.value" :suffix="k.suffix" :value-style="{ color: k.color }" />
          <div class="kpi-sub">{{ k.sub }}</div>
        </a-card>
      </a-col>
    </a-row>

    <a-row :gutter="10" class="mt">
      <a-col :span="12">
        <a-card size="small" title="订单履约全景">
          <a-table :columns="statusCols" :data-source="statusDist" size="small" :pagination="false">
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'bar'">
                <a-progress :percent="record.pct" :stroke-color="record.color" size="small" />
              </template>
            </template>
          </a-table>
        </a-card>
      </a-col>
      <a-col :span="12">
        <a-card size="small" title="异常预警中心">
          <a-list size="small" :data-source="alerts">
            <template #renderItem="{ item }">
              <a-list-item>
                <a-tag :color="item.color">{{ item.level }}</a-tag>
                {{ item.text }}
                <template #actions><span class="muted">{{ item.count }} 单</span></template>
              </a-list-item>
            </template>
          </a-list>
        </a-card>
      </a-col>
    </a-row>

    <a-row :gutter="10" class="mt">
      <a-col :span="12">
        <a-card size="small" title="仓库协作效能">
          <a-table :columns="whCols" :data-source="whRows" size="small" :pagination="false" />
        </a-card>
      </a-col>
      <a-col :span="12">
        <a-card size="small" title="平台订单分布">
          <a-table :columns="pfCols" :data-source="pfRows" size="small" :pagination="false">
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'bar'">
                <a-progress :percent="record.pct" size="small" />
              </template>
            </template>
          </a-table>
        </a-card>
      </a-col>
    </a-row>
  </div>
</template>

<script setup>
import { ORDER_STATUS, WAREHOUSES, PLATFORMS } from '@/mock/constants'

const kpis = [
  { label: '今日订单总量', value: 12860, color: '#1677ff', sub: '较昨日 +8.2%' },
  { label: '履约率', value: 97.4, suffix: '%', color: '#52c41a', sub: '目标 ≥ 97%' },
  { label: '漏单率', value: 0.06, suffix: '%', color: '#52c41a', sub: '目标 ≤ 0.1%' },
  { label: '待处理异常', value: 38, color: '#f5222d', sub: 'P1: 6 / P2: 12' }
]

const statusCols = [
  { title: '状态', dataIndex: 'name', width: 110 },
  { title: '占比', key: 'bar' },
  { title: '数量', dataIndex: 'count', width: 80 }
]
const statusDist = [
  { name: '待审核', pct: 22, count: 2830, color: '#faad14' },
  { name: '仓库处理中', pct: 30, count: 3860, color: '#1677ff' },
  { name: '已出库', pct: 18, count: 2310, color: '#13c2c2' },
  { name: '运输中', pct: 16, count: 2050, color: '#722ed1' },
  { name: '已签收', pct: 14, count: 1810, color: '#52c41a' }
]

const alerts = [
  { level: 'P1', color: '#f5222d', text: '超 15 天未送达', count: 6 },
  { level: 'P2', color: '#fa8c16', text: '超 15 天未上网', count: 12 },
  { level: 'P3', color: '#fadb14', text: '超 7 天未上网', count: 20 },
  { level: 'P2', color: '#fa8c16', text: '冻结件待处理', count: 9 }
]

const whCols = [
  { title: '仓库', dataIndex: 'name' },
  { title: '今日订单', dataIndex: 'orders', width: 90 },
  { title: '出库率', dataIndex: 'rate', width: 80 },
  { title: '平均时效', dataIndex: 'lt', width: 90 }
]
const whRows = WAREHOUSES.map((w, i) => ({
  key: w.code, name: w.name,
  orders: 1200 - i * 130, rate: `${96 - i}%`, lt: `${1.2 + i * 0.3}d`
}))

const pfCols = [
  { title: '平台', dataIndex: 'name', width: 110 },
  { title: '占比', key: 'bar' },
  { title: '订单数', dataIndex: 'count', width: 80 }
]
const pfRows = PLATFORMS.slice(0, 6).map((p, i) => ({
  key: p.value, name: p.label, pct: 30 - i * 4, count: 3800 - i * 500
}))
</script>

<style scoped>
.mt { margin-top: 10px; }
.kpi-sub { color: #8c98a8; font-size: 12px; margin-top: 4px; }
.muted { color: #8c98a8; }
</style>
