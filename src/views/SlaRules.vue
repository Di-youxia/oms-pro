<template>
  <div class="page-card">
    <div class="head">
      <span class="title">SLA 规则配置 · 自动升级（P0-11）</span>
      <a-button type="primary">新增规则</a-button>
    </div>

    <a-table :columns="columns" :data-source="rows" row-key="id" size="small" bordered :pagination="false">
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'level'">
          <a-tag :color="SLA_LEVELS[record.level].color">{{ SLA_LEVELS[record.level].text }}</a-tag>
        </template>
        <template v-else-if="column.key === 'notify'">
          <a-tag v-for="n in record.notify" :key="n" :bordered="false">{{ n }}</a-tag>
        </template>
        <template v-else-if="column.key === 'enabled'">
          <a-switch :checked="record.enabled" size="small" />
        </template>
        <template v-else-if="column.key === 'action'">
          <a class="cell-link">编辑</a>
        </template>
      </template>
    </a-table>

    <a-divider orientation="left">配置项</a-divider>
    <a-descriptions :column="2" size="small" bordered>
      <a-descriptions-item label="sla.scan.interval_min">10</a-descriptions-item>
      <a-descriptions-item label="sla.rule.no_tracking_7d.level">P3</a-descriptions-item>
      <a-descriptions-item label="sla.rule.no_tracking_15d.level">P2</a-descriptions-item>
      <a-descriptions-item label="sla.rule.not_delivered_15d.level">P1</a-descriptions-item>
      <a-descriptions-item label="sla.rule.p2_escalation_hours">48</a-descriptions-item>
    </a-descriptions>
  </div>
</template>

<script setup>
import { SLA_LEVELS } from '@/mock/constants'

const rows = [
  { id: 1, name: '规则 1', cond: '发货后 7 天无物流轨迹', level: 'P3', notify: ['站内提示'], act: '—', enabled: true },
  { id: 2, name: '规则 2', cond: '发货后 15 天无物流轨迹', level: 'P2', notify: ['站内提示', '邮件'], act: '—', enabled: true },
  { id: 3, name: '规则 3', cond: '发货后 15 天未签收', level: 'P1', notify: ['站内提示', '邮件', '短信'], act: '自动创建物流工单', enabled: true },
  { id: 4, name: '规则 4', cond: 'P2 异常 48 小时未处理', level: 'P1', notify: ['站内提示', '短信'], act: '通知运营主管', enabled: true }
]
const columns = [
  { title: '规则', dataIndex: 'name', width: 90 },
  { title: '触发条件', dataIndex: 'cond' },
  { title: '升级等级', key: 'level', width: 90 },
  { title: '通知方式', key: 'notify', width: 200 },
  { title: '自动动作', dataIndex: 'act', width: 160 },
  { title: '启用', key: 'enabled', width: 70 },
  { title: '操作', key: 'action', width: 70 }
]
</script>

<style scoped>
.head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
.title { font-size: 15px; font-weight: 600; }
</style>
