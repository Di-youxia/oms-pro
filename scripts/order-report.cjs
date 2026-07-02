// 订单数据深度分析
const XLSX = require('xlsx');
const path = require('path');

const file = path.join(__dirname, '..', '订单数据_26062200014925.xlsx');
const wb = XLSX.readFile(file, { cellDates: false });
const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: null, raw: true });

const N = rows.length;
const fmt = (n) => (typeof n === 'number' ? n.toLocaleString('en-US', { maximumFractionDigits: 2 }) : n);
const pct = (a, b) => b ? ((a / b) * 100).toFixed(2) + '%' : '0%';

function bucket(arr, key) {
  const m = new Map();
  for (const r of arr) {
    const k = r[key] ?? '(空)';
    m.set(k, (m.get(k) || 0) + 1);
  }
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}
function topN(entries, n = 10) { return entries.slice(0, n); }

function printTable(title, entries, total) {
  console.log(`\n## ${title}`);
  for (const [k, v] of entries) {
    console.log(`  ${String(k).padEnd(40)}  ${String(v).padStart(7)}  (${pct(v, total)})`);
  }
}

// ---- 1) 时间范围 ----
const orderTimes = rows.map(r => r['下单时间(北京)']).filter(Boolean).sort();
const createTimes = rows.map(r => r['创建时间(北京)']).filter(Boolean).sort();
console.log('=== 订单数据总览 ===');
console.log(`明细行数(SKU维度): ${N}`);
console.log(`下单时间范围: ${orderTimes[0]}  ~  ${orderTimes[orderTimes.length - 1]}`);
console.log(`创建时间范围: ${createTimes[0]}  ~  ${createTimes[createTimes.length - 1]}`);

// ---- 2) 订单数（按平台单号去重） ----
const platOrderSet = new Set(rows.map(r => r['平台单号']).filter(Boolean));
const sysOrderSet = new Set(rows.map(r => r['系统单号']).filter(Boolean));
console.log(`平台单号去重数: ${platOrderSet.size}`);
console.log(`系统单号去重数: ${sysOrderSet.size}`);
console.log(`SKU明细 / 平台单 比 = ${(N / platOrderSet.size).toFixed(2)}`);

// ---- 3) 按平台维度 ----
printTable('平台分布(SKU行)', bucket(rows, '平台名称'), N);

// 平台单去重维度
{
  const m = new Map();
  for (const id of platOrderSet) {
    const r = rows.find(x => x['平台单号'] === id);
    const k = r['平台名称'] ?? '(空)';
    m.set(k, (m.get(k) || 0) + 1);
  }
  printTable('平台分布(平台单去重)', [...m.entries()].sort((a, b) => b[1] - a[1]), platOrderSet.size);
}

// ---- 4) 站点 / 国家 ----
printTable('Top10 站点编码', topN(bucket(rows, '站点编码')), N);
printTable('Top10 收件国家', topN(bucket(rows, '买家中文国家名')), N);

// ---- 5) 店铺账号 ----
printTable('Top10 店铺账号', topN(bucket(rows, '店铺账号')), N);

// ---- 6) 系统订单状态 ----
printTable('系统订单状态', bucket(rows, '系统订单状态'), N);
printTable('订单当前状态', bucket(rows, '订单当前状态'), N);
printTable('海外仓订单状态', bucket(rows, '海外仓订单状态'), N);
printTable('物流轨迹状态', bucket(rows, '物流轨迹状态'), N);
printTable('异常标记', bucket(rows, '异常标记'), N);
printTable('待处理异常状态', topN(bucket(rows, '待处理异常状态'), 15), N);
printTable('问题类型', topN(bucket(rows, '问题类型'), 15), N);
printTable('系统标记', topN(bucket(rows, '系统标记'), 15), N);
printTable('订单类型', bucket(rows, '订单类型'), N);

// ---- 7) 仓库 / 物流 ----
printTable('Top10 发货仓库', topN(bucket(rows, '发货仓库名称')), N);
printTable('Top10 仓库运营方式', bucket(rows, '发货仓库运营方式'), N);
printTable('Top10 物流商', topN(bucket(rows, '物流商名称')), N);
printTable('Top10 物流渠道', topN(bucket(rows, '物流渠道名称')), N);
printTable('Top10 快递公司', topN(bucket(rows, '快递公司名称')), N);

// ---- 8) 事业部 / 运营人员 ----
printTable('Top10 运营事业部', topN(bucket(rows, '运营事业部')), N);
printTable('Top10 运营人员', topN(bucket(rows, '运营人员')), N);

// ---- 9) Top SKU ----
{
  const m = new Map();
  for (const r of rows) {
    const k = r['SKU'] ?? '(空)';
    const v = m.get(k) || { 件数: 0, 行数: 0, 名称: r['名称'], 事业部: r['运营事业部'], 金额: 0 };
    v.件数 += Number(r['数量']) || 0;
    v.行数 += 1;
    v.金额 += Number(r['订单总金额']) || 0;
    m.set(k, v);
  }
  const arr = [...m.entries()].sort((a, b) => b[1].件数 - a[1].件数).slice(0, 15);
  console.log('\n## Top15 SKU (按件数)');
  for (const [k, v] of arr) {
    console.log(`  ${String(k).padEnd(20)}  件数:${String(v.件数).padStart(5)}  行数:${String(v.行数).padStart(5)}  ${v.名称 || ''}`);
  }
}

// ---- 10) 金额统计 ----
{
  let total = 0, freight = 0, tax = 0, qty = 0, estFreight = 0;
  const curMap = new Map();
  for (const r of rows) {
    const amt = Number(r['订单总金额']) || 0;
    total += amt;
    freight += Number(r['客付运费']) || 0;
    tax += Number(r['客付税费']) || 0;
    qty += Number(r['数量']) || 0;
    estFreight += Number(r['估算运费']) || 0;
    const c = r['订单币种'] || '(空)';
    curMap.set(c, (curMap.get(c) || 0) + 1);
  }
  console.log('\n## 金额合计 (注意：多币种已混合，仅做量级参考)');
  console.log(`  订单总金额合计: ${fmt(total)}`);
  console.log(`  客付运费合计:   ${fmt(freight)}`);
  console.log(`  客付税费合计:   ${fmt(tax)}`);
  console.log(`  估算运费合计:   ${fmt(estFreight)}`);
  console.log(`  总件数:         ${fmt(qty)}`);
  console.log(`  SKU行均金额:    ${fmt(total / N)}`);
  console.log(`  平台单均金额:   ${fmt(total / platOrderSet.size)}`);
  printTable('订单币种分布', [...curMap.entries()].sort((a, b) => b[1] - a[1]), N);
}

// ---- 11) 拆单分析 ----
{
  const m = new Map();
  for (const r of rows) {
    const k = r['平台单号'];
    if (!k) continue;
    m.set(k, (m.get(k) || 0) + 1);
  }
  let split = 0, single = 0;
  const dist = new Map();
  for (const [, c] of m) {
    if (c > 1) split++; else single++;
    dist.set(c, (dist.get(c) || 0) + 1);
  }
  console.log('\n## 拆单情况 (按平台单号)');
  console.log(`  单SKU行平台单: ${single}`);
  console.log(`  拆出多行平台单: ${split} (${pct(split, m.size)})`);
  const arr = [...dist.entries()].sort((a, b) => a[0] - b[0]);
  console.log('  每个平台单的SKU行数分布:');
  for (const [k, v] of arr.slice(0, 12)) {
    console.log(`    含 ${k} 行: ${v} 个平台单`);
  }
}

// ---- 12) 时效分析 ----
function parseDate(s) {
  if (!s) return null;
  const d = new Date(String(s).replace(' ', 'T') + '+08:00');
  return isNaN(d) ? null : d;
}
{
  const hr = (a, b) => {
    const d1 = parseDate(a), d2 = parseDate(b);
    if (!d1 || !d2) return null;
    return (d2 - d1) / 3600000;
  };
  const buckets = {
    '下单→审核': [], '下单→出库': [], '出库→上网': [], '上网→签收': [], '下单→签收': []
  };
  for (const r of rows) {
    let v;
    if ((v = hr(r['下单时间(北京)'], r['订单审核时间(北京)'])) != null && v >= 0 && v < 720) buckets['下单→审核'].push(v);
    if ((v = hr(r['下单时间(北京)'], r['仓库出库时间(北京)'])) != null && v >= 0 && v < 720) buckets['下单→出库'].push(v);
    if ((v = hr(r['仓库出库时间(北京)'], r['物流上网时间(北京)'])) != null && v >= 0 && v < 720) buckets['出库→上网'].push(v);
    if ((v = hr(r['物流上网时间(北京)'], r['物流签收时间(北京)'])) != null && v >= 0 && v < 1440) buckets['上网→签收'].push(v);
    if ((v = hr(r['下单时间(北京)'], r['物流签收时间(北京)'])) != null && v >= 0 && v < 1440) buckets['下单→签收'].push(v);
  }
  const stat = (a) => {
    if (!a.length) return null;
    const s = [...a].sort((x, y) => x - y);
    const avg = a.reduce((s, x) => s + x, 0) / a.length;
    return { n: a.length, avg, p50: s[Math.floor(s.length * 0.5)], p90: s[Math.floor(s.length * 0.9)] };
  };
  console.log('\n## 时效分析 (单位:小时, 已剔除异常极值)');
  for (const [k, v] of Object.entries(buckets)) {
    const s = stat(v);
    if (s) console.log(`  ${k.padEnd(12)}  样本:${String(s.n).padStart(6)}  均值:${s.avg.toFixed(1).padStart(7)}  P50:${s.p50.toFixed(1).padStart(6)}  P90:${s.p90.toFixed(1).padStart(6)}`);
  }
}

// ---- 13) 日下单趋势 ----
{
  const m = new Map();
  for (const r of rows) {
    const t = r['下单时间(北京)'];
    if (!t) continue;
    const d = String(t).slice(0, 10);
    m.set(d, (m.get(d) || 0) + 1);
  }
  const arr = [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  console.log('\n## 每日下单(SKU行)趋势');
  for (const [d, c] of arr) console.log(`  ${d}  ${String(c).padStart(6)}  ${'█'.repeat(Math.max(1, Math.round(c / 50)))}`);
}

// ---- 14) 取消订单 ----
{
  const canceled = rows.filter(r => r['订单取消时间(北京)']);
  console.log(`\n## 取消订单: ${canceled.length} 行 (${pct(canceled.length, N)})`);
  printTable('  取消订单的平台分布', topN(bucket(canceled, '平台名称')), canceled.length);
}

// ---- 15) 异常订单深挖 ----
{
  const abn = rows.filter(r => (r['异常标记'] && r['异常标记'] !== '正常') || r['待处理异常状态'] || r['问题类型']);
  console.log(`\n## 异常/带问题订单: ${abn.length} 行 (${pct(abn.length, N)})`);
}
