<template>
  <div class="page-card">
    <div class="head">
      <span class="title">定制订单（Amazon BuyerCustomizedInfo）</span>
      <a-space>
        <a-button>批量匹配打印模板</a-button>
        <a-button type="primary">批量解析定制信息</a-button>
      </a-space>
    </div>

    <a-table :columns="columns" :data-source="rows" row-key="id" size="small" bordered :pagination="{ pageSize: 6 }">
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'parse'">
          <a-tag :color="record.parsed ? 'green' : 'orange'">{{ record.parsed ? '已结构化解析' : '待解析' }}</a-tag>
        </template>
        <template v-else-if="column.key === 'template'">
          <a-tag :color="record.template ? 'blue' : 'default'">{{ record.template || '未匹配' }}</a-tag>
        </template>
        <template v-else-if="column.key === 'action'">
          <a-space>
            <a class="cell-link" @click="view(record)">查看定制</a>
            <a class="cell-link">打印</a>
          </a-space>
        </template>
      </template>
    </a-table>

    <a-drawer v-model:open="drawerOpen" title="定制信息解析" width="460">
      <a-descriptions :column="1" size="small" bordered>
        <a-descriptions-item label="刻字内容">{{ current?.text }}</a-descriptions-item>
        <a-descriptions-item label="字体">Serif Bold</a-descriptions-item>
        <a-descriptions-item label="颜色">Walnut</a-descriptions-item>
        <a-descriptions-item label="位置">正面中央</a-descriptions-item>
      </a-descriptions>
      <a-divider>原始 XML</a-divider>
      <pre class="raw">{{ rawXml }}</pre>
    </a-drawer>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ORDERS } from '@/mock/orders'

const drawerOpen = ref(false)
const current = ref(null)
const rawXml = `<BuyerCustomizedInfo>
  <Text>Family</Text>
  <Font>Serif Bold</Font>
  <Color>Walnut</Color>
</BuyerCustomizedInfo>`

const rows = ORDERS.filter((o) => o.is_customized).map((o, i) => ({
  id: o.id, order_no: o.order_no, sku: o.item.sku, name: o.item.name,
  text: ['Family', 'John & Mary', 'Welcome Home', 'Est. 2026'][i % 4],
  parsed: i % 2 === 0, template: i % 2 === 0 ? `模板-${100 + i}` : ''
}))

const columns = [
  { title: 'OMS 订单号', dataIndex: 'order_no', width: 150 },
  { title: 'SKU', dataIndex: 'sku', width: 150 },
  { title: '商品', dataIndex: 'name' },
  { title: '定制内容', dataIndex: 'text', width: 120 },
  { title: '解析状态', key: 'parse', width: 120 },
  { title: '打印模板', key: 'template', width: 110 },
  { title: '操作', key: 'action', width: 140 }
]

function view(record) {
  current.value = record
  drawerOpen.value = true
}
</script>

<style scoped>
.head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
.title { font-size: 15px; font-weight: 600; }
.raw { background: #f5f5f5; padding: 10px; border-radius: 4px; font-size: 12px; }
</style>
