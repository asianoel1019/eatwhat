/**
 * EatWhat 2.0 正式機 PM2 三軌設定檔
 * 1. eatwhat-room-server  : 跨手機即時共決房間常駐服務 (127.0.0.1:4100，記憶體極輕量 < 20MB)
 * 2. eatwhat-tile-compiler: 2.0 冪等瓦片編譯器 (每小時自動清洗、去重、Geohash 切片至 ./tiles-v2)
 * 3. eatwhat-scanner      : 既有 1.0 爬蟲守護進程 (持續寫入 ./tiles)
 */
const fs = require('node:fs');
const path = require('node:path');

const apps = [
  {
    name: 'eatwhat-room-server',
    script: './scripts/room-server.mjs',
    cwd: __dirname,
    autorestart: true,
    max_memory_restart: '150M',
    env: {
      NODE_ENV: 'production',
      ROOM_SERVER_HOST: '127.0.0.1',
      ROOM_SERVER_PORT: '4100',
    },
  },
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
