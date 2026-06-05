import { PLATFORMS, WAREHOUSES } from './constants'

const SAMPLE = [
  {
    sku: 'A101-082-001-027', sellerSku: 'SW-ST5-Dining-Set-WFS-blue',
    name: '一体式儿童伸缩四脚凳套装-PE-蓝色', size: '39.76×23.23×7.76in 100.9 lb',
    chair: '办公椅', amount: 5366.61, weight: '单品 6 件', color: '#9ab8d8'
  },
  {
    sku: 'A081-050-001-027', sellerSku: 'SW-ST5-Dining-Set-WFS-blue',
    name: '二代新潮厨房简易餐桌套装-木-墨黄', size: '38.37×34.58×34.6in 65.7 lb',
    chair: '餐桌椅', amount: 191.41, weight: '单品 6 件', color: '#6b8f5a'
  },
  {
    sku: 'B233-110-005-014', sellerSku: 'SW-OUT-Patio-Sofa-3S-gray',
    name: '户外庭院三人位转角沙发组合-灰色', size: '78.74×31.50×27.55in 142.3 lb',
    chair: '户外沙发', amount: 829.00, weight: '单品 3 件', color: '#9e9e9e'
  },
  {
    sku: 'C540-021-003-009', sellerSku: 'SW-BED-Storage-Queen-walnut',
    name: '现代储物床架 Queen 胡桃木色', size: '85.0×64.0×40.0in 168.0 lb',
    chair: '床架', amount: 459.99, weight: '单品 1 件', color: '#8d6e63'
  }
]

const STATUS_FLOW = [
  'PENDING_REVIEW', 'REVIEW_PASSED', 'WAREHOUSE_ASSIGNED',
  'WMS_PROCESSING', 'SHIPPED', 'IN_TRANSIT', 'DELIVERED', 'EXCEPTION', 'CANCELLED'
]

const WMS_STATES = ['已创建', '已拣货', '已打包', '已出库', '待处理']
const TRACK_STATES = ['运输中事业部/标准成', '已揽收', '到达分拣中心', '派送中', '已签收']

function pad(n, len = 6) {
  return String(n).padStart(len, '0')
}

export const ORDERS = Array.from({ length: 14 }).map((_, i) => {
  const platform = PLATFORMS[i % PLATFORMS.length]
  const item = SAMPLE[i % SAMPLE.length]
  const status = STATUS_FLOW[i % STATUS_FLOW.length]
  const wh = WAREHOUSES[i % WAREHOUSES.length]
  const slaPool = ['NORMAL', 'NORMAL', 'P3', 'P2', 'P1']
  const sla = slaPool[i % slaPool.length]
  return {
    id: i + 1,
    seq: i + 1,
    order_no: `VA26060${pad(312135 + i, 6)}`,
    platform: platform.value,
    platform_order_no: `114-7723167-830${pad(5835 + i * 7, 4)}`,
    shop_name: `SURWALL_US`,
    shop_channel: platform.en,
    buyer_name: ['John Smith', 'Emily Davis', 'Michael Brown', 'Sarah Wilson'][i % 4],
    buyer_email: `buyer${i + 1}@example.com`,
    buyer_phone: `+1 213-555-0${pad(100 + i, 3)}`,
    order_source: i % 2 === 0 ? '线上订单' : '手工订单',
    order_type: i % 2 === 0 ? '单品件' : '多品件',
    order_target: '全黑日志',
    location: '货位：' + ['A-12-03', 'B-04-11', 'C-21-07', 'D-09-02'][i % 4],
    currency: 'USD',
    order_amount: item.amount,
    shipping_fee: +(item.amount * 0.06).toFixed(2),
    tax_amount: +(item.amount * 0.08).toFixed(2),
    order_status: status,
    wms_status: WMS_STATES[i % WMS_STATES.length],
    warehouse_status: status === 'PENDING_REVIEW' ? '待推送' : '已推送至 WMS（拣货流转）',
    track_status: TRACK_STATES[i % TRACK_STATES.length],
    track_update_at: '2026-06-03 0' + (8 + (i % 6)) + ':10:0' + (i % 9),
    exception_flag: i % 5 === 0 ? '问题件' : i % 7 === 0 ? '冻结件' : '无',
    op_remark: '运营操作：系统任务',
    sla_level: sla,
    sla_deadline: '剩 ' + (2 + (i % 22)) + 'h',
    is_customized: i % 3 === 0,
    warehouse_code: wh.code,
    warehouse_name: wh.name,
    carrier: ['UPS', 'FedEx', 'USPS', 'DHL'][i % 4],
    tracking_number: `1Z999AA${pad(10123456 + i, 8)}`,
    ship_warehouse_note: 'Wayfair01[Wayfair 多渠道测试仓 CYCHO]',
    buyer_note: i % 4 === 0 ? 'WMS 已拦截' : '无',
    seller_note: '已审核',
    cancel_apply: '取消申请单号：无',
    sign_note: '无需签名',
    item,
    times: {
      placed: '2026-06-03 08:13:55',
      paid: '2026-06-03 08:43:48',
      pay_warehouse: '2026-06-03 09:00:15',
      target_ship: '2026-06-04 14:59:59',
      platform_ship: '2026-06-04 14:59:59',
      erp_create: '2026-06-03 08:30:48'
    }
  }
})

export function getOrderById(id) {
  return ORDERS.find((o) => String(o.id) === String(id))
}
