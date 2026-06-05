<template>
  <div class="page-card">
    <div class="head">
      <span class="title">仓库分配（待分配 {{ rows.length }}）</span>
      <a-space>
        <span class="muted">分配策略：</span>
        <a-segmented v-model:value="strategy" :options="strategyOpts" />
        <a-button type="primary" :disabled="!selectedRowKeys.length">智能分配</a-button>
        <a-button :disabled="!selectedRowKeys.length">推送 WMS</a-button>
      </a-space>
    </div>

    <a-table
      :columns="columns"
      :data-source="rows"
      :row-selection="{ selectedRowKeys, onChange: (k) => (selectedRowKeys = k) }"
      row-key="id"
      size="small"
      bordered
      :pagination="{ pageSize: 8 }"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'platform'">
          <PlatformTag :platform="record.platform" />
        </template>
        <template v-else-if="column.key === 'stock'">
          <a-tag :color="record.stockOk ? 'green' : 'red'">{{ record.stockOk ? '库存充足' : '需跨仓拆分' }}</a-tag>
        </template>
        <template v-else-if="column.key === 'recommend'">
          <a-tag color="blue">{{ record.recommend }}</a-tag>
        </template>
        <template v-else-if="column.key === 'assign'">
          <a-select v-model:value="record.warehouse" :options="whOpts" size="small" style="width: 130px" />
        </template>
      </template>
    </a-table>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import PlatformTag from '@/components/PlatformTag.vue'
import { ORDERS } from '@/mock/orders'
import { WAREHOUSES } from '@/mock/constants'

const selectedRowKeys = ref([])
const strategy = ref('库存优先')
const strategyOpts = ['库存优先', '距离优先', '成本优先']
const whOpts = WAREHOUSES.map((w) => ({ value: w.code, label: w.name }))

const rows = computed(() =>
  ORDERS.filter((o) => o.order_status === 'REVIEW_PASSED').map((o, i) => ({
    id: o.id, order_no: o.order_no, platform: o.platform,
    sku: o.item.sku, qty: 1, dest: 'CA 90014',
    stockOk: i % 3 !== 0, recommend: WAREHOUSES[i % WAREHOUSES.length].name,
    warehouse: WAREHOUSES[i % WAREHOUSES.length].code
  }))
)
const columns = [
  { title: 'OMS 订单号', dataIndex: 'order_no', width: 150 },
  { title: '平台', key: 'platform', width: 100 },
  { title: 'SKU', dataIndex: 'sku', width: 150 },
  { title: '数量', dataIndex: 'qty', width: 60 },
  { title: '收货地', dataIndex: 'dest', width: 100 },
  { title: '库存', key: 'stock', width: 110 },
  { title: '推荐仓库', key: 'recommend', width: 120 },
  { title: '分配仓库', key: 'assign', width: 150 }
]
</script>

<style scoped>
.head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
.title { font-size: 15px; font-weight: 600; }
.muted { color: #8c98a8; }
</style>
