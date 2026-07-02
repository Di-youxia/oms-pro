// 订单数据分析脚本
const XLSX = require('xlsx');
const path = require('path');

const file = path.join(__dirname, '..', '订单数据_26062200014925.xlsx');
const wb = XLSX.readFile(file, { cellDates: true });

console.log('=== Sheets ===');
console.log(wb.SheetNames);

for (const name of wb.SheetNames) {
  const ws = wb.Sheets[name];
  const json = XLSX.utils.sheet_to_json(ws, { defval: null, raw: true });
  console.log(`\n=== Sheet: ${name} ===`);
  console.log('Rows:', json.length);
  if (json.length) {
    console.log('Columns:', Object.keys(json[0]));
    console.log('First 3 rows sample:');
    console.log(JSON.stringify(json.slice(0, 3), null, 2));
  }
}
