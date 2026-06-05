<template>
  <div v-if="order" class="order-detail">
    <a-page-header class="detail-header" :title="`订单详情 ${order.order_no}`" @back="$router.back()">
      <template #tags>
        <a-tag :color="ORDER_STATUS[order.order_status].color">{{ ORDER_STATUS[order.order_status].text }}</a-tag>
        <a-tag :color="SLA_LEVELS[order.sla_level].color">SLA {{ SLA_LEVELS[order.sla_level].text }}</a-tag>
        <PlatformTag :platform="order.platform" />
      </template>
      <template #extra>
        <a-space>
          <a-button v-if="order.order_status === 'PENDING_REVIEW'" type="primary">审核通过</a-button>
          <a-button v-if="order.order_status === 'REVIEW_PASSED'">分配仓库</a-button>
          <a-button v-if="order.order_status === 'WAREHOUSE_ASSIGNED'">推送 WMS</a-button>
          <a-button danger>取消订单</a-button>
        </a-space>
      </template>
    </a-page-header>

    <a-row :gutter="10">
      <a-col :span="16">
        <a-card size="small" title="基本信息" class="mb">
          <a-descriptions :column="3" size="small" bordered>
            <a-descriptions-item label="OMS 订单号">{{ order.order_no }}</a-descriptions-item>
            <a-descriptions-item label="平台订单号">{{ order.platform_order_no }}</a-descriptions-item>
            <a-descriptions-item label="店铺">{{ order.shop_name }}</a-descriptions-item>
            <a-descriptions-item label="订单金额">{{ order.currency }} {{ order.order_amount }}</a-descriptions-item>
            <a-descriptions-item label="运费">{{ order.currency }} {{ order.shipping_fee }}</a-descriptions-item>
            <a-descriptions-item label="税费">{{ order.currency }} {{ order.tax_amount }}</a-descriptions-item>
          </a-descriptions>
        </a-card>

        <a-card size="small" title="买家信息" class="mb">
          <a-descriptions :column="2" size="small">
            <a-descriptions-item label="姓名">{{ order.buyer_name }}</a-descriptions-item>
            <a-descriptions-item label="邮箱">{{ order.buyer_email }}</a-descriptions-item>
            <a-descriptions-item label="电话">{{ order.buyer_phone }}</a-descriptions-item>
            <a-descriptions-item label="收货地址">123 Market St, Los Angeles, CA 90014, US</a-descriptions-item>
          </a-descriptions>
        </a-card>

        <a-card size="small" title="商品明细" class="mb">
          <a-table :columns="itemColumns" :data-source="items" size="small" :pagination="false" bordered />
        </a-card>

        <a-card size="small" title="操作日志">
          <a-table :columns="logColumns" :data-source="logs" size="small" :pagination="false" />
        </a-card>
      </a-col>

      <a-col :span="8">
        <a-card size="small" title="状态时间线" class="mb">
          <a-timeline>
            <a-timeline-item v-for="(n, i) in timeline" :key="i" :color="n.color">
              <div class="cell-strong">{{ n.title }}</div>
              <div class="muted">{{ n.time }} · {{ n.operator }}</div>
            </a-timeline-item>
          </a-timeline>
        </a-card>

        <a-card size="small" title="物流轨迹">
          <div class="track-head">{{ order.carrier }} · {{ order.tracking_number }}</div>
          <a-timeline>
            <a-timeline-item v-for="(t, i) in tracking" :key="i" :color="i === 0 ? 'green' : 'blue'">
              <div>{{ t.desc }}</div>
              <div class="muted">{{ t.time }}</div>
            </a-timeline-item>
          </a-timeline>
        </a-card>
      </a-col>
    </a-row>
  </div>
  <a-empty v-else description="订单不存在" />
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import PlatformTag from '@/components/PlatformTag.vue'
import { getOrderById } from '@/mock/orders'
import { ORDER_STATUS, SLA_LEVELS } from '@/mock/constants'

const route = useRoute()
const order = computed(() => getOrderById(route.params.id))

const items = computed(() =>
  order.value
    ? [{ key: 1, sku: order.value.item.sku, name: order.value.item.name, qty: 1, price: order.value.order_amount, custom: order.value.is_customized ? '定制信息: 刻字 "Family"' : '-' }]
    : []
)
const itemColumns = [
  { title: 'SKU', dataIndex: 'sku' },
  { title: '名称', dataIndex: 'name' },
  { title: '数量', dataIndex: 'qty', width: 60 },
  { title: '单价', dataIndex: 'price', width: 90 },
  { title: '定制信息', dataIndex: 'custom' }
]

const timeline = [
  { title: '订单拉取入库', time: '2026-06-03 08:13', operator: 'SYSTEM', color: 'green' },
  { title: '待审核', time: '2026-06-03 08:14', operator: 'SYSTEM', color: 'gold' },
  { title: '审核通过', time: '2026-06-03 09:01', operator: '王乐进', color: 'blue' },
  { title: '已分配仓库', time: '2026-06-03 09:05', operator: 'SYSTEM', color: 'cyan' },
  { title: '仓库处理中', time: '2026-06-03 09:30', operator: 'WMS', color: 'blue' }
]
const tracking = [
  { desc: '派送中 - Los Angeles, CA', time: '2026-06-04 10:20' },
  { desc: '到达分拣中心 - Ontario, CA', time: '2026-06-03 22:10' },
  { desc: '已揽收 - Dallas, TX', time: '2026-06-03 12:00' }
]
const logs = [
  { key: 1, time: '2026-06-03 09:01', user: '王乐进', action: '审核通过' },
  { key: 2, time: '2026-06-03 09:05', user: 'SYSTEM', action: '自动分配仓库 US-CA-01' },
  { key: 3, time: '2026-06-03 09:30', user: 'SYSTEM', action: '推送 WMS 成功' }
]
const logColumns = [
  { title: '时间', dataIndex: 'time', width: 160 },
  { title: '操作人', dataIndex: 'user', width: 100 },
  { title: '操作', dataIndex: 'action' }
]
</script>

<style scoped>
.detail-header { background: #fff; border-radius: 6px; margin-bottom: 10px; }
.mb { margin-bottom: 10px; }
.muted { color: #8c98a8; font-size: 12px; }
.track-head { margin-bottom: 10px; color: #1677ff; }
</style>
