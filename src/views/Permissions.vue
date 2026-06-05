<template>
  <div class="page-card">
    <span class="title">权限管理 · 三维权限模型</span>
    <a-alert
      class="tip"
      type="info"
      show-icon
      message="权限判定 = f(角色操作权限, 店铺数据权限, 仓库数据权限)"
      description="角色操作权限 → 能做什么操作（按钮级）；店铺/仓库数据权限 → 能看哪些数据（行级过滤）。"
    />

    <a-tabs v-model:activeKey="tab">
      <a-tab-pane key="role" tab="角色操作权限矩阵">
        <a-table :columns="roleCols" :data-source="permRows" size="small" bordered :pagination="false">
          <template #bodyCell="{ column, record }">
            <template v-if="column.dataIndex && column.dataIndex !== 'op'">
              <a-checkbox :checked="record[column.dataIndex]" disabled v-if="typeof record[column.dataIndex] === 'boolean'" />
              <span v-else class="muted">{{ record[column.dataIndex] }}</span>
            </template>
          </template>
        </a-table>
      </a-tab-pane>

      <a-tab-pane key="data" tab="数据权限分配">
        <a-table :columns="dataCols" :data-source="userRows" size="small" bordered :pagination="false">
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'role'"><a-tag color="blue">{{ record.role }}</a-tag></template>
            <template v-else-if="column.key === 'shops'">
              <a-tag v-for="s in record.shops" :key="s">{{ s }}</a-tag>
            </template>
            <template v-else-if="column.key === 'warehouses'">
              <a-tag v-for="w in record.warehouses" :key="w" color="cyan">{{ w }}</a-tag>
            </template>
            <template v-else-if="column.key === 'action'"><a class="cell-link">编辑权限</a></template>
          </template>
        </a-table>
      </a-tab-pane>
    </a-tabs>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ROLES } from '@/mock/constants'

const tab = ref('role')

const roleCols = [
  { title: '操作', dataIndex: 'op', width: 120, fixed: 'left' },
  ...ROLES.map((r) => ({ title: r.name, dataIndex: r.key, align: 'center' }))
]

const matrix = [
  ['查看订单', true, true, '本店铺', '本仓库', '本店铺', '只读'],
  ['审核订单', true, true, true, false, false, false],
  ['取消订单', true, true, '待审核', false, false, false],
  ['合并订单', true, true, true, false, false, false],
  ['拆分订单', true, true, true, false, false, false],
  ['分配仓库', true, true, true, false, false, false],
  ['推送 WMS', true, true, false, false, false, false],
  ['标记发货', true, true, false, '本仓库', false, false],
  ['处理异常', true, true, 'P3/P2', '本仓库', false, false],
  ['批量操作', true, true, true, false, false, false],
  ['导出数据', true, true, '本店铺', false, '本店铺', true],
  ['管理权限', true, false, false, false, false, false],
  ['配置系统', true, false, false, false, false, false]
]
const permRows = matrix.map((m, i) => ({
  key: i, op: m[0],
  admin: m[1], ops_manager: m[2], ops_staff: m[3],
  warehouse_staff: m[4], cs_staff: m[5], finance_staff: m[6]
}))

const dataCols = [
  { title: '用户', dataIndex: 'name', width: 120 },
  { title: '角色', key: 'role', width: 120 },
  { title: '可访问店铺', key: 'shops' },
  { title: '可访问仓库', key: 'warehouses' },
  { title: '操作', key: 'action', width: 100 }
]
const userRows = [
  { key: 1, name: '王乐进', role: '运营主管', shops: ['Amazon-US', 'Walmart-US'], warehouses: ['US-CA-01', 'US-NJ-01'] },
  { key: 2, name: '李明', role: '运营专员', shops: ['Amazon-US'], warehouses: ['US-CA-01'] },
  { key: 3, name: '张伟', role: '仓库专员', shops: ['-'], warehouses: ['US-TX-01'] },
  { key: 4, name: '赵芳', role: '财务专员', shops: ['全部（只读）'], warehouses: ['全部（只读）'] }
]
</script>

<style scoped>
.title { font-size: 15px; font-weight: 600; }
.tip { margin: 10px 0; }
.muted { color: #5a6678; }
</style>
