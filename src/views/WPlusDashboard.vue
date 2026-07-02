<template>
  <div class="wp-page">
    <a-tabs v-model:activeKey="activeTab" size="small" class="wp-tabs">
      <a-tab-pane key="inv" tab="W+库存跟进" />
      <a-tab-pane key="pick" tab="W+产品挑选" />
    </a-tabs>

    <!-- ===== Tab 1：W+库存跟进 ===== -->
    <template v-if="activeTab === 'inv'">
      <div class="wp-filter">
        <a-input-group compact class="grp-sku">
          <a-input v-model:value="invForm.sellerSku" placeholder="SellerSku" size="small" allow-clear style="width:180px" />
          <a-select v-model:value="invForm.match" size="small" style="width:74px" :options="MATCH_OPTS" />
        </a-input-group>
        <a-select v-model:value="invForm.shop" placeholder="店铺账号" size="small" allow-clear style="width:140px" :options="SHOP_OPTIONS" />
        <a-select v-model:value="invForm.isCombo" placeholder="是否组合产品" size="small" allow-clear style="width:140px" :options="YN_OPTS" />
        <a-select v-model:value="invForm.type" placeholder="类型" size="small" allow-clear style="width:120px" :options="TYPE_OPTIONS" />
        <a-select v-model:value="invForm.region" placeholder="库存区域分布" size="small" allow-clear style="width:140px" :options="REGION_OPTIONS" />
        <a-select v-model:value="invForm.warning" placeholder="库存预警" size="small" allow-clear style="width:120px" :options="WARNING_OPTIONS" />
        <a-button type="primary" size="small" @click="onSearch('inv')">查询</a-button>
        <a-button size="small" @click="onReset('inv')">重置</a-button>
      </div>

      <div class="wp-card">
        <div class="wp-toolbar">
          <span class="wp-toolbar-title">W+库存跟进 · 共 {{ invFiltered.length }} 条</span>
          <a-space>
            <a-button type="primary" size="small"><DownloadOutlined /> 导出</a-button>
            <a-tooltip title="刷新"><a-button size="small"><RedoOutlined /></a-button></a-tooltip>
            <a-tooltip title="列设置"><a-button size="small"><SettingOutlined /></a-button></a-tooltip>
            <a-tooltip title="全屏"><a-button size="small"><FullscreenOutlined /></a-button></a-tooltip>
          </a-space>
        </div>

        <a-table
          :columns="invColumns"
          :data-source="invFiltered"
          :pagination="pagination"
          row-key="id"
          size="small"
          bordered
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'sellerSku'"><a class="cell-link">{{ record.sellerSku }}</a></template>
            <template v-else-if="column.key === 'shop'"><a class="cell-link">{{ record.shop }}</a></template>
            <template v-else-if="column.key === 'isCombo'">{{ record.isCombo ? '是' : '否' }}</template>
            <template v-else-if="column.key === 'region'"><a class="cell-link">{{ record.region }}</a></template>
            <template v-else-if="column.key === 'warning'">
              <a-tag :color="record.warning.color">{{ record.warning.text }}</a-tag>
            </template>
            <template v-else-if="column.key === 'action'">
              <a class="cell-link" @click="openRemark(record)">修改备注</a>
            </template>
          </template>
        </a-table>
      </div>
    </template>

    <!-- ===== Tab 2：W+产品挑选 ===== -->
    <template v-else>
      <div class="wp-filter">
        <a-input-group compact class="grp-sku">
          <a-input v-model:value="pickForm.sellerSku" placeholder="SellerSku" size="small" allow-clear style="width:180px" />
          <a-select v-model:value="pickForm.match" size="small" style="width:74px" :options="MATCH_OPTS" />
        </a-input-group>
        <a-select v-model:value="pickForm.shop" placeholder="店铺账号" size="small" allow-clear style="width:140px" :options="SHOP_OPTIONS" />
        <a-select v-model:value="pickForm.isCombo" placeholder="是否组合产品" size="small" allow-clear style="width:140px" :options="YN_OPTS" />
        <a-select v-model:value="pickForm.hasRemark" placeholder="是否存在备注" size="small" allow-clear style="width:140px" :options="YN_OPTS" />
        <a-select v-model:value="pickForm.type" placeholder="类型" size="small" allow-clear style="width:120px" :options="TYPE_OPTIONS" />
        <a-select v-model:value="pickForm.region" placeholder="库存区域分布" size="small" allow-clear style="width:140px" :options="REGION_OPTIONS" />
        <a-input-number v-model:value="pickForm.minDays" placeholder="最小在库可售天数" size="small" :min="0" style="width:160px" />
        <a-input v-model:value="pickForm.remark" placeholder="备注" size="small" allow-clear style="width:140px" />
        <a-button type="primary" size="small" @click="onSearch('pick')">查询</a-button>
        <a-button size="small" @click="onReset('pick')">重置</a-button>
      </div>

      <div class="wp-card">
        <div class="wp-toolbar">
          <span class="wp-toolbar-title">
            W+产品挑选 · 共 {{ pickFiltered.length }} 条
            <span v-if="selectedKeys.length" class="muted"> · 已选 {{ selectedKeys.length }}</span>
          </span>
          <a-space>
            <a-button type="primary" size="small"><DownloadOutlined /> 导出</a-button>
            <a-button type="primary" size="small" :disabled="!selectedKeys.length" @click="openBatchRemark">批量编辑备注</a-button>
            <a-tooltip title="刷新"><a-button size="small"><RedoOutlined /></a-button></a-tooltip>
            <a-tooltip title="列设置"><a-button size="small"><SettingOutlined /></a-button></a-tooltip>
          </a-space>
        </div>

        <a-table
          :columns="pickColumns"
          :data-source="pickFiltered"
          :row-selection="{ selectedRowKeys: selectedKeys, onChange: (k) => (selectedKeys = k) }"
          :pagination="pagination"
          row-key="id"
          size="small"
          bordered
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'sellerSku'"><a class="cell-link">{{ record.sellerSku }}</a></template>
            <template v-else-if="column.key === 'shop'"><a class="cell-link">{{ record.shop }}</a></template>
            <template v-else-if="column.key === 'isCombo'">{{ record.isCombo ? '是' : '否' }}</template>
            <template v-else-if="column.key === 'region'"><a class="cell-link">{{ record.region }}</a></template>
            <template v-else-if="column.key === 'minDays'">
              <span :class="record.minDays === 0 ? 'days-zero' : (record.minDays < 7 ? 'days-low' : '')">{{ record.minDays }}</span>
            </template>
            <template v-else-if="column.key === 'action'">
              <a class="cell-link" @click="openRemark(record)">修改备注</a>
            </template>
          </template>
        </a-table>
      </div>
    </template>

    <!-- 备注编辑弹窗 -->
    <a-modal v-model:open="remarkOpen" :title="remarkTitle" @ok="onRemarkOk" width="480px">
      <div v-if="remarkTarget" class="muted" style="margin-bottom:8px">
        SellerSku：{{ remarkTarget.sellerSku }}
      </div>
      <div v-else class="muted" style="margin-bottom:8px">
        将对已选 {{ selectedKeys.length }} 条记录统一设置备注
      </div>
      <a-textarea v-model:value="remarkText" :rows="4" placeholder="请输入备注（≤200字）" :maxlength="200" show-count />
    </a-modal>
  </div>
</template>


<script setup>
import { ref, reactive, computed } from 'vue'
import { message } from 'ant-design-vue'
import {
  DownloadOutlined, RedoOutlined, SettingOutlined, FullscreenOutlined
} from '@ant-design/icons-vue'
import {
  WP_INVENTORY, WP_PICK,
  SHOP_OPTIONS, TYPE_OPTIONS, REGION_OPTIONS, WARNING_OPTIONS
} from '@/mock/wplus'

const activeTab = ref('inv')

const MATCH_OPTS = [
  { value: 'fuzzy', label: '模糊' },
  { value: 'exact', label: '精确' }
]
const YN_OPTS = [
  { value: 'Y', label: '是' },
  { value: 'N', label: '否' }
]

const pagination = { pageSize: 10, showSizeChanger: true, showTotal: (t) => `共 ${t} 条`, size: 'small' }

// ---------- Tab 1: 库存跟进 ----------
const invDraft = reactive({ sellerSku: '', match: 'fuzzy', shop: undefined, isCombo: undefined, type: undefined, region: undefined, warning: undefined })
const invForm = reactive({ ...invDraft })
const invApplied = ref({ ...invForm })

const invColumns = [
  { title: '序号', dataIndex: 'seq', width: 60, align: 'center' },
  { title: 'SellerSku', key: 'sellerSku', width: 200 },
  { title: 'SKU', dataIndex: 'sku', width: 180 },
  { title: '店铺', key: 'shop', width: 140 },
  { title: '是否为组合产品', key: 'isCombo', width: 130, align: 'center' },
  { title: '类型', dataIndex: 'type', width: 90, align: 'center' },
  { title: '库存区域分布', key: 'region', width: 120, align: 'center' },
  { title: '库存预警', key: 'warning', width: 100, align: 'center' },
  { title: '备注', dataIndex: 'remark', ellipsis: true },
  { title: '操作', key: 'action', width: 90, align: 'center', fixed: 'right' }
]

const invFiltered = computed(() => {
  const f = invApplied.value
  return WP_INVENTORY.filter((r) => {
    if (f.sellerSku) {
      const v = r.sellerSku.toLowerCase(), k = f.sellerSku.toLowerCase()
      if (f.match === 'exact' ? v !== k : !v.includes(k)) return false
    }
    if (f.shop && r.shop !== f.shop) return false
    if (f.isCombo && (r.isCombo ? 'Y' : 'N') !== f.isCombo) return false
    if (f.type && r.type !== f.type) return false
    if (f.region && r.region !== f.region) return false
    if (f.warning && r.warning.text !== f.warning) return false
    return true
  })
})

// ---------- Tab 2: 产品挑选 ----------
const pickForm = reactive({ sellerSku: '', match: 'fuzzy', shop: undefined, isCombo: undefined, hasRemark: undefined, type: undefined, region: undefined, minDays: undefined, remark: '' })
const pickApplied = ref({ ...pickForm })
const selectedKeys = ref([])

const pickColumns = [
  { title: '序号', dataIndex: 'seq', width: 60, align: 'center' },
  { title: 'SellerSku', key: 'sellerSku', width: 180 },
  { title: 'SKU', dataIndex: 'sku', width: 220 },
  { title: '店铺', key: 'shop', width: 140 },
  { title: '是否为组合产品', key: 'isCombo', width: 130, align: 'center' },
  { title: '类型', dataIndex: 'type', width: 90, align: 'center' },
  { title: '库存区域分布', key: 'region', width: 120, align: 'center' },
  { title: '区域最小在库可售天数', key: 'minDays', width: 170, align: 'center' },
  { title: '备注', dataIndex: 'remark', ellipsis: true },
  { title: '操作', key: 'action', width: 90, align: 'center', fixed: 'right' }
]

const pickFiltered = computed(() => {
  const f = pickApplied.value
  return WP_PICK.filter((r) => {
    if (f.sellerSku) {
      const v = r.sellerSku.toLowerCase(), k = f.sellerSku.toLowerCase()
      if (f.match === 'exact' ? v !== k : !v.includes(k)) return false
    }
    if (f.shop && r.shop !== f.shop) return false
    if (f.isCombo && (r.isCombo ? 'Y' : 'N') !== f.isCombo) return false
    if (f.hasRemark) {
      const has = !!(r.remark && r.remark.trim())
      if ((has ? 'Y' : 'N') !== f.hasRemark) return false
    }
    if (f.type && r.type !== f.type) return false
    if (f.region && r.region !== f.region) return false
    if (f.minDays != null && f.minDays !== '' && r.minDays > Number(f.minDays)) return false
    if (f.remark && !(r.remark || '').includes(f.remark)) return false
    return true
  })
})

// ---------- 搜索 / 重置 ----------
function onSearch(which) {
  if (which === 'inv') invApplied.value = { ...invForm }
  else pickApplied.value = { ...pickForm }
}
function onReset(which) {
  if (which === 'inv') {
    Object.assign(invForm, { sellerSku: '', match: 'fuzzy', shop: undefined, isCombo: undefined, type: undefined, region: undefined, warning: undefined })
    invApplied.value = { ...invForm }
  } else {
    Object.assign(pickForm, { sellerSku: '', match: 'fuzzy', shop: undefined, isCombo: undefined, hasRemark: undefined, type: undefined, region: undefined, minDays: undefined, remark: '' })
    pickApplied.value = { ...pickForm }
    selectedKeys.value = []
  }
}

// ---------- 备注弹窗 ----------
const remarkOpen = ref(false)
const remarkTarget = ref(null)
const remarkText = ref('')
const remarkTitle = computed(() => remarkTarget.value ? '修改备注' : '批量编辑备注')
function openRemark(record) {
  remarkTarget.value = record
  remarkText.value = record.remark || ''
  remarkOpen.value = true
}
function openBatchRemark() {
  if (!selectedKeys.value.length) return
  remarkTarget.value = null
  remarkText.value = ''
  remarkOpen.value = true
}
function onRemarkOk() {
  if (remarkTarget.value) {
    remarkTarget.value.remark = remarkText.value
    message.success('备注已更新')
  } else {
    const n = selectedKeys.value.length
    const set = new Set(selectedKeys.value)
    WP_PICK.forEach((r) => { if (set.has(r.id)) r.remark = remarkText.value })
    message.success(`已批量更新 ${n} 条记录的备注`)
    selectedKeys.value = []
  }
  remarkOpen.value = false
}
</script>

<style scoped>
.wp-page { padding: 4px; }
.wp-tabs {
  background: #fff; border-radius: 4px; padding: 0 12px; margin-bottom: 8px;
}
.wp-tabs :deep(.ant-tabs-nav) { margin: 0; }

.wp-filter {
  display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
  padding: 10px 12px; background: #fff; border-radius: 4px; margin-bottom: 8px;
}
.grp-sku { display: inline-flex; }
.grp-sku :deep(.ant-input) { border-top-right-radius: 0; border-bottom-right-radius: 0; }
.grp-sku :deep(.ant-select .ant-select-selector) {
  border-top-left-radius: 0; border-bottom-left-radius: 0; border-left: 0;
}

.wp-card { background: #fff; border-radius: 4px; padding: 8px 12px 12px; }
.wp-toolbar {
  display: flex; align-items: center; justify-content: space-between;
  padding: 4px 0 10px;
}
.wp-toolbar-title { font-size: 13px; font-weight: 600; color: #1f1f1f; }
.muted { color: #8c98a8; font-weight: 400; }

.cell-link { color: #1677ff; cursor: pointer; }
.cell-link:hover { color: #4096ff; }

.days-zero { color: #ff4d4f; font-weight: 600; }
.days-low { color: #faad14; font-weight: 600; }

:deep(.ant-table-thead > tr > th) { background: #fafafa; font-weight: 600; }
</style>
