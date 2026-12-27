// れんしゅうチケット（チケプラ型）：画面の返事を、本番と同じくらい待たせるだけの部品。
// このサイトの画面の移動だけを受け持つ。外へは何も送らない。
const REAL = { special: [1200, 1700], buy: [900, 1400], seat: [500, 1100], captcha: [900, 1200], reg: [500, 900], order: [500, 700], confirm: [900, 1100], pay: [350, 500], final: [500, 800], auth: [900, 1300], done: [500, 900] };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.mode !== 'navigate' || u.origin !== location.origin || !/\/(index\.html)?$/.test(u.pathname)) return;
  e.respondWith((async () => {
    const c = await caches.open('tp'); let net = 'real';
    try { net = (await (await c.match('/tp-cfg')).json()).net; } catch (x) {}
    const r = REAL[u.searchParams.get('p') || ''], slow = net === 'slow' && !/special|captcha/.test(u.searchParams.get('p') || '');
    const ms = !r || net === 'none' ? 0 : slow ? 5000 + Math.random() * 7000 : r[0] + Math.random() * (r[1] - r[0]);
    const get = fetch(e.request).then((res) => { if (res.ok) c.put('/tp-page', res.clone()); return res; }).catch(() => c.match('/tp-page'));
    const [res] = await Promise.all([get, sleep(ms)]);
    return res || Response.error();
  })());
});
