/**
 * EatWhat 2.0 正式機 PM2 雙軌設定檔
 * 1. eatwhat-scanner      : 既有 1.0 爬蟲守護進程 (持續寫入 ./tiles)
 * 2. eatwhat-tile-compiler: 2.0 冪等瓦片編譯器 (每小時自動清洗、去重、Geohash 切片至 ./tiles-v2)
 */
const fs = require('node:fs');
const path = require('node:path');

const apps = [
  {
    name: 'eatwhat-tile-compiler',
    script: './scripts/tile-compiler.mjs',
    cwd: __dirname,
    autorestart: false,
    cron_restart: '0 * * * *',
    env: {
      NODE_ENV: 'production',
      RAW_TILES_DIR: path.join(__dirname, 'tiles'),
      OUT_TILES_DIR: path.join(__dirname, 'tiles-v2'),
    },
  },
];

// 若正式機同目錄保留既有 1.0 爬蟲模組，自動一併納入 PM2 雙軌守護
if (fs.existsSync(path.join(__dirname, 'scripts/scanner/daemon.js'))) {
  apps.unshift({
    name: 'eatwhat-scanner',
    script: './scripts/scanner/daemon.js',
    cwd: __dirname,
    restart_delay: 10000,
    max_memory_restart: '800M',
    env: {
      NODE_ENV: 'production',
    },
  });
}

module.exports = { apps };
