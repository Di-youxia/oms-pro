<template>
  <a-drawer :open="open" @update:open="(v) => emit('update:open', v)"
    width="820" title="克隆仓库配置 · 把 A 仓的全部组合复制到其它仓" placement="right"
    :body-style="{padding: '12px 16px'}">
    <a-steps :current="step" size="small" style="margin-bottom: 16px"
      :items="[{title:'选源仓'},{title:'选目标仓'},{title:'选择物流模板'}]" />

    <!-- Step 0：选源仓 -->
    <div v-if="step === 0">
      <a-form layout="vertical">
        <a-form-item label="源仓库" required>
          <a-select v-model:value="form.srcWh" show-search :options="whOpts" :filter-option="filterOpt"
            placeholder="选择要复制的仓库" />
        </a-form-item>
        <a-descriptions v-if="srcCombos.length" :column="2" size="small" bordered>
          <a-descriptions-item label="可复制组合数">{{ srcCombos.length }}</a-descriptions-item>
          <a-descriptions-item label="启用">{{ srcCombos.filter((c) => c.able === 1).length }}</a-descriptions-item>
          <a-descriptions-item label="涉及渠道">{{ new Set(srcCombos.map((c) => c.chCode)).size }}</a-descriptions-item>
          <a-descriptions-item label="涉及模板">{{ new Set(srcCombos.map((c) => c.tplId)).size }}</a-descriptions-item>
        </a-descriptions>
      </a-form>
    </div>

    <!-- Step 1：选目标仓（多选） -->
    <div v-else-if="step === 1">
      <div class="ch-toolbar">
        <a-space>
          <a-button size="small" @click="quickPickWh('all')">全选（除源仓）</a-button>
          <a-button size="small" @click="quickPickWh('clear')">清空</a-button>
        </a-space>
        <a-input v-model:value="whKw" placeholder="搜索仓库" size="small" style="width:200px" allow-clear />
      </div>
      <div class="ch-grid">
        <label v-for="w in whListFiltered" :key="w.code" class="ch-item"
          :class="{ selected: form.dstWhs.includes(w.code) }">
          <a-checkbox :checked="form.dstWhs.includes(w.code)"
            @change="(e) => toggleWh(w.code, e.target.checked)" />
          <div class="ch-text">
            <div class="ch-code">{{ w.code }}</div>
            <div class="ch-name">{{ w.name }} · 已有 {{ w.total }} 组合</div>
          </div>
        </label>
      </div>
      <div class="hint">已选 <b>{{ form.dstWhs.length }}</b> 个目标仓库</div>
    </div>

    <!-- Step 2：选择物流模板（仅展示新增行） -->
    <div v-else-if="step === 2">
      <div class="ch-toolbar">
        <a-space>
          <a-button size="small" @click="resetTplToSource">恢复为源仓模板</a-button>
          <a-button size="small" @click="fillOpen = true">批量填充模板</a-button>
        </a-space>
        <span class="hint">
          待提交 <b>{{ submitCount }}</b><span v-if="skipCount"> · 已自动跳过 {{ skipCount }} 个已存在组合</span>
        </span>
      </div>
      <a-empty v-if="!newRows.length" description="所有组合均已存在，无需新增" />
      <a-table v-else :columns="tplCols" :data-source="newRows" row-key="key" size="small" bordered
        :pagination="{ pageSize: 10, size: 'small' }" :scroll="{ y: 380 }">
        <template #bodyCell="{ column, record, index }">
          <template v-if="column.key === 'idx'">{{ index + 1 }}</template>
          <template v-else-if="column.key === 'tpl'">
            <a-select v-model:value="record.tplId" :options="tplOpts"
              show-search :filter-option="filterOpt" size="small" style="width: 100%" />
          </template>
        </template>
      </a-table>

      <a-modal v-model:open="fillOpen" title="批量填充运费模板" :width="360" @ok="applyFillTpl"
        :ok-text="'填充全部'">
        <a-select v-model:value="fillTpl" :options="tplOpts" show-search :filter-option="filterOpt"
          placeholder="选择运费模板" style="width: 100%" />
        <div class="hint" style="margin-top: 8px">将填充到 {{ newRows.length }} 行</div>
      </a-modal>
    </div>

    <template #footer>
      <a-space style="float: right">
        <a-button v-if="step > 0" @click="step--">上一步</a-button>
        <a-button @click="emit('update:open', false)">取消</a-button>
        <a-button v-if="step < 2" type="primary" :disabled="!canNext" @click="step++">下一步</a-button>
        <a-button v-else type="primary" :disabled="!submitCount" @click="onSubmit">确认提交</a-button>
      </a-space>
    </template>
  </a-drawer>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { message } from 'ant-design-vue'
import {
  warehousesWithStat, templatesWithStat, combosByWh, getChannel, addCombo, getCombo
} from '@/views/freight/freightStore'

const props = defineProps({ open: Boolean })
const emit = defineEmits(['update:open'])

const step = ref(0)
const whKw = ref('')
const fillOpen = ref(false)
const fillTpl = ref(undefined)
const form = reactive({ srcWh: undefined, dstWhs: [], tplRows: [] })

watch(() => props.open, (v) => {
  if (v) {
    step.value = 0
    form.srcWh = undefined
    form.dstWhs = []
    form.tplRows = []
    fillTpl.value = undefined
  }
})

// 进入 Step 2 时，按 (目标仓 × 源仓组合) 生成可编辑行
watch(step, (s) => {
  if (s === 2) buildTplRows()
})

function buildTplRows() {
  const rows = []
  for (const dst of form.dstWhs) {
    for (const sc of srcCombos.value) {
      const exists = !!getCombo(dst, sc.chCode)
      rows.push({
        key: `${dst}_${sc.chCode}`,
        dstWh: dst,
        dstWhName: warehousesWithStat.value.find((w) => w.code === dst)?.name || '',
        chCode: sc.chCode,
        chName: getChannel(sc.chCode)?.name || '',
        srcTplId: sc.tplId,
        tplId: sc.tplId, // 默认沿用源仓模板
        able: sc.able,
        exists
      })
    }
  }
  form.tplRows = rows
}

const filterOpt = (input, option) =>
  (option.label || '').toLowerCase().includes(input.toLowerCase())

const whOpts = computed(() => warehousesWithStat.value.map((w) => ({
  value: w.code, label: `${w.code} · ${w.name}（${w.total} 组合）`
})))
const srcCombos = computed(() => form.srcWh ? combosByWh(form.srcWh) : [])

const whListFiltered = computed(() => {
  let list = warehousesWithStat.value.filter((w) => w.code !== form.srcWh)
  const k = whKw.value.toLowerCase().trim()
  if (k) list = list.filter((w) => w.code.toLowerCase().includes(k) || w.name.toLowerCase().includes(k))
  return list
})
function toggleWh(code, checked) {
  const i = form.dstWhs.indexOf(code)
  if (checked && i < 0) form.dstWhs.push(code)
  if (!checked && i >= 0) form.dstWhs.splice(i, 1)
}
function quickPickWh(mode) {
  if (mode === 'clear') { form.dstWhs = []; return }
  let list = warehousesWithStat.value.filter((w) => w.code !== form.srcWh)
  if (mode === 'empty') list = list.filter((w) => w.total === 0)
  form.dstWhs = list.map((w) => w.code)
}

const canNext = computed(() => {
  if (step.value === 0) return !!form.srcWh && srcCombos.value.length > 0
  if (step.value === 1) return form.dstWhs.length > 0
  return true
})

// 模板下拉
const tplOpts = computed(() => templatesWithStat.value.map((t) => ({
  value: t.id, label: t.name
})))

// 仅展示待新增行（已存在的自动跳过，不出现在表格中）
const newRows = computed(() => form.tplRows.filter((r) => !r.exists))

// 表格列
const tplCols = [
  { title: '序号', key: 'idx', width: 60, align: 'center' },
  { title: '目标仓编码', dataIndex: 'dstWh', width: 130 },
  { title: '目标仓名称', dataIndex: 'dstWhName', width: 160, ellipsis: true },
  { title: '物流渠道编码', dataIndex: 'chCode', width: 160 },
  { title: '物流渠道名称', dataIndex: 'chName', width: 180, ellipsis: true },
  { title: '运费模板', key: 'tpl' }
]

// 统计
const submitCount = computed(() => newRows.value.filter((r) => r.tplId).length)
const skipCount = computed(() => form.tplRows.filter((r) => r.exists).length)

function resetTplToSource() {
  newRows.value.forEach((r) => { r.tplId = r.srcTplId })
  message.success('已恢复为源仓模板')
}
function applyFillTpl() {
  if (!fillTpl.value) { message.warning('请选择运费模板'); return }
  newRows.value.forEach((r) => { r.tplId = fillTpl.value })
  message.success(`已填充 ${newRows.value.length} 行`)
  fillOpen.value = false
}

function onSubmit() {
  let cnt = 0
  for (const r of newRows.value) {
    if (!r.tplId) continue
    if (addCombo({ whCode: r.dstWh, chCode: r.chCode, tplId: r.tplId, able: r.able })) cnt++
  }
  message.success(`克隆完成，新增 ${cnt} 个组合${skipCount.value ? `，跳过 ${skipCount.value} 个已存在` : ''}`)
  emit('update:open', false)
}
</script>

<style scoped>
.hint { font-size: 12px; color: #8c98a8; margin-top: 6px; }
.ch-toolbar { display: flex; justify-content: space-between; margin-bottom: 8px; }
.ch-grid { max-height: 400px; overflow: auto; display: grid;
  grid-template-columns: repeat(2, 1fr); gap: 6px; padding: 4px; border: 1px solid #f0f0f0; border-radius: 4px; }
.ch-item { display: flex; gap: 8px; align-items: flex-start; padding: 6px 8px; border-radius: 4px;
  cursor: pointer; border: 1px solid transparent; }
.ch-item:hover { background: #f5faff; }
.ch-item.selected { background: #e6f4ff; border-color: #91caff; }
.ch-text { flex: 1; min-width: 0; }
.ch-code { font-size: 12px; font-weight: 600; color: #1f1f1f; }
.ch-name { font-size: 11px; color: #8c98a8; }

</style>
