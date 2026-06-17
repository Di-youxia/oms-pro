const fs = require('fs')
const path = require('path')
function scan(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f)
    const s = fs.statSync(p)
    if (s.isDirectory()) scan(p)
    else if (p.endsWith('.vue')) {
      const c = fs.readFileSync(p, 'utf-8')
      c.split('\n').forEach((l, i) => {
        // 查找属性中含中文双引号的行: :xxx="...「" or "」..."
        if (l.match(/:[a-z-]+="[^"]*[\u201C\u201D][^"]*"/)) {
          console.log(p + ':' + (i + 1) + ': ' + l.trim())
        }
      })
    }
  }
}
scan('src')
