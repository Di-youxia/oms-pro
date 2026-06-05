<template>
  <div class="page-card">
    <div class="head">
      <span class="title">异常工作台</span>
      <a-space>
        <a-button v-if="selectedRowKeys.length" type="primary" @click="batchVisible = true">
          批量处理（{{ selectedRowKeys.length }}）
        </a-button>
        <a-button @click="() => {}">导出</a-button>
      </a-space>
    </div>

    <a-row :gutter="10" class="stat-row">
      <a-col v-for="s in stats" :key="s.label" :span="6">
        <a-card size="small">
          <a-statistic :title="s.label" :value="s.value" :value-style="{ color: s.color }" />
        </a-card>
      </a-col>
    </a-row>

    <a-space class="filters">
      <a-select v-model:value="filterType" placeholder="异常类型" allow-clear style="width: 160px" :options="typeOpts" />
      <a-select v-model:value="filterSla" placeholder="SLA 等级" allow-clear style="width: 120px" :options="slaOpts" />
      <a-select v-model:value="filterStatus" placeholder="处理状态" allow-clear style="width: 130px" :options="statusOpts" />
    </a-space>

    <a-table
      :columns="columns"
      :data-source="filtered"
      :row-selection="{ selectedRowKeys, onChange: (k) => (selectedRowKeys = k) }"
      row-key="id"
      size="small"
      bordered
      :pagination="{ pageSize: 8 }"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'type'">
          <a-tag color="volcano">{{ EXCEPTION_TYPES[record.type].text }}</a-tag>
        </template>
        <template v-else-if="column.key === 'sla'">
          <a-tag :color="SLA_LEVELS[record.sla].color">{{ SLA_LEVELS[record.sla].text }}</a-tag>
        </template>
        <template v-else-if="column.key === 'status'">
          <a-badge :status="record.status === 'RESOLVED' ? 'success' : record.status === 'PROCESSING' ? 'processing' : 'error'" :text="statusText(record.status)" />
        </template>
        <template v-else-if="column.key === 'action'">
          <a-space>
            <a class="cell-link">{{ EXCEPTION_TYPES[record.type].action.split(/[ /]/)[0] }}</a>
            <a class="cell-link">解决</a>
          </a-space>
        </template>
      </template>
    </a-table>

    <a-modal v-model:open="batchVisible" title="批量处理异常" @ok="batchVisible = false">
      <a-radio-group v-model:value="batchAction">
        <a-space direction="vertical">
          <a-radio value="repush">批量重推 WMS</a-radio>
          <a-radio value="cancel">批量取消订单并通知平台</a-radio>
          <a-radio value="follow">批量标记跟进（暂停 SLA 升级）</a-radio>
          <a-radio value="ticket">批量创建物流工单</a-radio>
          <a-radio value="unfreeze">批量解冻</a-radio>
        </a-space>
      </a-radio-group>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { EXCEPTION_TYPES, SLA_LEVELS, PLATFORMS } from '@/mock/constants'

const selectedRowKeys = ref([])
const batchVisible = ref(false)
const batchAction = ref('repush')
const filterType = ref()
const filterSla = ref()
const filterStatus = ref()

const typeOpts = Object.entries(EXCEPTION_TYPES).map(([k, v]) => ({ value: k, label: v.text }))
const slaOpts = ['P1', 'P2', 'P3'].map((v) => ({ value: v, label: v }))
const statusOpts = [
  { value: 'OPEN', label: '待处理' },
  { value: 'PROCESSING', label: '处理中' },
  { value: 'RESOLVED', label: '已解决' }
]
const statusText = (s) => statusOpts.find((o) => o.value === s)?.label

const types = Object.keys(EXCEPTION_TYPES)
const slas = ['P1', 'P2', 'P3']
const statuses = ['OPEN', 'PROCESSING', 'RESOLVED']
const rows = Array.from({ length: 16 }).map((_, i) => ({
  id: i + 1,
  type: types[i % types.length],
  sla: slas[i % slas.length],
  deadline: `剩 ${2 + (i % 20)}h`,
  order_no: `VA26060${312135 + i}`,
  platform: PLATFORMS[i % PLATFORMS.length].label,
  assigned_to: ['王乐进', '李明', '张伟', '-'][i % 4],
  status: statuses[i % statuses.length],
  created_at: '2026-06-03 0' + (8 + (i % 6)) + ':20'
}))

const filtered = computed(() =>
  rows.filter(
    (r) =>
      (!filterType.value || r.type === filterType.value) &&
      (!filterSla.value || r.sla === filterSla.value) &&
      (!filterStatus.value || r.status === filterStatus.value)
  )
)

const stats = [
  { label: '待处理异常', value: rows.filter((r) => r.status === 'OPEN').length, color: '#f5222d' },
  { label: 'P1 紧急', value: rows.filter((r) => r.sla === 'P1').length, color: '#f5222d' },
  { label: 'P2 重要', value: rows.filter((r) => r.sla === 'P2').length, color: '#fa8c16' },
  { label: '今日已解决', value: rows.filter((r) => r.status === 'RESOLVED').length, color: '#52c41a' }
]

const columns = [
  { title: '异常类型', key: 'type', width: 130 },
  { title: 'SLA', key: 'sla', width: 70 },
  { title: 'SLA 倒计时', dataIndex: 'deadline', width: 100 },
  { title: 'OMS 订单号', dataIndex: 'order_no', width: 150 },
  { title: '平台', dataIndex: 'platform', width: 90 },
  { title: '推荐方案', customRender: ({ record }) => EXCEPTION_TYPES[record.type].action },
  { title: '处理人', dataIndex: 'assigned_to', width: 80 },
  { title: '状态', key: 'status', width: 90 },
  { title: '创建时间', dataIndex: 'created_at', width: 130 },
  { title: '操作', key: 'action', width: 120 }
]
</script>

<style scoped>
.head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
.title { font-size: 15px; font-weight: 600; }
.stat-row { margin-bottom: 12px; }
.filters { margin-bottom: 10px; }
</style>
