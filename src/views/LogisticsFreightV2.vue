<template>
  <div class="freight-v2">
    <!-- 顶部：标题 -->
    <div class="page-card top-card">
      <span class="title">物流运费</span>
    </div>

    <!-- 主操作区 -->
    <div class="page-card main-card">
      <!-- 查询条件 + 操作按钮 同一排 -->
      <div class="toolbar">
        <div class="filters">
          <a-select v-model:value="draft.wh" mode="multiple" allow-clear placeholder="仓库" style="width: 200px"
            :max-tag-count="1" show-search :filter-option="filterOpt" :options="whOpts" />
          <a-select v-model:value="draft.ch" mode="multiple" allow-clear placeholder="物流渠道" style="width: 200px"
            :max-tag-count="1" show-search :filter-option="filterOpt" :options="chOpts" />
          <a-select v-model:value="draft.tpl" mode="multiple" allow-clear placeholder="运费模板" style="width: 200px"
            :max-tag-count="1" show-search :filter-option="filterOpt" :options="tplOpts" />
          <a-select v-model:value="draft.status" allow-clear placeholder="状态" style="width: 110px"
            :options="[{value:1,label:'启用'},{value:0,label:'停用'}]" />
          <a-button type="primary" @click="onSearch">查询</a-button>
          <a-button @click="resetFilter">重置</a-button>
        </div>
        <a-space>
          <a-button type="primary" @click="openWizard('newWh')">
            <template #icon><PlusOutlined /></template>按仓新增
          </a-button>
          <a-button @click="openWizard('clone')">
            <template #icon><CopyOutlined /></template>克隆仓库配置
          </a-button>
          <a-divider type="vertical" />
          <a-button :disabled="!selectedIds.length" @click="onBulkAble(1)">批量启用</a-button>
          <a-button :disabled="!selectedIds.length" @click="onBulkAble(0)">批量停用</a-button>
          <a-button :disabled="!selectedIds.length" @click="openBatchCopy">批量复制</a-button>
          <a-tooltip title="导出当前结果"><a-button :icon="h(DownloadOutlined)" /></a-tooltip>
        </a-space>
      </div>

      <!-- 视图主体 -->
      <div class="view-body">
        <WarehouseView :filter="filter" v-model:selectedIds="selectedIds" />
      </div>
    </div>

    <!-- 需求文档（页面底部，可滚动查看） -->
    <div class="page-card doc-card">
      <div class="doc-head">需求文档</div>
      <pre class="doc-body">{{ docContent }}</pre>
    </div>

    <!-- 向导抽屉 -->
    <NewWarehouseWizard v-model:open="wiz.newWh" />
    <CloneWarehouseWizard v-model:open="wiz.clone" />
    <BatchCopyDrawer v-model:open="batchCopyOpen" :source="selectedCombos" @done="onBatchCopyDone" />
  </div>
</template>

<script setup>
import { ref, reactive, computed, h } from 'vue'
import { message } from 'ant-design-vue'
import {
  PlusOutlined, CopyOutlined, DownloadOutlined
} from '@ant-design/icons-vue'
import {
  state, warehousesWithStat, channelsWithStat, templatesWithStat,
  bulkSetAble
} from '@/views/freight/freightStore'
import WarehouseView from '@/views/freight/WarehouseView.vue'
import NewWarehouseWizard from '@/views/freight/NewWarehouseWizard.vue'
import CloneWarehouseWizard from '@/views/freight/CloneWarehouseWizard.vue'
import BatchCopyDrawer from '@/views/freight/BatchCopyDrawer.vue'
import docContent from '@/views/freight/README.md?raw'

// draft 为编辑中的查询条件，filter 为已应用的条件（点查询后才同步）
const draft = reactive({ wh: [], ch: [], tpl: [], status: undefined })
const filter = reactive({ wh: [], ch: [], tpl: [], status: undefined })
const selectedIds = ref([])
const batchCopyOpen = ref(false)
const selectedCombos = computed(() =>
  state.combos.filter((c) => selectedIds.value.includes(c.id)))

const filterOpt = (input, option) =>
  (option.label || '').toLowerCase().includes(input.toLowerCase()) ||
  (option.value || '').toLowerCase().includes(input.toLowerCase())

const whOpts = computed(() => warehousesWithStat.value.map((w) => ({
  value: w.code, label: `${w.code} · ${w.name}`
})))
const chOpts = computed(() => channelsWithStat.value.map((c) => ({
  value: c.code, label: `${c.code} · ${c.name}`
})))
const tplOpts = computed(() => templatesWithStat.value.map((t) => ({
  value: t.id, label: `${t.name}（${t.total}）`
})))

const wiz = reactive({ newWh: false, clone: false })
const openWizard = (k) => { wiz[k] = true }
function onSearch() {
  filter.wh = [...draft.wh]
  filter.ch = [...draft.ch]
  filter.tpl = [...draft.tpl]
  filter.status = draft.status
}
function resetFilter() {
  draft.wh = []; draft.ch = []; draft.tpl = []
  draft.status = undefined
  onSearch()
}
function onBulkAble(able) {
  bulkSetAble(selectedIds.value, able)
  message.success(`已${able ? '启用' : '停用'} ${selectedIds.value.length} 个组合`)
  selectedIds.value = []
}
function openBatchCopy() {
  if (!selectedIds.value.length) return
  batchCopyOpen.value = true
}
function onBatchCopyDone(n) {
  if (n > 0) selectedIds.value = []
}
</script>

<style scoped>
.freight-v2 { display: flex; flex-direction: column; gap: 10px; }
.top-card { padding: 10px 14px; }
.title { font-size: 15px; font-weight: 600; }
.main-card { padding: 10px 12px; }
.toolbar { display: flex; justify-content: space-between; align-items: flex-start;
  gap: 12px; margin-bottom: 8px; flex-wrap: wrap; }
.filters { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; flex: 1; min-width: 0; }
.view-body { min-height: 400px; }
.sel-tag { font-size: 12px; color: #1677ff; padding: 0 4px; }
.doc-card { padding: 14px 18px; }
.doc-head { font-size: 14px; font-weight: 600; color: #1f1f1f; margin-bottom: 10px;
  padding-bottom: 8px; border-bottom: 1px solid #f0f0f0; }
.doc-body { font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif; font-size: 13px;
  line-height: 1.85; color: #3f3f3f; white-space: pre-wrap; word-break: break-word;
  margin: 0; background: #fafbfc; border: 1px solid #f0f0f0; border-radius: 4px;
  padding: 12px 16px; max-height: 600px; overflow: auto; }
</style>
