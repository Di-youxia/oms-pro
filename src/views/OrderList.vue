<template>
  <div class="order-list">
    <OrderFilterBar @search="onSearch" />

    <div class="page-card">
      <!-- 状态子标签 -->
      <a-tabs v-model:activeKey="statusTab" size="small" class="status-tab-bar" @change="applyFilter">
        <a-tab-pane v-for="t in STATUS_TABS" :key="t.key" :tab="`${t.label}(${countOf(t.key)})`" />
      </a-tabs>

      <!-- 工具栏 -->
      <div class="toolbar">
        <span class="toolbar-title">订单管理</span>
        <a-space>
          <a-button size="small"><AppstoreOutlined /> 批量操作 <DownOutlined /></a-button>
          <a-button size="small">订单合并</a-button>
          <a-button size="small">还原订单</a-button>
          <a-button type="primary" size="small"><DownloadOutlined /> 导出 <DownOutlined /></a-button>
          <a-tooltip title="刷新"><a-button size="small" @click="applyFilter"><RedoOutlined /></a-button></a-tooltip>
        </a-space>
      </div>

      <!-- 主表格 -->
      <a-table
        class="oms-order-table"
        :columns="columns"
        :data-source="filtered"
        :row-selection="{ selectedRowKeys, onChange: (k) => (selectedRowKeys = k) }"
        :pagination="pagination"
        row-key="id"
        size="small"
        :scroll="{ x: 1600 }"
        bordered
      >
        <template #bodyCell="{ column, record }">
          <!-- 订单信息 -->
          <template v-if="column.key === 'orderInfo'">
            <div>系统编号：<span class="cell-link" @click="openDetail(record)">{{ record.order_no }}</span> <CopyOutlined class="copy" /></div>
            <div>平台单号：{{ record.platform_order_no }}</div>
            <div>店铺账号：<PlatformTag :platform="record.platform" /> {{ record.shop_name }}</div>
            <div>收件人：<a class="cell-link">{{ record.buyer_name }}</a> 查看地址</div>
            <div>{{ record.location }}</div>
            <div>订单金额：{{ record.currency }} {{ record.order_amount }}</div>
            <div>订单来源：{{ record.order_source }}</div>
            <div>订单类型：{{ record.order_type }}</div>
          </template>

          <!-- 订单明细 -->
          <template v-else-if="column.key === 'orderDetail'">
            <div class="detail-cell">
              <div class="thumb" :style="{ background: record.item.color }">{{ record.item.chair }}</div>
              <div class="detail-text">
                <div>SellerSku: <span class="cell-strong">{{ record.item.sellerSku }}</span></div>
                <div>SKU: {{ record.item.sku }} <a-tag v-if="record.is_customized" color="purple" size="small">定制</a-tag></div>
                <div>中文名称：{{ record.item.name }}</div>
                <div>尺寸重量：{{ record.item.size }}</div>
                <div class="muted">运营备注：运营帮于事业部/标准成</div>
              </div>
            </div>
          </template>

          <!-- 状态 -->
          <template v-else-if="column.key === 'statusInfo'">
            <div>系统订单状态：<a-tag :color="ORDER_STATUS[record.order_status].color">{{ ORDER_STATUS[record.order_status].text }}</a-tag></div>
            <div>仓库流转状态：{{ record.warehouse_status }}</div>
            <div>WMS 订单状态：{{ record.wms_status }}</div>
            <div>物流轨迹状态：{{ record.track_status }}</div>
            <div>轨迹更新时间：{{ record.track_update_at }}</div>
            <div>异常标记：<a-tag v-if="record.exception_flag !== '无'" color="volcano">{{ record.exception_flag }}</a-tag><span v-else>无</span></div>
            <div>{{ record.op_remark }}</div>
          </template>

          <!-- 发货信息 -->
          <template v-else-if="column.key === 'shipInfo'">
            <div>发货仓库：{{ record.warehouse_name }}</div>
            <div>仓库地：{{ record.ship_warehouse_note }}</div>
            <div>物流商：{{ record.carrier }}</div>
            <div>物流单号：<span class="cell-link">{{ record.tracking_number }}</span></div>
            <div>软件号：Gary hwff</div>
            <div>买家备注：<a-tag v-if="record.buyer_note !== '无'" color="orange">{{ record.buyer_note }}</a-tag><span v-else>无</span></div>
            <div>{{ record.cancel_apply }}</div>
            <div>签名备注：{{ record.sign_note }}</div>
          </template>

          <!-- 备注 -->
          <template v-else-if="column.key === 'remark'">
            <div>买家留言：<a class="cell-link">{{ record.buyer_note }}</a></div>
            <div>订单备注：{{ record.seller_note }}</div>
            <div>SLA：<a-tag :color="SLA_LEVELS[record.sla_level].color">{{ SLA_LEVELS[record.sla_level].text }}</a-tag></div>
          </template>

          <!-- 时间 -->
          <template v-else-if="column.key === 'times'">
            <div>下单：{{ record.times.placed }}</div>
            <div>付款：{{ record.times.paid }}</div>
            <div>付款入仓：{{ record.times.pay_warehouse }}</div>
            <div>预计发货：{{ record.times.target_ship }}</div>
            <div>平台发货：{{ record.times.platform_ship }}</div>
            <div>ERP 创建：{{ record.times.erp_create }}</div>
          </template>

          <!-- 操作 -->
          <template v-else-if="column.key === 'action'">
            <a-space direction="vertical" size="2">
              <a class="cell-link" @click="openDetail(record)">详情</a>
              <a v-if="record.order_status === 'PENDING_REVIEW'" class="cell-link">审核</a>
              <a v-if="record.order_status === 'REVIEW_PASSED'" class="cell-link">分配仓库</a>
              <a v-if="record.order_status === 'WAREHOUSE_ASSIGNED'" class="cell-link">推送 WMS</a>
              <a class="cell-link">轨迹</a>
              <a class="cell-link" style="color:#ff4d4f">取消</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  AppstoreOutlined, DownOutlined, DownloadOutlined, RedoOutlined, CopyOutlined
} from '@ant-design/icons-vue'
import OrderFilterBar from './order/OrderFilterBar.vue'
import PlatformTag from '@/components/PlatformTag.vue'
import { ORDERS } from '@/mock/orders'
import { ORDER_STATUS, STATUS_TABS, SLA_LEVELS } from '@/mock/constants'

const router = useRouter()
const statusTab = ref('all')
const selectedRowKeys = ref([])
const keyword = ref({})

const columns = [
  { title: '序号', dataIndex: 'seq', width: 50, fixed: 'left' },
  { title: '订单信息', key: 'orderInfo', width: 260 },
  { title: '订单明细', key: 'orderDetail', width: 300 },
  { title: '状态', key: 'statusInfo', width: 260 },
  { title: '发货信息', key: 'shipInfo', width: 260 },
  { title: '备注', key: 'remark', width: 150 },
  { title: '时间(北京)', key: 'times', width: 220 },
  { title: '操作', key: 'action', width: 100, fixed: 'right' }
]

const pagination = { pageSize: 10, showSizeChanger: true, showTotal: (t) => `共 ${t} 条` }

function matchTab(o, key) {
  if (key === 'all') return true
  if (key === 'pending') return ['PENDING_REVIEW', 'REVIEW_PASSED', 'WAREHOUSE_ASSIGNED'].includes(o.order_status)
  if (key === 'frozen') return o.exception_flag === '冻结件'
  if (key === 'defective') return o.exception_flag === '问题件'
  if (key === 'staged') return o.order_status === 'WMS_PROCESSING'
  if (key === 'platform_cancelled') return o.order_status === 'CANCELLED'
  if (key === 'platform_shipped') return ['SHIPPED', 'IN_TRANSIT', 'DELIVERED'].includes(o.order_status)
  return o.order_status === key
}

const filtered = computed(() => ORDERS.filter((o) => matchTab(o, statusTab.value)))

function countOf(key) {
  return ORDERS.filter((o) => matchTab(o, key)).length
}
function applyFilter() {}
function onSearch(form) { keyword.value = { ...form } }
function openDetail(record) { router.push(`/orders/${record.id}`) }
</script>

<style scoped>
.toolbar {
  display: flex; align-items: center; justify-content: space-between;
  padding: 6px 0 10px;
}
.toolbar-title { font-size: 14px; font-weight: 600; }
.detail-cell { display: flex; gap: 8px; }
.thumb {
  width: 56px; height: 56px; border-radius: 4px; flex: none;
  display: flex; align-items: center; justify-content: center;
  color: #fff; font-size: 11px; text-align: center;
}
.detail-text { flex: 1; min-width: 0; }
.muted { color: #8c98a8; }
.copy { color: #8c98a8; cursor: pointer; }
</style>
