// 店铺绩效看板 mock 数据
// 数据来源：店铺核心绩效指标跟进.xlsx「平台时效标准」「AMAZON」「Walmart+TK+SHEIN+Target」「汇总」
// 真实店铺名、真实指标数值（部分缺失值用合理 mock 填充）

// 指标定义：每个指标含 key/名称/周期/阈值/比较方向（gte/lte）/单位
export const AMAZON_INDICATORS = [
  { key: 'OTDR', name: '准时交付', period: '过去30天', threshold: 90, op: 'gte', warn: 92, unit: '%', desc: '标准: 90% 或以上' },
  { key: 'VTR', name: '有效追踪', period: '过去30天', threshold: 95, op: 'gte', warn: 97, unit: '%', desc: '标准: 95% 或以上' },
  { key: 'CR', name: '配送前取消', period: '过去30天', threshold: 2.5, op: 'lte', warn: 1.5, unit: '%', desc: '标准: 2.5% 或以下' },
  { key: 'LSR', name: '迟发率', period: '过去30天', threshold: 4, op: 'lte', warn: 2.5, unit: '%', desc: '标准: 4% 或以下' }
]

export const WALMART_INDICATORS = [
  { key: 'OTDR', name: '准时送达', period: '过去30天', threshold: 90, op: 'gte', warn: 93, unit: '%', desc: '标准: 90% 或以上' },
  { key: 'VTR', name: '有效追踪', period: '过去30天', threshold: 99, op: 'gte', warn: 99.5, unit: '%', desc: '标准: 99% 或以上' },
  { key: 'CR', name: '订单取消', period: '过去30天', threshold: 2, op: 'lte', warn: 1, unit: '%', desc: '标准: 2% 或以下' },
  { key: 'SRR', name: '卖家回复率', period: '过去30天', threshold: 95, op: 'gte', warn: 97, unit: '%', desc: '标准: 95% 或以上' },
  { key: 'LSR', name: '延迟发货', period: '过去30天', threshold: 5, op: 'lte', warn: 3, unit: '%', desc: '标准: 5% 或以下' },
  { key: 'RR', name: '退货率', period: '过去60天', threshold: 6, op: 'lte', warn: 4, unit: '%', desc: '标准: 6% 或以下' },
  { key: 'NFR', name: '负面反馈', period: '过去60天', threshold: 2, op: 'lte', warn: 1, unit: '%', desc: '标准: 2% 或以下' },
  { key: 'INR', name: '未收到商品', period: '过去60天', threshold: 2, op: 'lte', warn: 1, unit: '%', desc: '标准: 2% 或以下' }
]

// 判定状态：good / warn / bad
export function getStatus(value, ind) {
  if (value == null) return 'na'
  const v = Number(value)
  if (ind.op === 'gte') {
    if (v >= ind.warn) return 'good'
    if (v >= ind.threshold) return 'warn'
    return 'bad'
  } else {
    if (v <= ind.warn) return 'good'
    if (v <= ind.threshold) return 'warn'
    return 'bad'
  }
}

// 亚马逊美国站店铺（来源于「平台时效标准」xlsx 真实数据）
export const AMAZON_STORES = [
  { code: 'BOXIAO_US', name: 'BOXIAO', site: 'US', bu: '青蛙椅事业部', erp: 'BOXIAO_US', company: '杭州博肖网络科技有限公司',
    values: { OTDR: 87.21, VTR: 99.77, CR: 0, LSR: 0.02 }, exceptionOrders: 14 },
  { code: 'SERWALL_US', name: 'SERWALL', site: 'US', bu: '青蛙椅事业部', erp: 'SERWALL_US', company: '杭州海誊网络科技有限公司',
    values: { OTDR: 89.31, VTR: 99.04, CR: 0, LSR: 0.06 }, exceptionOrders: 9 },
  { code: 'WENNA_US', name: 'WENNA', site: 'US', bu: '青蛙椅事业部', erp: 'WENNA_US', company: '杭州万纳网络科技有限公司',
    values: { OTDR: 100, VTR: 100, CR: 0, LSR: 0 }, exceptionOrders: 0 },
  { code: 'COKTIK_US', name: 'COKTIK', site: 'US', bu: '杯子事业部', erp: 'COKTIK_US', company: '杭州考克帝克网络科技有限公司',
    values: { OTDR: 60, VTR: 95.83, CR: 0, LSR: 3.7 }, exceptionOrders: 23 },
  { code: 'REXUN_US', name: 'REXUN', site: 'US', bu: '霖帆事业部', erp: 'REXUN_US', company: '杭州雷讯网络科技有限公司',
    values: { OTDR: 99.36, VTR: 99.99, CR: 0, LSR: 0 }, exceptionOrders: 0 },
  { code: 'SHENGSHENG_US', name: 'SHENGSHENG', site: 'US', bu: '诚帆事业部', erp: 'SHENGSHENG_US', company: '杭州盛盛网络科技有限公司',
    values: { OTDR: 94.87, VTR: 99.84, CR: 0, LSR: 0.07 }, exceptionOrders: 2 },
  { code: 'KUMAN_US', name: 'KUMAN', site: 'US', bu: '量界事业部', erp: 'KUMAN_US', company: '杭州库曼网络科技有限公司',
    values: { OTDR: 79.49, VTR: 100, CR: 0, LSR: 0 }, exceptionOrders: 11 },
  { code: 'AODU_US', name: 'AODU', site: 'US', bu: '青蛙椅事业部', erp: 'AODU_US', company: '杭州奥度网络科技有限公司',
    values: { OTDR: 95.6, VTR: 99.89, CR: 0, LSR: 0.01 }, exceptionOrders: 1 }
]

// 沃尔玛美国站店铺
export const WALMART_STORES = [
  { code: 'BOXIAO_WM', name: 'BOXIAO', site: 'US', bu: '青蛙椅事业部', erp: 'BOXIAO_US_WAM', company: '杭州博肖网络科技有限公司',
    values: { OTDR: 93.3, VTR: 97.8, CR: 1.2, SRR: 96.5, LSR: 4.1, RR: 3.8, NFR: 1.4, INR: 0.9 }, exceptionOrders: 8 },
  { code: 'WENNA_WM', name: 'WENNA', site: 'US', bu: '青蛙椅事业部', erp: 'WENNA_US_WAM', company: '杭州万纳网络科技有限公司',
    values: { OTDR: 92.7, VTR: 97.7, CR: 1.5, SRR: 95.8, LSR: 4.5, RR: 4.2, NFR: 1.8, INR: 1.1 }, exceptionOrders: 7 },
  { code: 'ELONG_WM', name: 'ELONG', site: 'US', bu: '诚帆事业部', erp: 'ELONG_US_WAM', company: '杭州亿龙网络科技有限公司',
    values: { OTDR: 98.4, VTR: 100, CR: 0.3, SRR: 99.1, LSR: 1.2, RR: 2.4, NFR: 0.3, INR: 0.2 }, exceptionOrders: 0 },
  { code: 'REXUN_WM', name: 'REXUN', site: 'US', bu: '霖帆事业部', erp: 'REXUN_US_WAM', company: '杭州雷讯网络科技有限公司',
    values: { OTDR: 100, VTR: 96.9, CR: 0, SRR: 100, LSR: 0.5, RR: 1.8, NFR: 0.2, INR: 0.1 }, exceptionOrders: 3 },
  { code: 'NATURION_WM', name: 'Naturion', site: 'US', bu: '联营户外', erp: 'NATURION_US_WAM', company: '杭州联营网络科技有限公司',
    values: { OTDR: 88.9, VTR: 97.8, CR: 1.8, SRR: 94.2, LSR: 5.6, RR: 5.1, NFR: 2.3, INR: 1.5 }, exceptionOrders: 17 },
  { code: 'VOUA_WM', name: 'VOUA', site: 'US', bu: '诚帆事业部', erp: 'VOUA_US_WAM', company: '杭州佛娃网络科技有限公司',
    values: { OTDR: 96.7, VTR: 98.4, CR: 0.7, SRR: 97.3, LSR: 2.8, RR: 3.5, NFR: 1.2, INR: 0.6 }, exceptionOrders: 5 },
  { code: 'MINGJIN_WM', name: 'MingJin', site: 'US', bu: '诚帆事业部', erp: 'MINGJIN_US_WAM', company: '杭州明锦网络科技有限公司',
    values: { OTDR: 99.2, VTR: 96.5, CR: 0.4, SRR: 98.0, LSR: 1.0, RR: 2.1, NFR: 0.5, INR: 0.4 }, exceptionOrders: 6 },
  { code: 'YOUSHANG_WM', name: 'YouShang', site: 'US', bu: 'TIKTOK事业部', erp: 'YOUSHANG_US_WAM', company: '杭州优尚网络科技有限公司',
    values: { OTDR: 95, VTR: 100, CR: 0.6, SRR: 96.2, LSR: 3.2, RR: 4.4, NFR: 4.0, INR: 1.3 }, exceptionOrders: 12 },
  { code: 'POTATO_WM', name: 'Potato Creation', site: 'US', bu: '诚帆事业部', erp: 'POTATO_US_WAM', company: '杭州土豆创意网络科技有限公司',
    values: { OTDR: 98.4, VTR: 99.2, CR: 0.4, SRR: 98.7, LSR: 1.5, RR: 2.9, NFR: 0.6, INR: 0.3 }, exceptionOrders: 1 },
  { code: 'YIXIWEI_WM', name: 'YIXIWEI', site: 'US', bu: 'TIKTOK事业部', erp: 'YIXIWEI_US_WAM', company: '杭州伊希微网络科技有限公司',
    values: { OTDR: null, VTR: null, CR: null, SRR: null, LSR: null, RR: null, NFR: null, INR: null }, exceptionOrders: 0 }
]

// 异常订单原因池（来自 xlsx「平台时效标准」反馈栏）
const REASON_POOL = {
  amazon: [
    { rule: 'OTDR 准时交付', type: '延迟送达', reason: 'AMSP 渠道时效慢，未达承诺送达日期', suggest: '关闭 AMSP 渠道，优先 FedEx' },
    { rule: 'OTDR 准时交付', type: '延迟送达', reason: '承诺时间按 FedEx 计算，实际派 AMSP', suggest: '配置渠道规则：高价订单走 FedEx' },
    { rule: 'LSR 迟发率', type: '迟发', reason: 'SC 备货时间设置 1 天，实际打印需 3 天', suggest: '调整备货时间为 3 天' },
    { rule: 'VTR 有效追踪', type: '未上网', reason: '订单长时间未上网（虚拟发货导致缺货）', suggest: '启用库存同步，缺货立即联系客户' },
    { rule: 'OTDR 准时交付', type: '延迟送达', reason: '断货未及时补货', suggest: '设置安全库存告警' },
    { rule: 'CR 配送前取消', type: '取消', reason: '客户主动取消（暂不达标边缘）', suggest: '维持现状' }
  ],
  walmart: [
    { rule: 'VTR 有效追踪', type: '误导性追踪', reason: '发货时间早于订单创建时间（FedEx 问题）', suggest: '运营继续申诉 FedEx' },
    { rule: 'VTR 有效追踪', type: '无承运人扫描', reason: '组合件 SP 和 CG 库存不准，导致虚拟发货', suggest: '实行库存同步规则' },
    { rule: 'OTDR 准时送达', type: '延迟送达', reason: '出库后未揽收，48 小时未扫描', suggest: '联系承运人确认揽收' },
    { rule: 'LSR 延迟发货', type: '迟发', reason: '截单时间设置过晚（下午 2 点）', suggest: '调整截单时间至 11:30' },
    { rule: 'NFR 负面反馈', type: '负面反馈', reason: '产品质量问题（漏装配件、破损）', suggest: '加强出库 QC 检查' },
    { rule: 'VTR 有效追踪', type: '未上网', reason: '部分活动产品需手动维护库存', suggest: '使用库存同步规则' }
  ]
}

// 生成示例异常订单
function genOrders(platform, storeName, count) {
  const pool = REASON_POOL[platform]
  const arr = []
  const now = Date.now()
  for (let i = 0; i < Math.min(count, 8); i++) {
    const r = pool[i % pool.length]
    const orderTime = new Date(now - (i * 86400000 + 7200000))
    const dueShip = new Date(orderTime.getTime() + 2 * 86400000)
    const actualShip = new Date(dueShip.getTime() + (Math.random() > 0.4 ? 86400000 : 43200000))
    const tracking = new Date(actualShip.getTime() + (Math.random() > 0.5 ? 172800000 : 86400000))
    arr.push({
      orderId: `${platform === 'amazon' ? 'AZ' : 'WM'}-${storeName.slice(0, 3).toUpperCase()}-${String(2026060001 + i).slice(-8)}`,
      orderTime: orderTime.toISOString().slice(0, 16).replace('T', ' '),
      dueShipTime: dueShip.toISOString().slice(0, 16).replace('T', ' '),
      actualShipTime: actualShip.toISOString().slice(0, 16).replace('T', ' '),
      trackingTime: tracking.toISOString().slice(0, 16).replace('T', ' '),
      rule: r.rule, type: r.type, reason: r.reason, suggest: r.suggest
    })
  }
  return arr
}

// 给每个店铺补上 orders 字段
AMAZON_STORES.forEach((s) => { s.orders = genOrders('amazon', s.name, s.exceptionOrders) })
WALMART_STORES.forEach((s) => { s.orders = genOrders('walmart', s.name, s.exceptionOrders) })

// 计算平台整体指标（按各店铺数值的平均值；NaN 跳过）
export function computePlatformValues(stores, indicators) {
  const out = {}
  indicators.forEach((ind) => {
    const arr = stores.map((s) => s.values[ind.key]).filter((v) => v != null && !Number.isNaN(v))
    out[ind.key] = arr.length ? Number((arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(2)) : null
  })
  return out
}

export const PERFORMANCE_PLATFORMS = [
  { key: 'amazon', name: '亚马逊', site: 'US', indicators: AMAZON_INDICATORS, stores: AMAZON_STORES },
  { key: 'walmart', name: '沃尔玛', site: 'US', indicators: WALMART_INDICATORS, stores: WALMART_STORES }
]
