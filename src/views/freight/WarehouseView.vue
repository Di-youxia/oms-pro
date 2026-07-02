<template>
  <div class="two-pane">
    <!-- 左侧仓库列表 -->
    <div class="pane-left">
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
          <template v-else-if="column.key === 'action'">
            <a-button type="link" size="small" @click="openEdit(record)">编辑</a-button>
          </template>
        </template>
      </a-table>
    </div>

    <!-- 编辑运费 -->
    <a-modal v-model:open="editOpen" title="编辑物流运费" :width="460" @ok="onEditOk" :ok-text="'确定'" :cancel-text="'取消'">
      <a-form layout="vertical" :model="editForm" class="edit-form">
        <a-form-item label="仓库" required>
          <a-select v-model:value="editForm.whCode" show-search :options="whOpts" :filter-option="filterOpt" />
        </a-form-item>
        <a-form-item label="物流渠道" required>
          <a-select v-model:value="editForm.chCode" show-search :options="chOpts" :filter-option="filterOpt" />
        </a-form-item>
        <a-form-item label="运费模板" required>
          <a-select v-model:value="editForm.tplId" show-search :options="tplOpts" :filter-option="filterOpt" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { message } from 'ant-design-vue'
import {
  state, warehousesWithStat, channelsWithStat, templatesWithStat,
  combosByWh, getCombo, getTemplate, getChannel, getWarehouse,
  tplColor, updateCombo
} from '@/views/freight/freightStore'

const props = defineProps({
  filter: { type: Object, required: true },
  selectedIds: { type: Array, default: () => [] }
})
const emit = defineEmits(['update:selectedIds'])
const selected = ref('')
const selectedKeys = computed({
  get: () => props.selectedIds,
  set: (v) => emit('update:selectedIds', v)
})

const whList = computed(() => {
  const f = props.filter
  let list = warehousesWithStat.value
  if (f.wh && f.wh.length) list = list.filter((w) => f.wh.includes(w.code))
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
  { title: '运费模板', key: 'tpl', width: 240 },
  { title: '状态', key: 'able', width: 80 },
  { title: '创建人', dataIndex: 'createdBy', width: 100 },
  { title: '更新时间', dataIndex: 'updatedAt', width: 150 },
  { title: '操作', key: 'action', width: 80 }
]
const colsAll = [
  { title: '仓库编码', dataIndex: 'whCode', width: 110 },
  { title: '仓库名称', key: 'whName', width: 150 },
  { title: '物流渠道编码', dataIndex: 'chCode', width: 150 },
  { title: '物流渠道名称', key: 'chName', width: 160 },
  { title: '运费模板', key: 'tpl', width: 200 },
  { title: '状态', key: 'able', width: 60 },
  { title: '创建人', dataIndex: 'createdBy', width: 80 },
  { title: '更新时间', dataIndex: 'updatedAt', width: 140 },
  { title: '操作', key: 'action', width: 70 }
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

// —— 编辑运费 ——
const editOpen = ref(false)
const editForm = reactive({ id: null, whCode: undefined, chCode: undefined, tplId: undefined })
const filterOpt = (input, option) =>
  (option.label || '').toLowerCase().includes(input.toLowerCase())
const whOpts = computed(() => warehousesWithStat.value.map((w) => ({
  value: w.code, label: `${w.code}[${w.name}]`
})))
const chOpts = computed(() => channelsWithStat.value.map((c) => ({
  value: c.code, label: `${c.code}[${c.name}]`
})))
const tplOpts = computed(() => templatesWithStat.value.map((t) => ({
  value: t.id, label: t.name
})))
function openEdit(record) {
  editForm.id = record.id
  editForm.whCode = record.whCode
  editForm.chCode = record.chCode
  editForm.tplId = record.tplId
  editOpen.value = true
}
function onEditOk() {
  if (!editForm.whCode || !editForm.chCode || !editForm.tplId) {
    message.warning('请完整选择仓库、物流渠道与运费模板'); return
  }
  // 唯一性校验：若 (仓+渠) 已被其他记录占用，禁止保存
  const dup = getCombo(editForm.whCode, editForm.chCode)
  if (dup && dup.id !== editForm.id) {
    message.error(`该仓库 + 物流渠道组合已存在（${editForm.whCode} · ${editForm.chCode}），无法保存`)
    return
  }
  updateCombo(editForm.id, {
    whCode: editForm.whCode, chCode: editForm.chCode, tplId: editForm.tplId
  })
  message.success('已保存')
  editOpen.value = false
}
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
