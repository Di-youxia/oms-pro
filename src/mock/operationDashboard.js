export const operationNavItems = [
  { key: 'search', label: '搜索' },
  { key: 'data', label: '看数据', active: true },
  { key: 'workbench', label: '工作台' },
  { key: 'product', label: '产品' },
  { key: 'supplier', label: '供应商' },
  { key: 'sales', label: '销售' },
  { key: 'service', label: '客服' },
  { key: 'order', label: '订单' },
  { key: 'purchase', label: '采购' },
  { key: 'warehouse', label: '仓储' },
  { key: 'logistics', label: '物流' },
  { key: 'headway', label: '头程' },
  { key: 'finance', label: '财务' },
  { key: 'profit', label: '利润' },
  { key: 'report', label: '报表' },
  { key: 'hr', label: '人事' },
  { key: 'settings', label: '设置' },
  { key: 'ops', label: '运维' }
]

export const operationModuleDefaults = {
  stocking: { visible: true, span: 10, rows: 1 },
  todo: { visible: true, span: 2, rows: 3 },
  redundant: { visible: true, span: 3, rows: 2 },
  achievement: { visible: true, span: 7, rows: 2 },
  daily: { visible: true, span: 12, rows: 3 },
  storePerformance: { visible: true, span: 12, rows: 4 },
  skuFlow: { visible: true, span: 12, rows: 1 },
  ageAnalysis: { visible: true, span: 12, rows: 3 }
}

export const operationModuleMeta = [
  { id: 'stocking', title: '备货监控' },
  { id: 'todo', title: '待办事项' },
  { id: 'redundant', title: '冗余SKU' },
  { id: 'achievement', title: '业绩达成(预计)' },
  { id: 'daily', title: '每日业绩(预计)' },
  { id: 'storePerformance', title: '店铺绩效监控' },
  { id: 'skuFlow', title: 'SKU全链路库存' },
  { id: 'ageAnalysis', title: '库龄分析' }
]

export const stockingSteps = [
  {
    key: 1,
    title: '待申购',
    theme: 'theme-red',
    placeholder: '补货逻辑调试中'
  },
  {
    key: 2,
    title: '已申购待采购',
    destination: '申购计划订阅页',
    route: '/sales/plan/subscription',
    rows: [
      { label: '已逾期', count: 23, sku: 15604, accent: true },
      { label: '即将逾期', count: 0, sku: 0 },
      { label: '正常', count: 4, sku: 14 }
    ]
  },
  {
    key: 3,
    title: '已采购待交货',
    destination: '采购交货跟进页',
    rows: [
      { label: '已逾期', count: 40, sku: 2227, accent: true },
      { label: '即将逾期', count: 0, sku: 0 },
      { label: '正常', count: 0, sku: 0 }
    ]
  },
  {
    key: 4,
    title: '已交货待申请排柜',
    destination: '待排柜池页面',
    route: '/express/cabinet/waitPool',
    rows: [
      { label: '已逾期', count: 0, sku: 0 },
      { label: '即将逾期', count: 0, sku: 0 },
      { label: '正常', count: 6, sku: 358 }
    ]
  },
  {
    key: 5,
    title: '已申请待排柜',
    destination: '已排柜列表页面',
    route: '/express/cabinet/alreadyPool',
    rows: [
      { label: '已逾期', count: 0, sku: 0 },
      { label: '正常', count: 0, sku: 0 }
    ]
  },
  {
    key: 6,
    title: '已发货待上架',
    destination: '装柜发货页面',
    route: '/express/container/delivery',
    rows: [
      { label: '已逾期', count: 0, sku: 0 },
      { label: '即将逾期', count: 0, sku: 0 },
      { label: '正常', count: 47, sku: 3212 }
    ]
  }
]

export const redundantGroups = [
  {
    title: '已冗余超180天',
    destination: '冗余SKU明细页',
    stats: [
      { label: 'SPU种类数', value: 0 },
      { label: 'SKU种类数', value: 0 },
      { label: 'SKU数', value: 0 }
    ]
  },
  {
    title: '已冗余超90天',
    destination: '冗余SKU明细页',
    stats: [
      { label: 'SPU种类数', value: 0 },
      { label: 'SKU种类数', value: 0 },
      { label: 'SKU数', value: 0 }
    ]
  },
  {
    title: '冗余风险',
    destination: '冗余风险明细页',
    stats: [
      { label: 'SPU种类数', value: 0 },
      { label: 'SKU种类数', value: 0 },
      { label: 'SKU数', value: 0 }
    ]
  }
]

export const todoSections = [
  {
    title: '已排柜→补货件',
    theme: 'theme-blue',
    destination: '已排柜单V2页面',
    route: '/express/cabinet/readyNew',
    items: [
      { label: '待补充货件', value: 12, tone: 'orange', clickable: true }
    ]
  },
  {
    title: '订单处理',
    theme: 'theme-purple',
    destination: '订单列表页',
    route: '/order/list',
    items: [
      { label: '待映射', value: 19, tone: 'orange', clickable: true },
      { label: '待审核', value: 0, clickable: true },
      { label: '缺货', value: 0, clickable: true }
    ]
  },
  {
    title: '审批',
    theme: 'theme-green',
    destination: '审批列表页',
    items: [
      { label: '待审批', value: 2228, tone: 'orange', clickable: true }
    ]
  },
  {
    title: '需求',
    theme: 'theme-cyan',
    action: '提需求 >',
    items: [
      { label: '我提出的', value: 3, tone: 'orange', clickable: true },
      { label: '我关注的', value: 1, tone: 'orange' },
      { label: '全部', value: 107, tone: 'orange', clickable: true }
    ]
  }
]

export const achievementChannels = {
  month: [
    { name: '销售额', current: 0, target: 0, percent: 0, destination: '月度业绩渠道明细页' },
    { name: '销量', current: 0, target: 0, percent: 0, destination: '月度销量渠道明细页' },
    { name: '毛利润(¥)', current: 0, target: 0, percent: 0, destination: '月度毛利润渠道明细页' }
  ],
  year: [
    { name: '销售额', current: 0, target: 0, percent: 0, destination: '年度业绩渠道明细页' },
    { name: '销量', current: 0, target: 0, percent: 0, destination: '年度销量渠道明细页' },
    { name: '毛利润(¥)', current: 0, target: 0, percent: 0, destination: '年度毛利润渠道明细页' }
  ]
}

export const dailyPerformance = {
  dates: ['06-29', '06-30', '07-01', '07-02', '07-03', '07-04', '07-05', '07-06'],
  volume: [0, 0, 0, 0, 0, 0, 0, 0],
  salesRmb: [0, 0, 0, 0, 0, 0, 0, 0],
  salesUsd: [0, 0, 0, 0, 0, 0, 0, 0],
  profitRmb: [0, 0, 0, 0, 0, 0, 0, 0],
  profitUsd: [0, 0, 0, 0, 0, 0, 0, 0]
}

export const skuDepartments = [
  { label: '运营事业部', value: 'ops' },
  { label: '天天运营事业部', value: 'tt' },
  { label: '小橙运营事业部', value: 'xc' },
  { label: '运营家纺事业部', value: 'home' }
]

export const inventoryNodeRows = [
  {
    key: 'A5-181',
    spu: 'A5-181',
    sku: 'A5-181-A-F',
    dept: '天天运营事业部',
    warehouse: '供应商仓',
    domesticStock: 200,
    inTransit: 48,
    shelfPending: 32,
    available: 120
  },
  {
    key: 'A5-181-A-L',
    spu: 'A5-181',
    sku: 'A5-181-A-L',
    dept: '天天运营事业部',
    warehouse: '供应商仓',
    domesticStock: 400,
    inTransit: 60,
    shelfPending: 25,
    available: 315
  },
  {
    key: 'HXY12344',
    spu: 'HXY12344',
    sku: 'HXY12344-F-01',
    dept: '运营家纺事业部',
    warehouse: '供应商仓',
    domesticStock: 0,
    inTransit: 10,
    shelfPending: 0,
    available: 0
  }
]

export const pickerRecords = [
  { key: 'A101-041', code: 'A101-041', name: '加宽简约餐椅两件套-PE', dept: '开发户外事业部' },
  { key: 'HXYCHAIRTEST', code: 'HXYCHAIRTEST', name: 'hxy测试家具', dept: '开发室内家具事业部' },
  { key: 'A012-532', code: 'A012-532', name: '123', dept: '开发户外事业部' },
  { key: 'HXYYQNTEST11', code: 'HXYYQNTEST11', name: 'hxyyqntest1', dept: '开发户外事业部' },
  { key: 'A5-304', code: 'A5-304', name: '卡皮巴拉2026-07-01 09:33:50', dept: '开发户外事业部' },
  { key: 'A041-089', code: 'A041-089', name: '测试123', dept: '开发户外事业部' },
  { key: 'HXYBOXYQN1', code: 'HXYBOXYQN1', name: 'hxy按箱推送1', dept: '开发户外事业部' },
  { key: 'HXYYQNTEST1', code: 'HXYYQNTEST1', name: 'hxy运去哦test1', dept: '开发户外事业部' },
  { key: 'XCHW', code: 'XCHW', name: '小橙户外', dept: '开发户外事业部' },
  { key: 'A111-034', code: 'A111-034', name: 'CESHI-1', dept: '开发服装事业部' }
]

export const ageLegendItems = [
  { key: '0-30天', value: 218602, percent: 2.4, color: '#4f7cff' },
  { key: '31-60天', value: 130369, percent: 1.5, color: '#7b61ff' },
  { key: '61-90天', value: 94974, percent: 1.1, color: '#ffb64d' },
  { key: '91-180天', value: 98455, percent: 1.1, color: '#ff8f5b' },
  { key: '180天以上', value: 8403948, percent: 93.9, color: '#ff5b5b' }
]

export const warehouseTypeOptions = [
  { label: '供应商仓', value: '供应商仓' },
  { label: 'FBA平台仓', value: 'FBA平台仓' },
  { label: '海外中转仓', value: '海外中转仓' }
]

const ageSeedRows = [
  ['供应商仓', '天天运营事业部', 'A5-181', 'A5-181-A-F', '1AAF（李朋专用商品-勿修改基础信息）-23', 0, 0, 0, 200, 0],
  ['供应商仓', '天天运营事业部', 'A5-181', 'A5-181-A-L', '1AAL（李朋专用商品-勿修改基础信息）', 0, 0, 0, 400, 0],
  ['供应商仓', '天天运营事业部', 'A5-181', 'A5-181-B-F', '1AA-绿色-J（李朋专用商品-勿修改基础信息）', 0, 0, 0, 600, 0],
  ['供应商仓', '天天运营事业部', 'A5-181', 'A5-181-B-L', '1AAP（李朋专用商品-勿修改基础信息1）', 0, 0, 0, 800, 0],
  ['供应商仓', '小橙运营事业部', 'A5-181', 'A5-181-A-F', 'AA（李朋专用商品-勿修改基础信息）-23', 0, 0, 0, 0, 320],
  ['供应商仓', '小橙运营事业部', 'A5-181', 'A5-181-A-L', 'AA（李朋专用商品-勿修改基础信息）', 0, 0, 0, 0, 640],
  ['供应商仓', '小橙运营事业部', 'A5-181', 'A5-181-B-F', 'AA-绿色-J（李朋专用商品-勿修改基础信息）', 0, 0, 0, 0, 900],
  ['供应商仓', '小橙运营事业部', 'A5-181', 'A5-181-B-L', 'AAP（李朋专用商品-勿修改基础信息）', 0, 0, 0, 0, 1200],
  ['FBA平台仓', '运营家纺事业部', 'A5-136', 'A5-136-A-B', '热水-黄色-L', 0, 1, 0, 0, 0],
  ['供应商仓', '运营家纺事业部', 'HXY12344', 'HXY12344-F-01', 'hxy库存不足测试-F-白色', 0, 10, 0, 0, 0]
]

export function createAgeRows(total = 785) {
  return Array.from({ length: total }, (_, index) => {
    const seed = ageSeedRows[index % ageSeedRows.length]
    const cycle = Math.floor(index / ageSeedRows.length)
    const base = cycle * 3
    return {
      key: `age-${index + 1}`,
      index: index + 1,
      warehouseType: seed[0],
      department: seed[1],
      spu: cycle > 0 ? `${seed[2]}-${cycle}` : seed[2],
      sku: cycle > 0 ? `${seed[3]}-${cycle}` : seed[3],
      chineseName: seed[4],
      age0to30: seed[5] + base,
      age31to60: seed[6] + base,
      age61to90: seed[7],
      age91to180: seed[8] + base * 20,
      ageOver180: seed[9] + base * 30
    }
  })
}
