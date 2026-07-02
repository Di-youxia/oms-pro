// W+ 库存看板 mock 数据
// 沃尔玛 W+ 服务（类似 SFP）的库存跟进与产品挑选数据

const SHOPS = [
  'CHIMENG_US', 'SHENGSHENG_US', 'SMLUXE_US', 'WELLDA_US',
  'HOMEZEST_US', 'NORDICA_US', 'URBANLOFT_US'
]
const REGIONS = ['1区', '2区', '3区', '4区', '5区']
const TYPES = ['大件', '超大件', '中件']
const WARNINGS = [
  { text: '正常', color: 'green' },
  { text: '正常', color: 'green' },
  { text: '正常', color: 'green' },
  { text: '库存偏低', color: 'orange' },
  { text: '缺货预警', color: 'red' }
]

function pad(n, w = 3) { return String(n).padStart(w, '0') }

// 库存跟进：~28 条
export const WP_INVENTORY = Array.from({ length: 28 }).map((_, i) => {
  const idx = i + 1
  const shop = SHOPS[i % SHOPS.length]
  const region = REGIONS[(i + 2) % REGIONS.length]
  const type = TYPES[i % TYPES.length]
  const isCombo = i % 5 === 0
  const warn = WARNINGS[i % WARNINGS.length]
  const seller = isCombo
    ? `WP-${1024 + idx} Sofa Set ${idx % 3 + 2}pc`
    : `WP-${2024 + idx} Chair ${['Yellow', 'Grey', 'Black', 'Walnut', 'Beige'][i % 5]} ${idx % 2 ? '2pc' : '1pc'}`
  return {
    id: `WP-INV-${pad(idx)}`,
    seq: idx,
    sellerSku: seller,
    sku: `W${100 + i}-${pad(i * 7 % 999)}-${pad((i * 13) % 99, 2)}-A0${(i % 5) + 1}`,
    shop,
    isCombo,
    type,
    region,
    warning: warn,
    remark: i % 6 === 0 ? '关注补货节奏' : ''
  }
})

// 产品挑选：~26 条（区域最小在库可售天数）
export const WP_PICK = Array.from({ length: 26 }).map((_, i) => {
  const idx = i + 1
  const shop = SHOPS[(i + 1) % SHOPS.length]
  const region = REGIONS[i % REGIONS.length]
  const type = TYPES[(i + 1) % TYPES.length]
  const isCombo = i % 6 === 0
  const seller = `${10 + (i % 20)}DIYKFB-${['BS', 'BG', 'BL', 'AG', 'OG'][i % 5]}-${(i % 2) ? 100 : 50}`
  return {
    id: `WP-PICK-${pad(idx)}`,
    seq: idx,
    sellerSku: seller,
    sku: `C${101 + (i % 8)}-${pad((i * 11) % 999)}-A-${pad(12 + (i % 6), 2)}-01-${pad(127 - (i * 3) % 100, 3)}`,
    shop,
    isCombo,
    type,
    region,
    minDays: i % 4 === 0 ? 0 : (i % 30),
    remark: i % 7 === 0 ? '已下架' : (i % 5 === 0 ? '主推款' : '')
  }
})

export const SHOP_OPTIONS = SHOPS.map((s) => ({ value: s, label: s }))
export const TYPE_OPTIONS = TYPES.map((t) => ({ value: t, label: t }))
export const REGION_OPTIONS = REGIONS.map((r) => ({ value: r, label: r }))
export const WARNING_OPTIONS = [
  { value: '正常', label: '正常' },
  { value: '库存偏低', label: '库存偏低' },
  { value: '缺货预警', label: '缺货预警' }
]
