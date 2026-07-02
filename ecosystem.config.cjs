// PM2 配置 · 守护 OMS 原型 Vite dev server
// 启动:  pm2 start ecosystem.config.cjs
// 重启:  pm2 restart oms-dev
// 停止:  pm2 stop oms-dev
// 日志:  pm2 logs oms-dev
// 状态:  pm2 status
module.exports = {
  apps: [
    {
      name: 'oms-dev',
      script: './node_modules/vite/bin/vite.js',
      args: '--host 0.0.0.0 --port 5180',
      cwd: __dirname,
      exec_mode: 'fork',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      max_restarts: 10,
      min_uptime: '10s',
      out_file: './logs/oms-dev-out.log',
      error_file: './logs/oms-dev-err.log',
      merge_logs: true,
      time: true,
      env: {
        NODE_ENV: 'development'
      }
    }
  ]
}
