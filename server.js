const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const host = process.env.HOST || '0.0.0.0';
const port = Number(process.env.PORT || 3000);
const root = __dirname;
const rooms = new Map();
const ROOM_MAX_PLAYERS = 4;
const globalPeers = new Map();

const mime = {
  '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8', '.json':'application/json; charset=utf-8',
  '.png':'image/png', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.ico':'image/x-icon'
};

function wireFrame(opcode, payload) {
  const data = Buffer.isBuffer(payload) ? payload : Buffer.from(payload);
  let head;
  if (data.length < 126) head = Buffer.from([0x80 | opcode, data.length]);
  else if (data.length < 65536) head = Buffer.from([0x80 | opcode, 126, data.length >> 8, data.length & 255]);
  else {
    head = Buffer.alloc(10);
    head[0] = 0x80 | opcode;
    head[1] = 127;
    let n = BigInt(data.length);
    for (let i = 9; i >= 2; i--) { head[i] = Number(n & 255n); n >>= 8n; }
  }
  return Buffer.concat([head, data]);
}

function send(ws, message) {
  if (ws && !ws.destroyed && ws.writable) {
    ws.write(wireFrame(1, JSON.stringify(message)));
  }
}

function roomCode() {
  let code;
  do code = crypto.randomBytes(3).toString('hex').toUpperCase().slice(0, 6); while (rooms.has(code));
  return code;
}

function broadcast(room, message, exceptSocket) {
  for (const player of room.players.values()) {
    if (player.ws !== exceptSocket) send(player.ws, message);
  }
}

function broadcastGlobal(message, exceptSocket) {
  for (const peer of globalPeers.values()) {
    if (peer.ws !== exceptSocket) send(peer.ws, message);
  }
}

function globalPresence() {
  return [...globalPeers.values()].map(peer => ({ id:peer.id, name:peer.name })).slice(0,100);
}

function closePeer(ws) {
  const globalPeer = globalPeers.get(ws.globalId);
  if (globalPeer) {
    globalPeers.delete(ws.globalId);
    broadcastGlobal({ type:'global-presence', peers:globalPresence() });
  }
  const room = ws.room;
  if (!room) return;
  const leavingId = ws.player?.id;
  if (leavingId) room.players.delete(leavingId);
  ws.room = null;
  ws.player = null;
  if (room.host?.id === leavingId) {
    room.host = room.players.values().next().value || null;
  }
  const hostId = room.host?.id || null;
  broadcast(room, { type:'player-left', id:leavingId, players:room.players.size, hostId });
  if (!room.players.size) rooms.delete(room.code);
}

const server = http.createServer((req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
  catch { pathname = '/'; }
  if (pathname === '/') pathname = '/index.html';
  const file = path.resolve(root, '.' + pathname);
  if (!file.startsWith(root)) { res.writeHead(403); res.end('Forbidden'); return; }
  fs.stat(file, (err, stat) => {
    if (err || !stat.isFile()) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, {'Content-Type':mime[path.extname(file)] || 'application/octet-stream', 'Cache-Control':'no-cache'});
    fs.createReadStream(file).pipe(res);
  });
});

server.on('upgrade', (req, socket) => {
  if (req.headers.upgrade !== 'websocket') { socket.destroy(); return; }
  const key = req.headers['sec-websocket-key'];
  if (!key) { socket.destroy(); return; }
  const accept = crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + accept + '\r\n\r\n');
  socket.readyState = 1;
  socket.player = null;
  socket.room = null;

  let buffered = Buffer.alloc(0);
  socket.on('data', chunk => {
    buffered = Buffer.concat([buffered, chunk]);
    while (buffered.length >= 2) {
      const fin = !!(buffered[0] & 0x80), opcode = buffered[0] & 0x0f;
      let size = buffered[1] & 0x7f, offset = 2;
      if (size === 126) { if (buffered.length < 4) return; size = buffered.readUInt16BE(offset); offset += 2; }
      else if (size === 127) { if (buffered.length < 10) return; size = Number(buffered.readBigUInt64BE(offset)); offset += 8; }
      const masked = !!(buffered[1] & 0x80);
      if (masked) { if (buffered.length < offset + 4) return; }
      const total = offset + (masked ? 4 : 0) + size;
      if (buffered.length < total) return;
      let data = buffered.subarray(offset, offset + size + (masked ? 4 : 0));
      if (masked) {
        const mask = data.subarray(0, 4); data = data.subarray(4);
        for (let i = 0; i < data.length; i++) data[i] ^= mask[i % 4];
      }
      buffered = buffered.subarray(total);
      if (opcode === 8) { socket.end(wireFrame(8, Buffer.alloc(0))); closePeer(socket); continue; }
      if (opcode === 9) { socket.write(wireFrame(10, data)); continue; }
      if (opcode !== 1) continue;
      let msg;
      try { msg = JSON.parse(data.toString()); } catch { continue; }

      if (msg.type === 'create') {
        if (socket.room) closePeer(socket);
        const suggestedCode = String(msg.code || '').trim().toUpperCase();
        const code = /^[A-HJ-NP-Z2-9]{6}$/.test(suggestedCode) && !rooms.has(suggestedCode)
          ? suggestedCode
          : roomCode();
        const room = { code, players:new Map(), host:null, state:{} };
        const id = crypto.randomBytes(6).toString('hex');
        const player = { id, name:String(msg.name || 'Jugador').slice(0,16), ws:socket, x:0,z:3,ry:0 };
        player.ws = socket;
        room.players.set(id, player); room.host = player; socket.player = player; socket.room = room; rooms.set(code, room);
        send(socket, { type:'room-created', code, id, hostId:id, players:[{id,name:player.name,x:0,z:3,ry:0}] });
      } else if (msg.type === 'join') {
        const code = String(msg.code || '').trim().toUpperCase();
        const room = rooms.get(code);
        if (!room) { send(socket, { type:'error', message:'La sala no existe.' }); continue; }
        if (room.players.size >= ROOM_MAX_PLAYERS) { send(socket, { type:'error', message:`La sala está llena. Máximo ${ROOM_MAX_PLAYERS} jugadores.` }); continue; }
        if (socket.room) closePeer(socket);
        const id = crypto.randomBytes(6).toString('hex');
        const player = { id, name:String(msg.name || 'Jugador').slice(0,16), ws:socket, x:0,z:3,ry:0 };
        room.players.set(id, player); socket.player = player; socket.room = room;
        const existing = [...room.players.values()].filter(p => p.id !== id).map(p => ({id:p.id,name:p.name,x:p.x,z:p.z,ry:p.ry}));
        send(socket, { type:'room-joined', code, id, hostId:room.host?.id || null, players:existing });
        broadcast(room, { type:'player-joined', player:{id,name:player.name,x:0,z:3,ry:0}, players:room.players.size, hostId:room.host?.id || null }, socket);
      } else if (msg.type === 'state' && socket.room && socket.player) {
        const p = socket.player;
        if (typeof msg.x === 'number') p.x = Math.max(-17, Math.min(17, msg.x));
        if (typeof msg.z === 'number') p.z = Math.max(-17, Math.min(17, msg.z));
        if (typeof msg.ry === 'number') p.ry = msg.ry;
        broadcast(socket.room, { type:'player-state', id:p.id, x:p.x, z:p.z, ry:p.ry }, socket);
      } else if (msg.type === 'global-register') {
        const name = String(msg.name || 'Jugador').trim().replace(/[\u0000-\u001f]/g,'').slice(0,16) || 'Jugador';
        const id = crypto.randomBytes(6).toString('hex');
        socket.globalId = id;
        globalPeers.set(id, { id, name, ws:socket });
        send(socket, { type:'global-registered', id, name, peers:globalPresence() });
        broadcastGlobal({ type:'global-presence', peers:globalPresence() }, socket);
      } else if (msg.type === 'global-message') {
        if (!socket.globalId || !globalPeers.has(socket.globalId)) continue;
        const text = String(msg.text || '').trim().replace(/[\u0000-\u001f]/g,' ').slice(0,180);
        if (!text) continue;
        const peer = globalPeers.get(socket.globalId);
        broadcastGlobal({ type:'global-message', id:peer.id, name:peer.name, text, at:Date.now() });
      } else if (msg.type === 'global-invite') {
        if (!socket.globalId || !globalPeers.has(socket.globalId)) continue;
        const peer = globalPeers.get(socket.globalId);
        const targetId = String(msg.targetId || '').slice(0,32);
        const target = globalPeers.get(targetId);
        const code = String(msg.code || '').trim().toUpperCase();
        if (!target || !/^[A-HJ-NP-Z2-9]{6}$/.test(code) || !rooms.has(code)) {
          send(socket, { type:'global-invite-result', ok:false, message:'La invitación no está disponible.' });
          continue;
        }
        send(target.ws, { type:'global-invite', fromId:peer.id, fromName:peer.name, code });
        send(socket, { type:'global-invite-result', ok:true, message:'Invitación enviada.' });
      } else if (msg.type === 'leave') {
        closePeer(socket);
      }
    }
  });
  socket.on('close', () => closePeer(socket));
  socket.on('error', () => closePeer(socket));
});

server.listen(port, host, () => console.log(`Fish Blast Arena listening on http://${host}:${port}`));
