<template>
  <div class="two-pane">
    <!-- 左侧仓库列表 -->
    <div class="pane-left">
      <a-input v-model:value="kw" placeholder="搜索仓库..." allow-clear size="small" />
      <div class="pane-left-tip">单击筛选 · 双击取消</div>
      <div class="entity-list">
        <div class="entity-row all-row" :class="{ active: !selected }"
          @click="selected = ''">
          <div class="entity-main">
            <div class="entity-code">全部仓库</div>
            <div class="entity-name">{{ allCombosCount }} 个组合</div>
          </div>
        </div>
        <div v-for="w in whList" :key="w.code"
          class="entity-row" :class="{ active: selected === w.code }"
          @click="selected = w.code"
          @dblclick="selected = ''">
          <div class="entity-main">
            <div class="entity-code">{{ w.code }}</div>
            <div class="entity-name">{{ w.name }}</div>
          </div>
          <a-tag :color="w.enabled > 0 ? 'blue' : 'default'" class="entity-stat">
            {{ w.enabled }}/{{ w.total }}
          </a-tag>
        </div>
      </div>
    </div>

    <!-- 右侧详情 -->
    <div class="pane-right">
      <div class="detail-head">
        <div>
          <template v-if="cur">
            <span class="detail-title">{{ cur.code }} · {{ cur.name }}</span>
            <a-tag color="blue" style="margin-left:8px">{{ cur.enabled }}/{{ cur.total }} 渠道启用</a-tag>
          </template>
          <template v-else>
            <span class="detail-title">全部仓库组合</span>
            <a-tag color="blue" style="margin-left:8px">{{ rows.length }} 条</a-tag>
          </template>
        </div>
        <span v-if="selectedKeys.length" class="muted">已选 {{ selectedKeys.length }} 项（在顶部工具栏批量操作）</span>
      </div>
      <a-table :columns="cols" :data-source="rows" row-key="id" size="small" bordered
        :pagination="{ pageSize: 20, size: 'small' }" :row-selection="rowSel"
        :scroll="{ y: 'calc(100vh - 420px)' }">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'whName'">
            <span class="ellipsis-text" :title="whName(record.whCode)">{{ whName(record.whCode) }}</span>
          </template>
          <template v-else-if="column.key === 'chName'">
            <span class="ellipsis-text" :title="chName(record.chCode)">{{ chName(record.chCode) }}</span>
          </template>
          <template v-else-if="column.key === 'tpl'">
            <span class="tpl-chip" :style="{background: tplColor(record.tplId)}"
              :title="tplName(record.tplId)">{{ tplName(record.tplId) }}</span>
          </template>
          <template v-else-if="column.key === 'able'">
            <a-switch :checked="record.able === 1" size="small" @change="(v) => toggleAble(record, v)" />
          </template>
        </template>
      </a-table>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import {
  state, warehousesWithStat, combosByWh, getTemplate, getChannel, getWarehouse,
  tplColor, updateCombo
} from '@/views/freight/freightStore'

const props = defineProps({
  filter: { type: Object, required: true },
  selectedIds: { type: Array, default: () => [] }
})
const emit = defineEmits(['update:selectedIds'])
const kw = ref('')
const selected = ref('')
const selectedKeys = computed({
  get: () => props.selectedIds,
  set: (v) => emit('update:selectedIds', v)
})

const whList = computed(() => {
  const f = props.filter
  let list = warehousesWithStat.value
  if (f.wh && f.wh.length) list = list.filter((w) => f.wh.includes(w.code))
  const k = (kw.value || f.kw || '').toLowerCase().trim()
  if (k) list = list.filter((w) =>
    w.code.toLowerCase().includes(k) || w.name.toLowerCase().includes(k))
  return list
})
const cur = computed(() => selected.value
  ? warehousesWithStat.value.find((w) => w.code === selected.value)
  : null)
const allCombosCount = computed(() => state.combos.length)

const rows = computed(() => {
  const f = props.filter
  let list = cur.value ? combosByWh(cur.value.code) : state.combos
  if (!cur.value && f.wh && f.wh.length) list = list.filter((c) => f.wh.includes(c.whCode))
  if (f.ch && f.ch.length) list = list.filter((c) => f.ch.includes(c.chCode))
  if (f.tpl && f.tpl.length) list = list.filter((c) => f.tpl.includes(c.tplId))
  if (f.status !== undefined) list = list.filter((c) => c.able === f.status)
  return list
})

const colsSingle = [
  { title: '物流渠道编码', dataIndex: 'chCode', width: 180 },
  { title: '物流渠道名称', key: 'chName', width: 200 },
  { title: '运费模板', key: 'tpl' },
  { title: '状态', key: 'able', width: 80 },
  { title: '创建人', dataIndex: 'createdBy', width: 100 },
  { title: '更新时间', dataIndex: 'updatedAt', width: 150 }
]
const colsAll = [
  { title: '仓库编码', dataIndex: 'whCode', width: 130 },
  { title: '仓库名称', key: 'whName', width: 200 },
  { title: '物流渠道编码', dataIndex: 'chCode', width: 180 },
  { title: '物流渠道名称', key: 'chName', width: 200 },
  { title: '运费模板', key: 'tpl' },
  { title: '状态', key: 'able', width: 80 },
  { title: '创建人', dataIndex: 'createdBy', width: 100 },
  { title: '更新时间', dataIndex: 'updatedAt', width: 150 }
]
const cols = computed(() => cur.value ? colsSingle : colsAll)

const rowSel = computed(() => ({
  selectedRowKeys: selectedKeys.value,
  onChange: (k) => { selectedKeys.value = k }
}))

watch(() => [selected.value, props.filter], () => { selectedKeys.value = [] }, { deep: true })

const tplName = (id) => getTemplate(id)?.name || ''
const chName = (code) => getChannel(code)?.name || ''
const whName = (code) => getWarehouse(code)?.name || ''
const toggleAble = (r, v) => updateCombo(r.id, { able: v ? 1 : 0 })
</script>

<style scoped>
.two-pane { display: grid; grid-template-columns: 280px 1fr; gap: 10px; min-height: 500px; }
.pane-left { background: #fafbfc; border: 1px solid #e6ebf2; border-radius: 4px; padding: 6px; }
.pane-left-tip { font-size: 11px; color: #8c98a8; padding: 4px 4px 0; }
.entity-list { max-height: calc(100vh - 380px); overflow: auto; margin-top: 4px; }
.entity-row { display: flex; align-items: center; padding: 6px 8px; border-radius: 4px;
  cursor: pointer; gap: 6px; user-select: none; }
.entity-row:hover { background: #e6f4ff; }
.entity-row.active { background: #e6f4ff; box-shadow: inset 2px 0 #1677ff; }
.all-row { border-bottom: 1px dashed #e6ebf2; margin-bottom: 2px; padding-bottom: 8px; }
.muted { font-size: 12px; color: #8c98a8; }
.entity-main { flex: 1; min-width: 0; }
.entity-code { font-size: 12px; font-weight: 600; color: #1f1f1f;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.entity-name { font-size: 11px; color: #8c98a8;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.entity-stat { margin: 0; font-size: 11px; }
.pane-right { background: #fff; border: 1px solid #e6ebf2; border-radius: 4px; padding: 10px; }
.pane-right.empty { display: flex; align-items: center; justify-content: center; color: #8c98a8; }
.detail-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
.detail-title { font-size: 14px; font-weight: 600; }
.tpl-chip { display: inline-block; padding: 1px 6px; border-radius: 3px; font-size: 11px;
  max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; vertical-align: middle; }
.ellipsis-text { display: inline-block; max-width: 100%; overflow: hidden;
  text-overflow: ellipsis; white-space: nowrap; vertical-align: middle; }
</style>
