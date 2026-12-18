/* Worker Cloudflare « edge-tts » : transforme un texte en audio MP3 avec les voix neuronales d'Edge (Microsoft).
   Le navigateur ne peut pas parler directement à ce service (il exige des en-têtes qu'une page web n'a pas le droit d'envoyer) :
   ce petit relais le fait à sa place et renvoie l'audio au lecteur du site.

   Mise en ligne (5 minutes, gratuit) :
   1. dash.cloudflare.com → Workers & Pages → Create → Create Worker → nom : edge-tts → Deploy
   2. Edit code → tout remplacer par ce fichier → Deploy
   3. Copier l'adresse obtenue (https://edge-tts.VOTRE-COMPTE.workers.dev) dans EDGE_TTS_URL de folio.html
   Appel : GET /?lang=fr|en|ar&q=Texte à lire   (option : &voice=fr-FR-HenriNeural)                                   */

const TOKEN = "6A5AA1D4EAFF4E9FB37E23D68491D6F4";          // jeton public du service « lecture à voix haute » d'Edge
const CHROMIUM = "143.0.3650.75";                           // à mettre à jour si le service répond 403 (version actuelle de Edge/Chrome)
const ENDPOINT = "https://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1";
const VOICES = { fr: "fr-FR-DeniseNeural", en: "en-US-AriaNeural", ar: "ar-TN-ReemNeural" };
const MAX_CHARS = 500;
/* sites autorisés à utiliser ce relais (sinon n'importe qui pourrait épuiser votre quota gratuit) */
const ALLOWED = [/^https:\/\/(www\.)?anything2gether\.com$/, /^https:\/\/[\w-]+\.github\.io$/, /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/];

/* « Sec-MS-GEC » : empreinte de l'heure (arrondie à 5 min, format Windows) demandée par le service */
async function gec() {
  let t = Math.floor(Date.now() / 1000) + 11644473600;
  t -= t % 300;
  const bytes = new TextEncoder().encode((BigInt(t) * 10000000n).toString() + TOKEN);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
}
const stamp = () => { const [wd, dd, mon, yy, time] = new Date().toUTCString().replace(",", "").split(" ");
  return `${wd} ${mon} ${dd} ${yy} ${time} GMT+0000 (Coordinated Universal Time)`; };
const esc = (t) => t.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, " ").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
const hex = () => [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");

async function synth(text, voice) {
  const url = `${ENDPOINT}?TrustedClientToken=${TOKEN}&Sec-MS-GEC=${await gec()}&Sec-MS-GEC-Version=1-${CHROMIUM}&ConnectionId=${hex()}`;
  const major = CHROMIUM.split(".")[0];
  const res = await fetch(url, { headers: {
    Upgrade: "websocket",
    Origin: "chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold",
    "User-Agent": `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major}.0.0.0 Safari/537.36 Edg/${major}.0.0.0`,
    Pragma: "no-cache", "Cache-Control": "no-cache", "Accept-Language": "en-US,en;q=0.9", Cookie: "muid=" + hex().toUpperCase(),
  } });
  const ws = res.webSocket;
  if (!ws) throw new Error("service refusé (" + res.status + ")");
  ws.accept();
  return new Promise((resolve, reject) => {
    const parts = []; let size = 0, over = false;
    const finish = (err) => { if (over) return; over = true; clearTimeout(timer); try { ws.close(); } catch {}
      if (err || !size) return reject(err || new Error("aucun son reçu"));
      const out = new Uint8Array(size); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } resolve(out); };
    const timer = setTimeout(() => finish(new Error("délai dépassé")), 12000);
    ws.addEventListener("message", (ev) => {
      if (typeof ev.data === "string") { if (ev.data.includes("Path:turn.end")) finish(); return; }
      const buf = new Uint8Array(ev.data), head = (buf[0] << 8) | buf[1];      // 2 octets : taille de l'en-tête, puis l'en-tête texte, puis le son
      if (new TextDecoder().decode(buf.subarray(2, 2 + head)).includes("Path:audio")) { const a = buf.subarray(2 + head); if (a.length) { parts.push(a); size += a.length; } }
    });
    ws.addEventListener("close", () => finish());
    ws.addEventListener("error", () => finish(new Error("connexion coupée")));
    ws.send(`X-Timestamp:${stamp()}\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n` +
      `{"context":{"synthesis":{"audio":{"metadataoptions":{"sentenceBoundaryEnabled":"false","wordBoundaryEnabled":"false"},"outputFormat":"audio-24khz-48kbitrate-mono-mp3"}}}}\r\n`);
    ws.send(`X-RequestId:${hex()}\r\nContent-Type:application/ssml+xml\r\nX-Timestamp:${stamp()}Z\r\nPath:ssml\r\n\r\n` +
      `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='${voice.slice(0, 5)}'><voice name='${voice}'><prosody pitch='+0Hz' rate='+0%' volume='+0%'>${esc(text)}</prosody></voice></speak>`);
  });
}

/* Safari / iPhone n'acceptent un son que s'il sait répondre aux demandes « Range » (réponse 206) */
function serve(bytes, req) {
  const base = { "Content-Type": "audio/mpeg", "Accept-Ranges": "bytes", "Cache-Control": "public, max-age=604800" };
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("Range") || "");
  if (!m || (m[1] === "" && m[2] === "")) return new Response(bytes, { headers: { ...base, "Content-Length": String(bytes.length) } });
  const n = bytes.length;
  const a = m[1] === "" ? Math.max(0, n - Number(m[2])) : Number(m[1]);
  const b = m[1] === "" || m[2] === "" ? n - 1 : Math.min(Number(m[2]), n - 1);
  if (a > b || a >= n) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${n}` } });
  return new Response(bytes.subarray(a, b + 1), { status: 206, headers: { ...base, "Content-Range": `bytes ${a}-${b}/${n}`, "Content-Length": String(b - a + 1) } });
}

export default {
  async fetch(req, env, ctx) {
    if (req.method !== "GET" && req.method !== "HEAD") return new Response("Méthode refusée", { status: 405 });
    const origin = req.headers.get("Origin") || (req.headers.get("Referer") || "").replace(/^(https?:\/\/[^/]+).*$/, "$1");   // un lecteur audio envoie le Referer, pas l'Origin
    if (!ALLOWED.some((re) => re.test(origin))) return new Response("Site non autorisé", { status: 403 });
    const q = new URL(req.url).searchParams;
    const text = (q.get("q") || "").replace(/\s+/g, " ").trim(), lang = q.get("lang") || "fr";
    const voice = q.get("voice") || VOICES[lang];
    if (!voice) return new Response("Langue inconnue", { status: 400 });
    if (!/^[a-z]{2,3}-[A-Z]{2}-[A-Za-z]+Neural$/.test(voice)) return new Response("Voix inconnue", { status: 400 });
    if (!text || text.length > MAX_CHARS) return new Response("Texte vide ou trop long", { status: 400 });
    const key = new Request("https://edge-tts.cache/" + voice + "/" + encodeURIComponent(text));   // le même extrait n'est généré qu'une fois
    const hit = await caches.default.match(key);
    if (hit) return serve(new Uint8Array(await hit.arrayBuffer()), req);
    try {
      const bytes = await synth(text, voice);
      ctx.waitUntil(caches.default.put(key, new Response(bytes, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=604800" } })));
      return serve(bytes, req);
    } catch (e) {
      return new Response("Voix indisponible : " + e.message, { status: 502 });
    }
  },
};
