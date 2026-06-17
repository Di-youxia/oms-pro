<template>
  <a-modal :open="open" @update:open="(v) => emit('update:open', v)"
    title="批量复制" :width="780" :footer="null" :body-style="{padding: '12px 16px'}"
    @cancel="emit('update:open', false)">
    <div class="copy-toolbar">
      <a-button size="small" @click="fillOpen = true">批量填充</a-button>
    </div>
    <a-table :columns="cols" :data-source="rows" row-key="key" size="small" bordered
      :pagination="false" :scroll="{ y: 380 }">
      <template #bodyCell="{ column, record, index }">
        <template v-if="column.key === 'idx'">{{ index + 1 }}</template>
        <template v-else-if="column.key === 'chCode'">
          <a-select v-model:value="record.chCode" :options="chOpts" show-search
            :filter-option="filterOpt" placeholder="请选择" size="small" style="width: 100%"
            :status="record.error ? 'error' : ''" />
          <div v-if="record.error" class="row-err">{{ record.error }}</div>
        </template>
        <template v-else-if="column.key === 'op'">
          <a-button type="text" size="small" danger @click="removeRow(record)">
            <template #icon><DeleteOutlined /></template>
          </a-button>
        </template>
      </template>
    </a-table>

    <div class="copy-foot">
      <span class="prog">执行进度：<b>{{ doneCount }} / {{ rows.length }}</b>，{{ statusText }}</span>
      <a-space>
        <a-button type="primary" :disabled="!canExec" :loading="executing" @click="execute">执行</a-button>
        <a-button @click="emit('update:open', false)">关闭</a-button>
      </a-space>
    </div>

    <a-modal v-model:open="fillOpen" title="批量填充物流渠道" :width="320" @ok="applyFill" :ok-text="'填充全部'">
      <a-select v-model:value="fillCh" :options="chOpts" show-search :filter-option="filterOpt"
        placeholder="选择物流渠道" style="width: 100%" />
      <div class="hint">将填充到当前 {{ rows.length }} 行（已选的渠道会被覆盖）</div>
    </a-modal>
  </a-modal>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { message } from 'ant-design-vue'
import { DeleteOutlined } from '@ant-design/icons-vue'
import {
  channelsWithStat, getTemplate, getWarehouse, getCombo, addCombo
} from '@/views/freight/freightStore'

const props = defineProps({
  open: Boolean,
  source: { type: Array, default: () => [] }
})
const emit = defineEmits(['update:open', 'done'])

const rows = ref([])
const fillOpen = ref(false)
const fillCh = ref(undefined)
const executing = ref(false)
const doneCount = ref(0)

watch(() => props.open, (v) => {
  if (v) {
    rows.value = props.source.map((c, i) => ({
      key: `r_${i}_${c.id}`, whCode: c.whCode, tplId: c.tplId,
      chCode: undefined, error: ''
    }))
    doneCount.value = 0
    fillCh.value = undefined
  }
})

const chOpts = computed(() => channelsWithStat.value.map((c) => ({
  value: c.code, label: `${c.code} · ${c.name}`
})))
const filterOpt = (input, option) =>
  (option.label || '').toLowerCase().includes(input.toLowerCase())

const whName = (code) => getWarehouse(code)?.name || ''
const tplName = (id) => getTemplate(id)?.name || ''

const cols = [
  { title: '序号', key: 'idx', width: 50, align: 'center' },
  { title: '仓库编码', dataIndex: 'whCode', width: 110,
    customRender: ({ value }) => value },
  { title: '仓库名称', key: 'whName', width: 140, ellipsis: true,
    customRender: ({ record }) => whName(record.whCode) },
  { title: '运费模板名称', key: 'tplName', ellipsis: true,
    customRender: ({ record }) => tplName(record.tplId) },
  { title: '物流渠道', key: 'chCode', width: 210 },
  { title: '操作', key: 'op', width: 56, align: 'center' }
]

const canExec = computed(() => rows.value.some((r) => r.chCode))
const statusText = computed(() => {
  if (executing.value) return '执行中…'
  if (doneCount.value === 0) return '等待执行'
  if (doneCount.value === rows.value.length) return '已完成'
  return '部分完成'
})

function removeRow(r) {
  rows.value = rows.value.filter((x) => x.key !== r.key)
}
function applyFill() {
  if (!fillCh.value) { message.warn('请先选择渠道'); return }
  rows.value.forEach((r) => { r.chCode = fillCh.value; r.error = '' })
  fillOpen.value = false
}
function execute() {
  executing.value = true
  doneCount.value = 0
  let okCnt = 0, failCnt = 0
  rows.value.forEach((r) => {
    if (!r.chCode) { r.error = '未选择渠道'; failCnt++; return }
    if (getCombo(r.whCode, r.chCode)) {
      r.error = '该仓库+渠道已存在'; failCnt++; return
    }
    addCombo({ whCode: r.whCode, chCode: r.chCode, tplId: r.tplId, able: 1 })
    r.error = ''; okCnt++; doneCount.value++
  })
  executing.value = false
  if (failCnt === 0) {
    message.success(`已新增 ${okCnt} 条组合`)
    emit('done', okCnt)
    emit('update:open', false)
  } else {
    message.warn(`新增 ${okCnt} 条，${failCnt} 条失败（详见行内提示）`)
    emit('done', okCnt)
  }
}
</script>

<style scoped>
.copy-toolbar { display: flex; justify-content: flex-end; margin-bottom: 8px; }
.copy-foot { display: flex; justify-content: space-between; align-items: center;
  margin-top: 12px; padding-top: 10px; border-top: 1px solid #f0f0f0; }
.prog { font-size: 13px; color: #595959; }
.prog b { color: #1677ff; }
.hint { font-size: 12px; color: #8c98a8; margin-top: 8px; }
.row-err { font-size: 11px; color: #ff4d4f; margin-top: 2px; }
</style>
