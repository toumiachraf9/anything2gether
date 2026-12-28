// anything2gether — garde une salle 30 minutes après le départ de l'hôte.
// Ne reçoit que des données chiffrées par le navigateur : impossible de les lire ici.
import { DurableObject } from 'cloudflare:workers';

const TTL = 30 * 60 * 1000, SAFETY = 24 * 60 * 60 * 1000, MAX = 250000;
const ORIGINS = [
  'https://toumiachraf9.github.io',
  'https://anything2gether.com',
  'https://www.anything2gether.com',
  'http://localhost:8000',
];

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const m = /^\/r\/([a-f0-9]{64})$/.exec(new URL(req.url).pathname);
    if (!m || !ORIGINS.includes(origin)) return new Response('not found', { status: 404 });
    const res = await env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch(req);
    if (res.status === 101) return res;
    const out = new Response(res.body, res);
    out.headers.set('Access-Control-Allow-Origin', origin);
    out.headers.set('Cache-Control', 'no-store');
    return out;
  },
};

export class Room extends DurableObject {
  async fetch(req) {
    if (req.headers.get('Upgrade') === 'websocket') {
      const [client, server] = Object.values(new WebSocketPair());
      this.ctx.acceptWebSocket(server);
      return new Response(null, { status: 101, webSocket: client });
    }
    const r = await this.ctx.storage.get('r');
    if (!r || (r.closedAt && Date.now() - r.closedAt > TTL)) return new Response('{}', { status: 404 });
    return Response.json(r);
  }
  async webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > MAX) return;
    await this.ctx.storage.put('r', { d: msg, savedAt: Date.now(), closedAt: 0 });
    if ((await this.ctx.storage.getAlarm()) === null) await this.ctx.storage.setAlarm(Date.now() + SAFETY);
  }
  async webSocketClose(ws) { await this.gone(ws); }
  async webSocketError(ws) { await this.gone(ws); }
  async gone(ws) {
    if (this.ctx.getWebSockets().some((w) => w !== ws && w.readyState === 1)) return;
    const r = await this.ctx.storage.get('r');
    if (!r || r.closedAt) return;
    r.closedAt = Date.now();
    await this.ctx.storage.put('r', r);
    await this.ctx.storage.setAlarm(r.closedAt + TTL);
  }
  async alarm() {
    const r = await this.ctx.storage.get('r');
    const open = this.ctx.getWebSockets().some((w) => w.readyState === 1);
    if (r && open) return this.ctx.storage.setAlarm(Date.now() + SAFETY);
    const since = r ? r.closedAt || r.savedAt : 0;
    if (r && Date.now() - since < TTL) return this.ctx.storage.setAlarm(since + TTL);
    await this.ctx.storage.deleteAll();
  }
}
