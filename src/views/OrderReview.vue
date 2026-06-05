<template>
  <div class="page-card">
    <div class="head">
      <span class="title">订单审核（待审核 {{ rows.length }}）</span>
      <a-space>
        <a-button type="primary" :disabled="!selectedRowKeys.length">批量通过</a-button>
        <a-button danger :disabled="!selectedRowKeys.length">批量拒绝</a-button>
        <a-button :disabled="selectedRowKeys.length < 2">合并订单</a-button>
      </a-space>
    </div>

    <a-alert
      type="info"
      show-icon
      class="tip"
      message="合并规则：同买家 + 同收货地址 + 同平台 + 下单时间 ≤ 24 小时，系统自动提示合并（需运营确认）。"
    />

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
        <template v-else-if="column.key === 'mergeable'">
          <a-tag v-if="record.mergeable" color="purple">可合并</a-tag>
          <span v-else>-</span>
        </template>
        <template v-else-if="column.key === 'action'">
          <a-space>
            <a class="cell-link">通过</a>
            <a class="cell-link" style="color:#ff4d4f">拒绝</a>
            <a class="cell-link">详情</a>
          </a-space>
        </template>
      </template>
    </a-table>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import PlatformTag from '@/components/PlatformTag.vue'
import { ORDERS } from '@/mock/orders'

const selectedRowKeys = ref([])
const rows = computed(() =>
  ORDERS.filter((o) => o.order_status === 'PENDING_REVIEW').map((o, i) => ({
    id: o.id, order_no: o.order_no, platform: o.platform, buyer_name: o.buyer_name,
    amount: `${o.currency} ${o.order_amount}`, address: 'Los Angeles, CA',
    mergeable: i % 2 === 0, created: o.times.placed
  }))
)
const columns = [
  { title: 'OMS 订单号', dataIndex: 'order_no', width: 150 },
  { title: '平台', key: 'platform', width: 100 },
  { title: '买家', dataIndex: 'buyer_name', width: 120 },
  { title: '金额', dataIndex: 'amount', width: 110 },
  { title: '收货地址', dataIndex: 'address' },
  { title: '可合并', key: 'mergeable', width: 90 },
  { title: '下单时间', dataIndex: 'created', width: 160 },
  { title: '操作', key: 'action', width: 150 }
]
</script>

<style scoped>
.head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
.title { font-size: 15px; font-weight: 600; }
.tip { margin-bottom: 10px; }
</style>
