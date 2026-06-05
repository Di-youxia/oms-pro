// 13 平台枚举（附录 A）
export const PLATFORMS = [
  { value: 'amazon', label: '亚马逊', en: 'Amazon', color: '#ff9900' },
  { value: 'temu', label: 'TEMU', en: 'TEMU', color: '#fb7701' },
  { value: 'walmart', label: '沃尔玛', en: 'Walmart', color: '#0071dc' },
  { value: 'tiktok', label: 'TikTok', en: 'TikTok Shop', color: '#000000' },
  { value: 'wayfair', label: 'Wayfair', en: 'Wayfair', color: '#7b189f' },
  { value: 'homedepot', label: '家得宝', en: 'Home Depot', color: '#f96302' },
  { value: 'target', label: 'Target', en: 'Target', color: '#cc0000' },
  { value: 'shein', label: 'SHEIN', en: 'SHEIN', color: '#222222' },
  { value: 'kohls', label: "Kohl's", en: "Kohl's", color: '#7a1f2b' },
  { value: 'lowes', label: "Lowe's", en: "Lowe's", color: '#004990' },
  { value: 'ebay', label: 'eBay', en: 'eBay', color: '#e53238' },
  { value: 'shopify', label: 'Shopify', en: 'Shopify', color: '#96bf48' },
  { value: 'woocommerce', label: 'WooCommerce', en: 'WooCommerce', color: '#7f54b3' }
]

// OMS 标准状态（5.1）
export const ORDER_STATUS = {
  PENDING_PULL: { text: '待拉取', color: 'default' },
  PENDING_REVIEW: { text: '待审核', color: 'gold' },
  REVIEW_PASSED: { text: '审核通过', color: 'blue' },
  REVIEW_REJECTED: { text: '审核拒绝', color: 'red' },
  WAREHOUSE_ASSIGNED: { text: '已分配仓库', color: 'cyan' },
  WMS_PROCESSING: { text: '仓库处理中', color: 'processing' },
  SHIPPED: { text: '已出库', color: 'geekblue' },
  IN_TRANSIT: { text: '运输中', color: 'purple' },
  DELIVERED: { text: '已签收', color: 'green' },
  EXCEPTION: { text: '异常', color: 'volcano' },
  CANCELLED: { text: '已取消', color: 'default' }
}

// 状态过滤子标签（参考截图）
export const STATUS_TABS = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '待处理' },
  { key: 'PENDING_REVIEW', label: '待审核' },
  { key: 'CANCELLED', label: '已取消' },
  { key: 'frozen', label: '冻结件' },
  { key: 'defective', label: '问题件' },
  { key: 'staged', label: '暂存件' },
  { key: 'platform_cancelled', label: '平台已取消' },
  { key: 'platform_shipped', label: '平台发货' }
]

// SLA 等级
export const SLA_LEVELS = {
  P1: { text: 'P1', color: '#f5222d' },
  P2: { text: 'P2', color: '#fa8c16' },
  P3: { text: 'P3', color: '#fadb14' },
  NORMAL: { text: '正常', color: '#52c41a' }
}

// 异常类型（P1-09）
export const EXCEPTION_TYPES = {
  NO_TRACKING_7D: { text: '超 7 天未上网', action: '提醒运营联系物流商' },
  NO_TRACKING_15D: { text: '超 15 天未上网', action: '批量查询物流轨迹 + 标记需跟进' },
  NOT_DELIVERED_15D: { text: '超 15 天未送达', action: '自动创建物流工单 + 通知主管' },
  FROZEN: { text: '冻结件', action: '解冻操作 / 联系平台' },
  PRESALE_EXPIRED: { text: '预售超时', action: '联系供应商 + 更新预计发货时间' },
  DEFECTIVE: { text: '问题件', action: '退回 / 换标 / 补发' }
}

// 北美 5 仓
export const WAREHOUSES = [
  { code: 'US-CA-01', name: '加州仓 1', city: 'Los Angeles' },
  { code: 'US-NJ-01', name: '新泽西仓 1', city: 'Newark' },
  { code: 'US-TX-01', name: '德州仓 1', city: 'Dallas' },
  { code: 'US-GA-01', name: '佐治亚仓 1', city: 'Atlanta' },
  { code: 'US-IL-01', name: '伊利诺伊仓 1', city: 'Chicago' }
]

export const ROLES = [
  { key: 'admin', name: '系统管理员' },
  { key: 'ops_manager', name: '运营主管' },
  { key: 'ops_staff', name: '运营专员' },
  { key: 'warehouse_staff', name: '仓库专员' },
  { key: 'cs_staff', name: '客服专员' },
  { key: 'finance_staff', name: '财务专员' }
]
