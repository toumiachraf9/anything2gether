// anything2gether — garde une salle 30 minutes après le départ de l'hôte.
// Ne reçoit que des données chiffrées par le navigateur : impossible de les lire ici.
// Envoie aussi les notifications « push » (demandes d'ami, invitations) : chemins /push/...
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
    const path = new URL(req.url).pathname;
    if (path.startsWith('/push/')) return ORIGINS.includes(origin) ? push(req, env, path, origin) : new Response('not found', { status: 404 });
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
    const u = new URL(req.url);
    if (u.hostname === 'push.internal') return this.pushStore(u.pathname, await req.json());
    if (req.headers.get('Upgrade') === 'websocket') {
      const [client, server] = Object.values(new WebSocketPair());
      this.ctx.acceptWebSocket(server);
      return new Response(null, { status: 101, webSocket: client });
    }
    const r = await this.ctx.storage.get('r');
    if (!r || (r.closedAt && Date.now() - r.closedAt > TTL)) return new Response('{}', { status: 404 });
    return Response.json(r);
  }
  // rangement des notifications : une instance par compte, plus une pour la clé du serveur
  async pushStore(op, body) {
    const st = this.ctx.storage;
    if (op === '/vapid') {
      let v = await st.get('vapid');
      if (!v) {
        const k = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
        v = { pub: b64(await crypto.subtle.exportKey('raw', k.publicKey)), jwk: await crypto.subtle.exportKey('jwk', k.privateKey) };
        await st.put('vapid', v);
      }
      return Response.json(v);
    }
    let subs = (await st.get('subs')) || [];
    if (op === '/add') {
      subs = subs.filter((x) => x.endpoint !== body.endpoint).concat(body).slice(-5);
      await st.put('subs', subs);
    } else if (op === '/remove') {
      await st.put('subs', subs.filter((x) => !body.endpoints.includes(x.endpoint)));
    } else if (op === '/take') {                       // au plus une notification toutes les 20 s par expéditeur et par type
      const key = 'last:' + body.from + ':' + body.kind;
      if (Date.now() - ((await st.get(key)) || 0) < 20000) return Response.json([]);
      await st.put(key, Date.now());
      return Response.json(subs);
    }
    return Response.json({ ok: true });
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

/* ---------- notifications push ---------- */
const PROJECT = 'anything2gether-9be31';
const PUSH_HOSTS = /(^|\.)(fcm\.googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)$/;
const enc = new TextEncoder();
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = (s) => Uint8Array.from(atob(String(s).replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const join = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };

let jwks = null, jwksAt = 0;
// vérifie le jeton de connexion Firebase et renvoie l'identifiant du compte
export async function verify(token) {
  const [h, p, sig] = String(token).split('.');
  const head = JSON.parse(new TextDecoder().decode(unb64(h))), body = JSON.parse(new TextDecoder().decode(unb64(p)));
  const now = Date.now() / 1000;
  if (head.alg !== 'RS256' || body.aud !== PROJECT || body.iss !== 'https://securetoken.google.com/' + PROJECT ||
      !(body.exp > now) || !(body.iat <= now + 60) || !/^[A-Za-z0-9]{1,128}$/.test(body.sub || '')) throw new Error('token');
  if (!jwks || Date.now() - jwksAt > 3600000 || !jwks.some((k) => k.kid === head.kid)) {
    jwks = (await (await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com')).json()).keys;
    jwksAt = Date.now();
  }
  const jwk = jwks.find((k) => k.kid === head.kid);
  if (!jwk) throw new Error('kid');
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  if (!(await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, unb64(sig), enc.encode(h + '.' + p)))) throw new Error('signature');
  return body.sub;
}
// lecture Firestore avec le jeton de l'expéditeur : les règles de sécurité s'appliquent
async function readDoc(path, token) {
  const r = await fetch('https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents/' + path, { headers: { Authorization: 'Bearer ' + token } });
  return r.ok ? (await r.json()).fields : null;
}
async function hkdf(salt, ikm, info, len) {
  const k = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, k, len * 8));
}
// chiffrement du message (RFC 8291, aes128gcm)
export async function encrypt(sub, text) {
  const ua = unb64(sub.keys.p256dh), auth = unb64(sub.keys.auth), salt = crypto.getRandomValues(new Uint8Array(16));
  const pair = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const as = new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', ua, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, pair.privateKey, 256));
  const ikm = await hkdf(auth, shared, join(enc.encode('WebPush: info\0'), ua, as), 32);
  const cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const data = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, join(enc.encode(text), new Uint8Array([2]))));
  return join(salt, new Uint8Array([0, 0, 16, 0, as.length]), as, data);
}
export async function vapidAuth(endpoint, v) {
  const head = b64(enc.encode('{"typ":"JWT","alg":"ES256"}'));
  const body = b64(enc.encode(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: 'mailto:contact@anything2gether.com' })));
  const key = await crypto.subtle.importKey('jwk', v.jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(head + '.' + body));
  return 'vapid t=' + head + '.' + body + '.' + b64(sig) + ', k=' + v.pub;
}

async function push(req, env, path, origin) {
  const cors = { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Allow-Methods': 'GET, POST', 'Cache-Control': 'no-store' };
  const reply = (status, data) => new Response(JSON.stringify(data || {}), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  const store = async (name, op, body) => (await env.ROOMS.get(env.ROOMS.idFromName('push:' + name)).fetch('https://push.internal' + op, { method: 'POST', body: JSON.stringify(body || {}) })).json();
  if (path === '/push/key' && req.method === 'GET') return reply(200, { key: (await store('vapid', '/vapid')).pub });
  if (req.method !== 'POST') return reply(404);
  const token = (req.headers.get('Authorization') || '').replace(/^Bearer /, '');
  let uid, body;
  try { uid = await verify(token); } catch (e) { return reply(401); }
  try { const t = await req.text(); if (t.length > 4000) throw 0; body = JSON.parse(t); } catch (e) { return reply(400); }

  if (path === '/push/sub') {
    const s = body.sub || {}, k = s.keys || {};
    let host = '';
    try { const u = new URL(s.endpoint); if (u.protocol === 'https:' && !u.port) host = u.hostname; } catch (e) {}
    if (!PUSH_HOSTS.test(host) || !/^[\w-]{87}=?$/.test(k.p256dh || '') || !/^[\w-]{22}={0,2}$/.test(k.auth || '')) return reply(400);
    await store(uid, '/add', { endpoint: s.endpoint, keys: { p256dh: k.p256dh, auth: k.auth }, lang: ['fr', 'en', 'ar'].includes(body.lang) ? body.lang : 'en' });
    return reply(200);
  }
  if (path === '/push/send') {
    const to = String(body.to || ''), kind = body.kind === 'inv' ? 'inv' : 'req';
    if (!/^[A-Za-z0-9]{1,128}$/.test(to) || to === uid) return reply(400);
    // on n'envoie que si la demande ou l'invitation existe vraiment et vient d'être créée
    const doc = await readDoc((kind === 'inv' ? 'invites/' : 'friendReq/') + uid + '_' + to, token);
    if (!doc || !(Date.now() - Number(doc.at && (doc.at.integerValue || doc.at.doubleValue)) < 120000)) return reply(403);
    const subs = await store(to, '/take', { from: uid, kind });
    if (!subs.length) return reply(200, { sent: 0 });
    const card = await readDoc('users/' + uid, token), name = String(card?.name?.stringValue || '?').slice(0, 20);
    const v = await store('vapid', '/vapid'), dead = [];
    let sent = 0;
    await Promise.all(subs.map(async (s) => {
      try {
        const r = await fetch(s.endpoint, { method: 'POST', body: await encrypt(s, JSON.stringify({ k: kind, n: name, l: s.lang, f: uid })),
          headers: { Authorization: await vapidAuth(s.endpoint, v), 'Content-Encoding': 'aes128gcm', TTL: kind === 'inv' ? '1800' : '86400', Urgency: 'high' } });
        if (r.status === 404 || r.status === 410) dead.push(s.endpoint); else if (r.ok) sent++;
      } catch (e) {}
    }));
    if (dead.length) await store(to, '/remove', { endpoints: dead });
    return reply(200, { sent });
  }
  return reply(404);
}
