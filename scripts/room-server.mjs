#!/usr/bin/env node
/**
 * 吃啥 2.0 正式機輕量即時共決房間伺服器 (eatwhat-room-server)
 *
 * 特性：
 * - 零外部資料庫依賴 (純 Node.js 內建 http + Server-Sent Events 即時推播)
 * - 記憶體極度輕量 (同時 500 間房 < 2 MB RAM，每 10 分鐘自動清除 2 小時過期房間)
 * - 預設監聽 127.0.0.1:4100，由正式機 Nginx 反向代理 /api/rooms
 */

import http from 'node:http';
import { RoomManager } from './roomEngine.mjs';

const PORT = Number(process.env.ROOM_SERVER_PORT || 4100);
const HOST = process.env.ROOM_SERVER_HOST || '127.0.0.1';

const manager = new RoomManager();
/** @type {Map<string, Set<import('node:http').ServerResponse>>} */
const sseSubscribers = new Map();

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(payload));
}

function broadcastRoom(roomCode, snapshot) {
  const subs = sseSubscribers.get(roomCode);
  if (!subs || subs.size === 0) return;
  const frame = `data: ${JSON.stringify(snapshot)}\n\n`;
  for (const client of subs) {
    try {
      client.write(frame);
    } catch {
      subs.delete(client);
    }
  }
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 128 * 1024) {
        reject(new Error('Payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    sendJson(res, 204, {});
    return;
  }

  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const parts = url.pathname.split('/').filter(Boolean); // ['api', 'rooms', ...]

  try {
    // GET /api/rooms/health
    if (req.method === 'GET' && url.pathname === '/api/rooms/health') {
      sendJson(res, 200, { ok: true, activeRooms: manager.rooms.size });
      return;
    }

    // POST /api/rooms -> 建立新房間
    if (req.method === 'POST' && url.pathname === '/api/rooms') {
      const body = await readJsonBody(req);
      const snapshot = manager.createRoom(body);
      sendJson(res, 201, snapshot);
      return;
    }

    // /api/rooms/:code/...
    if (parts[0] === 'api' && parts[1] === 'rooms' && parts[2]) {
      const code = parts[2];
      const action = parts[3] || '';

      // GET /api/rooms/:code
      if (req.method === 'GET' && !action) {
        const snapshot = manager.getRoom(code);
        if (!snapshot) {
          sendJson(res, 404, { error: '找不到該房間或房間已過期' });
          return;
        }
        sendJson(res, 200, snapshot);
        return;
      }

      // GET /api/rooms/:code/events (SSE 即時推播通道)
      if (req.method === 'GET' && action === 'events') {
        const snapshot = manager.getRoom(code);
        if (!snapshot) {
          sendJson(res, 404, { error: '找不到該房間' });
          return;
        }

        res.writeHead(200, {
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-cache, no-transform',
          Connection: 'keep-alive',
          'X-Accel-Buffering': 'no', // 讓 Nginx 不緩衝 SSE
          'Access-Control-Allow-Origin': '*',
        });

        res.write(`data: ${JSON.stringify(snapshot)}\n\n`);

        if (!sseSubscribers.has(code)) sseSubscribers.set(code, new Set());
        sseSubscribers.get(code).add(res);

        req.on('close', () => {
          const subs = sseSubscribers.get(code);
          if (subs) {
            subs.delete(res);
            if (subs.size === 0) sseSubscribers.delete(code);
          }
        });
        return;
      }

      // POST /api/rooms/:code/join | start | vote | reveal
      if (req.method === 'POST') {
        const body = await readJsonBody(req);
        let snapshot;
        if (action === 'join') snapshot = manager.joinRoom(code, body);
        else if (action === 'start') snapshot = manager.startVoting(code, body);
        else if (action === 'vote') snapshot = manager.submitVote(code, body);
        else if (action === 'reveal') snapshot = manager.revealNow(code, body);
        else {
          sendJson(res, 404, { error: 'Unknown room action' });
          return;
        }

        broadcastRoom(code, snapshot);
        sendJson(res, 200, snapshot);
        return;
      }
    }

    sendJson(res, 404, { error: 'Not Found' });
  } catch (err) {
    sendJson(res, 400, { error: err instanceof Error ? err.message : 'Bad Request' });
  }
});

// 每 10 分鐘自動清理過期房間與殘留心跳
setInterval(() => {
  manager.pruneExpired();
  for (const [, subs] of sseSubscribers.entries()) {
    for (const client of subs) {
      try {
        client.write(': ping\n\n');
      } catch {
        subs.delete(client);
      }
    }
  }
}, 25 * 1000).unref();

server.listen(PORT, HOST, () => {
  console.log(`⚔️ EatWhat 2.0 Realtime Room Server listening on http://${HOST}:${PORT}`);
});
