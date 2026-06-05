<template>
  <div class="filter-bar">
    <a-form layout="inline" :model="form">
      <a-row :gutter="8" style="width: 100%">
        <a-col v-for="f in shownFields" :key="f.key" :span="6">
          <a-form-item :label="f.label">
            <a-select
              v-if="f.type === 'select'"
              v-model:value="form[f.key]"
              :options="f.options"
              :placeholder="f.placeholder || '请选择'"
              allow-clear
              size="small"
              style="width: 100%"
            />
            <a-range-picker
              v-else-if="f.type === 'date'"
              v-model:value="form[f.key]"
              size="small"
              style="width: 100%"
            />
            <a-input
              v-else
              v-model:value="form[f.key]"
              :placeholder="f.placeholder || '请输入'"
              allow-clear
              size="small"
            />
          </a-form-item>
        </a-col>
      </a-row>
    </a-form>
    <div class="filter-actions">
      <a-space>
        <a-button type="primary" size="small" @click="$emit('search', form)"><SearchOutlined /> 查询</a-button>
        <a-button size="small" @click="reset"><RedoOutlined /> 重置</a-button>
        <a-button type="link" size="small" @click="expanded = !expanded">
          {{ expanded ? '收起' : '展开' }}
          <DownOutlined :rotate="expanded ? 180 : 0" />
        </a-button>
      </a-space>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, computed } from 'vue'
import { SearchOutlined, RedoOutlined, DownOutlined } from '@ant-design/icons-vue'
import { PLATFORMS, ORDER_STATUS, WAREHOUSES } from '@/mock/constants'

defineEmits(['search'])

const expanded = ref(false)

const platformOpts = PLATFORMS.map((p) => ({ value: p.value, label: p.label }))
const statusOpts = Object.entries(ORDER_STATUS).map(([k, v]) => ({ value: k, label: v.text }))
const whOpts = WAREHOUSES.map((w) => ({ value: w.code, label: w.name }))

const fields = [
  { key: 'order_no', label: '系统单号' },
  { key: 'platform_order_no', label: '平台单号' },
  { key: 'shop', label: '店铺账号' },
  { key: 'sku', label: 'SKU' },
  { key: 'platform', label: '平台', type: 'select', options: platformOpts },
  { key: 'status', label: '系统订单状态', type: 'select', options: statusOpts },
  { key: 'buyer', label: '收件人' },
  { key: 'seller_sku', label: 'SellerSku' },
  { key: 'tracking', label: '物流单号' },
  { key: 'warehouse', label: '发货仓库', type: 'select', options: whOpts },
  { key: 'carrier', label: '物流商' },
  { key: 'note', label: '订单备注' },
  { key: 'wms_status', label: 'WMS 订单状态' },
  { key: 'track_status', label: '物流轨迹状态' },
  { key: 'wh_status', label: '仓库流转状态' },
  { key: 'created', label: '下单时间', type: 'date' }
]

const form = reactive(Object.fromEntries(fields.map((f) => [f.key, undefined])))

const shownFields = computed(() => (expanded.value ? fields : fields.slice(0, 8)))

function reset() {
  fields.forEach((f) => (form[f.key] = undefined))
}
</script>

<style scoped>
.filter-bar {
  background: #fff;
  padding: 12px 14px 4px;
  border-radius: 6px;
  margin-bottom: 8px;
}
.filter-actions { text-align: right; padding: 4px 0; }
</style>
