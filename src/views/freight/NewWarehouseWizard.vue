<template>
  <a-drawer :open="open" @update:open="(v) => emit('update:open', v)"
    width="780" title="按仓新增 · 批量配置组合" placement="right" :body-style="{padding: '12px 16px'}">
    <a-steps :current="step" size="small" style="margin-bottom: 16px"
      :items="[{title:'选择仓库'},{title:'选择运费模板'},{title:'选择物流渠道'},{title:'预览并提交'}]" />

    <!-- Step 0：选仓库 -->
    <div v-if="step === 0">
      <a-form layout="vertical">
        <a-form-item label="目标仓库（可直接复用既有仓库主数据）" required>
          <a-select v-model:value="form.whCode" show-search :options="whOpts" :filter-option="filterOpt"
            placeholder="搜索仓库编码或名称" />
        </a-form-item>
        <a-alert v-if="curWh" :message="`该仓库当前已有 ${curWh.total} 个组合（启用 ${curWh.enabled}），向导只新增不覆盖`"
          type="info" show-icon />
      </a-form>
    </div>

    <!-- Step 1：选模板（只能从已有模板中选） -->
    <div v-else-if="step === 1">
      <a-form-item label="选择运费模板" required>
        <a-select v-model:value="form.tplId" show-search :options="tplOpts" :filter-option="filterOpt"
          placeholder="搜索模板名称" />
        <div v-if="form.tplId" class="hint">
          此模板被 <b>{{ tplStat.total }}</b> 个组合复用（覆盖 <b>{{ tplStat.whCount }}</b> 个仓库）
        </div>
        <div v-else class="hint">如需新建模板，请前往「运费模板」管理页</div>
      </a-form-item>
    </div>

    <!-- Step 2：选渠道 -->
    <div v-else-if="step === 2">
      <div class="ch-toolbar">
        <a-space>
          <a-button size="small" @click="pasteOpen = true">批量粘贴渠道编码</a-button>
          <a-button size="small" @click="quickPick('all')">全选</a-button>
          <a-button size="small" @click="quickPick('clear')">清空</a-button>
        </a-space>
        <a-input v-model:value="chKw" placeholder="搜索渠道" size="small" style="width:200px" allow-clear />
      </div>
      <div class="ch-grid">
        <label v-for="c in chListFiltered" :key="c.code" class="ch-item"
          :class="{ selected: form.chCodes.includes(c.code), exists: existsSet.has(c.code) }">
          <a-checkbox :checked="form.chCodes.includes(c.code)" :disabled="existsSet.has(c.code)"
            @change="(e) => toggleCh(c.code, e.target.checked)" />
          <div class="ch-text">
            <div class="ch-code">{{ c.code }}
              <a-tag v-if="existsSet.has(c.code)" color="default" size="small">已配</a-tag>
            </div>
            <div class="ch-name">{{ c.name }}</div>
          </div>
        </label>
      </div>
      <div class="hint">已选 <b>{{ form.chCodes.length }}</b> 个渠道（已配渠道自动排除）</div>

      <a-modal v-model:open="pasteOpen" title="批量粘贴渠道编码" width="520" @ok="applyPaste">
        <a-textarea v-model:value="pasteText" :rows="8"
          placeholder="一行一个，或用逗号 / 空格 / 分号分隔。例如：&#10;US_FEDEX_GROUND&#10;TEMU_GOFO" />
        <div class="hint">将匹配 <b>渠道编码</b>，未匹配或已配置的会忽略并提示</div>
      </a-modal>
    </div>

    <!-- Step 3：预览 -->
    <div v-else-if="step === 3">
      <a-alert type="success" show-icon
        :message="`即将为仓库 ${form.whCode} 创建 ${form.chCodes.length} 个组合，全部使用模板：${previewTplName}`" />
      <a-table :columns="prevCols" :data-source="previewRows" row-key="chCode" size="small" bordered
        :pagination="{ pageSize: 8, size: 'small' }" style="margin-top: 12px" />
    </div>

    <template #footer>
      <a-space style="float: right">
        <a-button v-if="step > 0" @click="step--">上一步</a-button>
        <a-button @click="emit('update:open', false)">取消</a-button>
        <a-button v-if="step < 3" type="primary" :disabled="!canNext" @click="step++">下一步</a-button>
        <a-button v-else type="primary" @click="onSubmit">确认提交</a-button>
      </a-space>
    </template>
  </a-drawer>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { message } from 'ant-design-vue'
import {
  state, warehousesWithStat, channelsWithStat, templatesWithStat,
  combosByWh, combosByTpl, addCombo
} from '@/views/freight/freightStore'

const props = defineProps({ open: Boolean })
const emit = defineEmits(['update:open'])

const step = ref(0)
const chKw = ref('')
const pasteOpen = ref(false)
const pasteText = ref('')
const form = reactive({
  whCode: undefined, tplId: undefined, chCodes: []
})

watch(() => props.open, (v) => {
  if (v) {
    step.value = 0
    form.whCode = undefined; form.tplId = undefined; form.chCodes = []
    pasteText.value = ''
  }
})

const filterOpt = (input, option) =>
  (option.label || '').toLowerCase().includes(input.toLowerCase())

const whOpts = computed(() => warehousesWithStat.value.map((w) => ({
  value: w.code, label: `${w.code} · ${w.name}（已有 ${w.total} 组合）`
})))
const tplOpts = computed(() => templatesWithStat.value.map((t) => ({
  value: t.id, label: `${t.name}（被 ${t.total} 个组合复用）`
})))

const curWh = computed(() => warehousesWithStat.value.find((w) => w.code === form.whCode))

const existsSet = computed(() => new Set(combosByWh(form.whCode || '').map((c) => c.chCode)))

const tplStat = computed(() => {
  if (!form.tplId) return { total: 0, whCount: 0 }
  const list = combosByTpl(form.tplId)
  return { total: list.length, whCount: new Set(list.map((c) => c.whCode)).size }
})

const chListFiltered = computed(() => {
  let list = channelsWithStat.value
  const k = chKw.value.toLowerCase().trim()
  if (k) list = list.filter((c) => c.code.toLowerCase().includes(k) || c.name.toLowerCase().includes(k))
  return list
})

function toggleCh(code, checked) {
  const i = form.chCodes.indexOf(code)
  if (checked && i < 0) form.chCodes.push(code)
  if (!checked && i >= 0) form.chCodes.splice(i, 1)
}
function quickPick(mode) {
  if (mode === 'clear') { form.chCodes = []; return }
  form.chCodes = channelsWithStat.value.filter((c) => !existsSet.value.has(c.code)).map((c) => c.code)
}
function applyPaste() {
  const tokens = (pasteText.value || '').split(/[\s,;]+/).map((t) => t.trim()).filter(Boolean)
  if (!tokens.length) { pasteOpen.value = false; return }
  const matched = []; const unmatched = []; const skipped = []
  tokens.forEach((t) => {
    const c = state.channels.find((x) => x.code.toUpperCase() === t.toUpperCase())
    if (!c) unmatched.push(t)
    else if (existsSet.value.has(c.code)) skipped.push(c.code)
    else matched.push(c.code)
  })
  const merged = Array.from(new Set([...form.chCodes, ...matched]))
  form.chCodes = merged
  const parts = [`新增 ${matched.length} 个`]
  if (skipped.length) parts.push(`已配 ${skipped.length} 个跳过`)
  if (unmatched.length) parts.push(`${unmatched.length} 个未匹配：${unmatched.slice(0, 3).join('、')}${unmatched.length > 3 ? '…' : ''}`)
  message[unmatched.length ? 'warn' : 'success'](parts.join('，'))
  pasteOpen.value = false
  pasteText.value = ''
}

const canNext = computed(() => {
  if (step.value === 0) return !!form.whCode
  if (step.value === 1) return !!form.tplId
  if (step.value === 2) return form.chCodes.length > 0
  return true
})

const previewTplName = computed(() =>
  state.templates.find((t) => t.id === form.tplId)?.name || '')
const previewRows = computed(() => form.chCodes.map((code) => {
  const c = state.channels.find((x) => x.code === code)
  return { chCode: code, chName: c?.name, tpl: previewTplName.value }
}))
const prevCols = [
  { title: '物流渠道编码', dataIndex: 'chCode', width: 200 },
  { title: '物流渠道名称', dataIndex: 'chName' },
  { title: '运费模板', dataIndex: 'tpl', width: 220 }
]

function onSubmit() {
  let cnt = 0
  form.chCodes.forEach((chCode) => {
    if (addCombo({ whCode: form.whCode, chCode, tplId: form.tplId, able: 1 })) cnt++
  })
  message.success(`已为 ${form.whCode} 新增 ${cnt} 个组合`)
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
.ch-item.exists { background: #fafafa; opacity: 0.6; cursor: not-allowed; }
.ch-text { flex: 1; min-width: 0; }
.ch-code { font-size: 12px; font-weight: 600; color: #1f1f1f; }
.ch-name { font-size: 11px; color: #8c98a8; }
</style>
