// Анимация блока «А что по стилю?» (раскадровка v3, слово владельца 08.12 10:58). Своя сцена сайта на копии приёмов заготовки
// «Claude сам монтирует» (~/reels-system не меняем): MacBook, камера под наклоном, курсор «Claude».
// Правила: курсор всегда в кадре — камера ведёт его; ничего не меняется само — всё от нажатия курсора, как в жизни.
// Часть 1 — готовые анимации: вкладка «Сцены» справа в окне правки → курсор запускает пять лучших по одной («Кодовое слово»,
// «На каждый — 0 минут», «Claude сам монтирует», «Скрины», «За мной — мои вещи»), на каждой камера подлетает и держит, пока
// она играет; между ними — колёсико.
// Часть 2 — создай свою: «Показать чат» → печать в поле ввода Claude → ↵ → ответ Claude → ☰ задачник «Прогресс» → шаги →
// ▢ окно правки → ⟳ → «Сцены» → колёсико → новая карточка «Удаляю приложение» → нажатие → влёт камеры.
// Вид — настоящие снимки окна правки (snyat.mjs; библиотека «до» — без «Удаляю приложение», список «Сцен» — крупно, 4×)
// и приложения Claude; поверх оживают только куски, которые участвуют. Кадр 1080×1920 зависит только от секунды t.
(function () {
const NASTROYKI = {
  dlina: 33.05,
  prosba: 'Сделай анимацию: над моей головой появляется значок приложения, его зажимают — и он удаляется, как на iPhone',
  otvet: 'Делаю анимацию «Удаляю приложение».',
  instr: ['Desktop Commander · write_file', 'Desktop Commander · start_process'],
  shagi: ['Рисую значок и меню «Удалить»', 'Ставлю движение на слова', 'Добавляю звуки', 'Проверяю кадры', 'Кладу в «Сцены»'],
  gotovo: 'Готово — новая сцена «Удаляю приложение» уже в «Сценах».',
  ranshe: 'Окно правки открыто.',
};
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), seg = (t, a, b) => (b <= a ? (t >= b ? 1 : 0) : clamp((t - a) / (b - a), 0, 1)), lerp = (a, b, k) => a + (b - a) * k;
const eio = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2), eo = (k) => 1 - Math.pow(1 - k, 3);
const q = (v) => Math.round(v * 100) / 100 || 0;
const mixP = (a, b, k) => { const s = a.s * Math.pow(b.s / a.s, k), u = Math.abs(b.s - a.s) < 1e-6 ? k : (s - a.s) / (b.s - a.s);
  return {s, tx: lerp(a.tx, b.tx, u), ty: lerp(a.ty, b.ty, u), nx: lerp(a.nx || 0, b.nx || 0, k), ny: lerp(a.ny || 0, b.ny || 0, k), nz: lerp(a.nz || 0, b.nz || 0, k)}; };
const posadka = (u) => 0.65 * eio(clamp(u, 0, 1)) + 0.35 * clamp(u, 0, 1);

// ── мир: MacBook, экран 1470×956 (снимки приложения Claude 2048×1332 → ×0,7178); страница окна правки: A — во всю ширину,
//    B — рядом с чатом; C — чат и задачник «Прогресс» (снимок приложения) ──
const MX = 40, MY = 40, SW = 1470, SH = 956, SX = MX + 24, SY = MY + 24, PX = SW / 2048;
const PA = {x: 288.5, y: 165.1, w: 1181.5}, KA = PA.w / 1182;
const PB = {x: 904.4, y: 165.1, w: 565.6}, KB = PB.w / 566;
const S = (x, y) => ({x: SX + x, y: SY + y});
const A = (x, y) => ({x: SX + PA.x + x * KA, y: SY + PA.y + y * KA});
const B = (x, y) => ({x: SX + PB.x + x * KB, y: SY + PB.y + y * KB});
const CHAT = {x: 288.5, y: 101, b: 901, c: 1067.5, niz: 830};
const VVOD = {x: 302.9, niz: 899.4, h: 65.4, b: 885, c: 1051.5};
const PROG = {x: 1069, y: 160, w: 398, h: 536, liniya: 1105.6, tekst: 1135.5, verh: 176};
const KN = {pokazatChat: S(1376, 69), menyuB: S(869.7, 69), panelC: S(1438, 69), obnovit: S(1029, 133)};

// время событий
const D = 2.25;      // на сколько вторая часть позже, чем в v2
const T = {sceny: 1.05, kart: [1.95, 4.45, 7.95, 11.45, 13.85], skr: [[6.8, 7.5], [10.3, 11.0]],
  chat: 14.65 + D, pole: 15.55 + D, pech: [15.8 + D, 18.6 + D], otpr: 19.05 + D, otvet: 19.4 + D, instr: [19.7 + D, 20.0 + D], prog: 20.65 + D,
  shag0: 21.1 + D, shagD: 0.5, gotov: 23.8 + D, panel: 24.35 + D, obnov: 25.05 + D, zagr: [25.1 + D, 25.55 + D], scenyB: 25.95 + D,
  skrB: [26.5 + D, 27.3 + D], navod: 27.6 + D, nazhat: 28.15 + D, vlet: [28.5 + D, 29.6 + D], konec: 30.4 + D};
// список вкладки «Сцены» (снимок 4×): место на странице A и карточки; колёсико листает на ряд
const PAN = {x: 823, y: 115, w: 359, h: 676, vys: 2185}, RYAD = 456;
const KART = [[23, 159, 'kodovoe-slovo', 0], [191, 159, 'nol-minut', 0], [23, 615, 'sam-montiruet', RYAD], [23, 1087, 'skriny', 2 * RYAD], [191, 1087, 'za-mnoy', 2 * RYAD]];
const kC = (i) => A(PAN.x + KART[i][0] + 73, PAN.y + KART[i][1] + 130 - KART[i][3]);       // середина карточки на экране
const kU = (i) => A(PAN.x + KART[i][0] + 128, PAN.y + KART[i][1] + 238 - KART[i][3]);      // курсор отходит в угол, чтобы не закрывать
const para = (i) => A(PAN.x + PAN.w / 2, PAN.y + KART[i][1] + 150 - KART[i][3]);
const NOV = [295, 1977, 253, 449];
const nC = () => B(NOV[0] + NOV[2] / 2, NOV[1] + 200 - SKR_B);
const SKR_B = 1830;

// курсор: [секунда прихода, точка мира, нажатие]; между точками идёт дугой
const KUR = [
  [0.2, A(420, 380)], [1.0, A(1149, 83), T.sceny],
  [1.9, kC(0), T.kart[0]], [2.4, kU(0)], [4.4, kC(1), T.kart[1]], [4.9, kU(1)], [6.6, A(1003, 470)],
  [7.9, kC(2), T.kart[2]], [8.4, kU(2)], [10.1, A(1003, 470)], [11.4, kC(3), T.kart[3]], [11.9, kU(3)],
  [13.8, kC(4), T.kart[4]], [14.3, kU(4)],
  [14.6 + D, KN.pokazatChat, T.chat], [15.5 + D, S(560, 867), T.pole], [16.4 + D, S(700, 760)], [19.0 + D, S(852.6, 867), T.otpr], [19.6 + D, S(760, 640)],
  [20.6 + D, KN.menyuB, T.prog], [21.3 + D, S(1290, 470)], [24.3 + D, KN.panelC, T.panel], [25.0 + D, KN.obnovit, T.obnov], [25.9 + D, B(516, 714), T.scenyB],
  [26.4 + D, B(283, 500)], [27.55 + D, nC()], [28.1 + D, nC(), T.nazhat],
];
const KLIKI = KUR.filter((c) => c[2] != null).map((c) => c[2]);
const kursor = (t) => { let i = 0; while (i < KUR.length - 1 && t >= KUR[i + 1][0]) i++;
  const a = KUR[i], b = KUR[i + 1]; let x = a[1].x, y = a[1].y;
  if (b) { const d = Math.min(0.6, b[0] - a[0] - 0.05), k = eio(seg(t, b[0] - d, b[0])); const dx = b[1].x - a[1].x, dy = b[1].y - a[1].y, len = Math.hypot(dx, dy) || 1, bow = Math.sin(k * Math.PI) * len * 0.1;
    x = lerp(a[1].x, b[1].x, k) - dy / len * bow; y = lerp(a[1].y, b[1].y, k) + dx / len * bow; }
  let press = 0; KLIKI.forEach((c) => { press = Math.max(press, 1 - Math.abs(t - c) / 0.09); });
  return {x, y, press: clamp(press, 0, 1), op: seg(t, 0.05, 0.35) * (1 - seg(t, T.vlet[0] + 0.3, T.vlet[0] + 0.6))}; };

// камера: точка мира w — в середине кадра, масштаб s, наклон n; поверх — мягко ведёт курсор, чтобы он не уходил из кадра
const F = (w, s, n) => ({s, tx: 540 - s * w.x, ty: 960 - s * w.y, nx: n[0], ny: n[1], nz: n[2]});
const KAM = [
  {at: 0, p: F(S(735, 470), 0.7, [7, -12, 0.8])},
  {at: 1.0, d: 0.9, p: F(A(950, 300), 1.6, [5, -14, 0.5])},
  {at: 1.95, d: 0.6, p: F(para(0), 2.4, [4, -10, 0.4])},
  {at: 2.6, d: 0.55, p: F(kC(0), 3.4, [3, -8, 0.3])},
  {at: 4.35, d: 0.4, p: F(para(1), 2.6, [4, -10, 0.4])},
  {at: 5.1, d: 0.6, p: F(kC(1), 3.4, [3, 8, -0.3])},
  {at: 6.9, d: 0.5, p: F(A(1003, 450), 2.2, [4, -9, 0.4])},
  {at: 8.6, d: 0.6, p: F(kC(2), 3.4, [3, -8, 0.3])},
  {at: 10.4, d: 0.5, p: F(A(1003, 450), 2.2, [4, 9, -0.4])},
  {at: 12.1, d: 0.6, p: F(kC(3), 3.4, [3, 8, -0.3])},
  {at: 13.75, d: 0.35, p: F(para(4), 2.8, [4, -9, 0.4])},
  {at: 14.5, d: 0.6, p: F(kC(4), 3.6, [3, -6, 0.3])},
  {at: 14.6 + D, d: 0.6, p: F(S(1150, 250), 1.1, [6, -6, 0.3])},
  {at: 15.6 + D, d: 0.7, p: F(S(600, 720), 1.55, [6, 10, -0.6])},
  {at: 19.3 + D, d: 0.5, p: F(S(600, 560), 1.55, [5, 9, -0.5])},
  {at: 20.95 + D, d: 0.6, p: F(S(1220, 420), 1.6, [5, -10, 0.5])},
  {at: 24.2 + D, d: 0.45, p: F(S(1250, 300), 1.3, [5, -8, 0.4])},
  {at: 25.0 + D, d: 0.6, p: F(B(283, 250), 1.7, [5, -10, 0.5])},
  {at: 26.4 + D, d: 0.6, p: F(B(283, 420), 1.75, [5, -10, 0.5])},
];
const naezd = (p, z) => ({...p, s: p.s * z, tx: 540 - z * (540 - p.tx), ty: 960 - z * (960 - p.ty)});
const kamBaza = (t) => { let p = KAM[0].p, s0 = 0;
  for (let i = 1; i < KAM.length; i++) { const k = KAM[i], nach = k.at - k.d;
    const tut = (tt) => naezd(p, 1 + 0.025 * clamp(tt - s0, 0, 3));
    if (t <= nach) return tut(t);
    if (t < k.at) return mixP(tut(nach), k.p, eio(seg(t, nach, k.at)));
    p = k.p; s0 = k.at; }
  return naezd(p, 1 + 0.025 * clamp(t - s0, 0, 3)); };
const POLE = {x0: 170, x1: 900, y0: 430, y1: 1480};
const sdvig = (t) => { const p = kamBaza(t), k = kursor(t), x = p.tx + p.s * k.x, y = p.ty + p.s * k.y;
  return {dx: x < POLE.x0 ? POLE.x0 - x : x > POLE.x1 ? POLE.x1 - x : 0, dy: y < POLE.y0 ? POLE.y0 - y : y > POLE.y1 ? POLE.y1 - y : 0}; };
const kamera = (t) => { const p = kamBaza(t); let dx = 0, dy = 0, W = 0;
  for (let i = 0; i <= 10; i++) { const tt = Math.max(0, t - i * 0.035), w = 1 - i / 12, s = sdvig(tt); dx += w * s.dx; dy += w * s.dy; W += w; }
  const k = 1 - seg(t, T.vlet[0], T.vlet[0] + 0.3);
  return {...p, tx: p.tx + k * dx / W, ty: p.ty + k * dy / W}; };

const SANS = "-apple-system,'SF Pro Text','Helvetica Neue',system-ui,sans-serif";
const CSS = `
.st-stage{position:absolute;left:0;top:0;width:1080px;height:1920px;overflow:hidden;text-align:left;background:var(--scena-fon,#F5F5F7)}
.st-nakl{position:absolute;left:-260px;top:-260px;width:1600px;height:2440px;overflow:hidden}
.st-in{position:absolute;left:260px;top:260px;width:1080px;height:1920px}
.st-world{position:absolute;left:0;top:0;width:1600px;height:1150px;transform-origin:0 0}
.st-shad{position:absolute;left:0;top:${SH + 96}px;width:${SW + 128}px;height:80px;border-radius:50%;background:radial-gradient(closest-side,rgba(35,23,16,.28),rgba(35,23,16,0))}
.st-base{position:absolute;left:-20px;top:${MY + SH + 46}px;width:${SW + 168}px;height:30px;border-radius:2px 2px 30px 30px;background:linear-gradient(180deg,#e4e5e8 0%,#cfd1d5 55%,#a9acb2 100%)}
.st-base i{position:absolute;left:${(SW + 168) / 2 - 80}px;top:0;width:160px;height:11px;border-radius:0 0 11px 11px;background:#b3b6bb}
.st-lid{outline:1px solid transparent;position:absolute;left:${MX}px;top:${MY}px;width:${SW + 48}px;height:${SH + 48}px;border-radius:44px 44px 12px 12px;background:#0d0d0f;box-shadow:inset 0 0 0 3px #3a3b40,0 26px 54px rgba(20,12,6,.26)}
.st-scr{position:absolute;left:24px;top:24px;width:${SW}px;height:${SH}px;overflow:hidden;border-radius:10px;background:#0b0a09;font-family:${SANS}}
.st-scr *{position:absolute;box-sizing:border-box}
.st-scr img{display:block;max-width:none;outline:1px solid transparent}
.st-scr video{object-fit:cover;background:#000}
.st-pg{overflow:hidden;transform-origin:0 0}
.st-ok{border-radius:8px;background:#e9dcc2;color:#191715;font:600 14px/32px ${SANS};text-align:center;white-space:nowrap}
.st-chip{height:28px;padding:0 13px;border-radius:14px;font:500 14px/26px ${SANS};white-space:nowrap;text-align:center}
.st-chip.on{background:#3b3631;color:#fff;font-weight:700;border:1.5px solid #e9dcc2}
.st-chip.off{background:#211e1b;color:#b9b2a6;border:1px solid #3d3934}
.st-ttl{background:#211E1B;color:#ede6d8}
.st-ttl b{left:0;top:0;font:700 16px/22px ${SANS};white-space:nowrap}
.st-ttl i{left:0;top:30px;font:400 13.5px/18px ${SANS};font-style:normal;color:#a39b8f;white-space:nowrap}
.st-fl{border-radius:10px;background:rgba(255,255,255,.22);pointer-events:none}
.st-zagr{background:#141210;color:#8c857b;font:400 13px ${SANS}}
.st-ring{border-radius:12px;box-shadow:0 0 0 3px #e9dcc2,0 0 24px rgba(233,220,194,.5)}
.st-ch{background:#fff;color:#191919;overflow:hidden}
.st-chv{left:44px;right:44px;top:22px;position:absolute}
.st-chv>div{position:relative!important;margin-bottom:22px}
.st-tx{font:400 21px/1.45 ${SANS};color:#191919}
.st-tx.sr{color:#888}
.st-bub{margin-left:auto;width:fit-content;max-width:82%;padding:14px 20px;border-radius:20px;background:#F4F3EE;font:400 21px/1.45 ${SANS};color:#191919}
.st-ins{height:30px;font:400 20.5px/30px ${SANS};color:#888;padding-left:44px;white-space:nowrap}
.st-ins b{position:absolute;left:0;top:1px;width:28px;height:28px;border-radius:6px;background:#111;color:#fff;font:800 13px/28px ${SANS};text-align:center}
.st-ins i{position:absolute;right:0;top:4px;font-style:normal;color:#666;letter-spacing:14px;font-size:18px}
.st-vv{background:#fff;border:1.4px solid #d9d9d9;border-radius:22px}
.st-vv span{left:22px;right:62px;top:18px;font:400 21px/28px ${SANS};color:#191919;white-space:normal}
.st-vv svg{right:20px;bottom:18px;width:26px;height:26px}
.st-car{display:inline-block;position:relative!important;width:2px;height:24px;margin-left:1px;vertical-align:-5px;background:#191919}
.st-pr{background:#fff}
.st-pr .ln{width:1.6px;background:#E6E6E6}
.st-pr .dt{width:11px;height:11px;border-radius:50%;background:#C5785B}
.st-pr .it{font:400 20.6px/28.7px ${SANS};color:#888;width:315px}
.st-pr .it.on{color:#191919}
.st-cur{position:absolute;left:0;top:0;transform-origin:0 0;z-index:90}
.st-cur svg{position:absolute;left:0;top:0}
.st-cur .pl{position:absolute;left:54px;top:62px;height:58px;padding:0 24px;border-radius:29px;background:#2A1D14;color:#F6EEDC;font:500 34px/58px Stolzl,-apple-system,system-ui,sans-serif;white-space:nowrap;box-shadow:0 6px 18px rgba(20,12,6,.3)}
.st-rip{position:absolute;left:0;top:0;width:90px;height:90px;margin:-45px 0 0 -45px;border-radius:50%;border:3px solid rgba(255,255,255,.95);box-shadow:0 0 0 2px rgba(42,29,20,.35);z-index:89;pointer-events:none}
.st-vel{position:absolute;left:0;top:0;width:1080px;height:1920px;background:var(--scena-fon,#F5F5F7);pointer-events:none}
`;

function rilsometStil(host, put, rolik) {
  if (!document.getElementById('st-css')) { const s = document.createElement('style'); s.id = 'st-css'; s.textContent = CSS; document.head.appendChild(s); }
  host.style.position = 'relative'; host.style.overflow = 'hidden';
  const st = document.createElement('div'); st.className = 'st-stage'; host.appendChild(st);
  const estZoom = !!(window.CSS && CSS.supports && CSS.supports('zoom', '0.5'));
  const mash = () => { const k = host.clientWidth / 1080; if (estZoom) st.style.zoom = String(k); else { st.style.transformOrigin = '0 0'; st.style.transform = `scale(${k})`; } };
  new ResizeObserver(mash).observe(host); mash();
  const V = [];
  const el = (tag, cls, css, rod, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (css) e.style.cssText = css; if (html != null) e.innerHTML = html; if (rod) rod.appendChild(e); return e; };
  const img = (src, css, rod) => { const e = el('img', '', css, rod); e.dataset.src = put + 's/' + src; e.alt = ''; return e; };
  const fon = (src, css, rod) => { const e = el('div', '', css, rod); e.dataset.fon = put + 's/' + src; return e; };
  const vid = (src, css, rod) => { const e = el('video', '', css, rod); e.muted = true; e.playsInline = true; e.loop = true; e.preload = 'auto';
    e.setAttribute('muted', ''); e.setAttribute('playsinline', ''); V.push({e, src}); return e; };
  const R = (r) => `left:${r[0]}px;top:${r[1]}px;width:${r[2]}px;height:${r[3]}px`;
  const vremya = (e, a, ot = 0) => { e.dataset.a = a; e.dataset.ot = ot; };

  const nakl = el('div', 'st-nakl', '', st), vin = el('div', 'st-in', '', nakl), world = el('div', 'st-world', '', vin);
  el('div', 'st-shad', '', world); el('div', 'st-base', '', world, '<i></i>');
  const lid = el('div', 'st-lid', '', world), scr = el('div', 'st-scr', '', lid);
  const app = ['app-shir.jpg', 'app-chat.jpg', 'app-progress.jpg'].map((f, i) => img(f, `left:0;top:0;width:${SW}px;height:${SH}px;opacity:${i ? 0 : 1}`, scr));
  // в B и C — одно и то же имя чата (снимок C) в шапке и в «Недавних»
  const shapB = el('div', '', 'left:0;top:0;width:0;height:0;opacity:0', scr);
  fon('app-progress.jpg', `left:${420 * PX}px;top:${56 * PX}px;width:${530 * PX}px;height:${80 * PX}px;background-size:${SW}px ${SH}px;background-position:-${420 * PX}px -${56 * PX}px`, shapB);
  fon('app-progress.jpg', `left:${16 * PX}px;top:${1150 * PX}px;width:${370 * PX}px;height:${64 * PX}px;background-size:${SW}px ${SH}px;background-position:-${16 * PX}px -${1150 * PX}px`, shapB);

  // ── страница A: окно правки во всю ширину ──
  const pA = el('div', 'st-pg', `left:${PA.x}px;top:${PA.y}px;width:1182px;height:791px;transform:scale(${KA})`, scr);
  img('shir-tekst.jpg', 'left:0;top:0;width:1182px;height:791px', pA);
  const imSceny = img('shir-sceny.jpg', 'left:0;top:0;width:1182px;height:791px;opacity:0', pA);
  vid(put + 'v/rolik.mp4', R([245, 56, 333, 592]) + ';border-radius:6px', pA);
  // список «Сцены» поверх — крупный снимок, листается колёсиком; карточки играют от нажатия
  const pan = el('div', '', R([PAN.x, PAN.y, PAN.w, PAN.h]) + ';overflow:hidden;opacity:0', pA), panIn = el('div', '', `left:0;top:0;width:${PAN.w}px;height:${PAN.vys}px`, pan);
  img('shir-panel.jpg', `left:0;top:0;width:${PAN.w}px;height:${PAN.vys}px`, panIn);
  const kartV = KART.map(([x, y, n], i) => { const v = vid(put + 'v/' + n + '.mp4', R([x, y, 146, 259]) + ';border-radius:8px;opacity:0', panIn); vremya(v, T.kart[i]); return v; });
  const kartF = KART.map(([x, y]) => el('div', 'st-fl', R([x, y, 146, 259]) + ';opacity:0', panIn));
  const VSP = [[T.sceny, pA, [1123, 58, 53, 50]]].map(([t, rod, r]) => [t, el('div', 'st-fl', R(r) + ';opacity:0', rod)]);

  // ── страница B: окно правки рядом с чатом (до и после ⟳) ──
  const pB = el('div', 'st-pg', `left:${PB.x}px;top:${PB.y}px;width:566px;height:791px;transform:scale(${KB});opacity:0`, scr);
  const bIn = el('div', '', 'left:0;top:0;width:566px;height:2650px', pB);
  img('uzk-sceny.jpg', 'left:0;top:0;width:566px;height:2650px', bIn);
  vid(put + 'v/rolik.mp4', R([148, 57, 271, 482]) + ';border-radius:6px', bIn);
  const novV = vid(put + 'v/udalit-prilozhenie.mp4', R(NOV) + ';border-radius:10px;opacity:0', bIn); vremya(novV, T.nazhat);
  const ring = el('div', 'st-ring', R(NOV) + ';opacity:0', bIn);
  const bTekst = img('uzk-tekst.jpg', 'left:0;top:0;width:566px;height:791px;opacity:0', pB);
  const bVidT = vid(put + 'v/rolik.mp4', R([148, 57, 271, 482]) + ';border-radius:6px;opacity:0', pB);
  const zagr = el('div', 'st-zagr', 'left:0;top:0;width:566px;height:791px;opacity:0', pB, '<span style="left:30px;top:30px">Загружаю ролик…</span>');
  const flB = el('div', 'st-fl', R([473, 689, 87, 50]) + ';opacity:0', pB);

  // ── чат: просьба печатается в настоящем поле ввода, ответ Claude, задачник «Прогресс» ──
  const ch = el('div', 'st-ch', `left:${CHAT.x}px;top:${CHAT.y}px;width:${CHAT.b - CHAT.x}px;height:${CHAT.niz - CHAT.y}px;opacity:0`, scr);
  const chv = el('div', 'st-chv', '', ch);
  el('div', 'st-ins', '', chv, `<b>DC</b>Desktop Commander · start_process<i>⤢ ⚐ ‹›</i>`);
  el('div', 'st-tx', '', chv, NASTROYKI.ranshe);
  const bub = el('div', 'st-bub', 'opacity:0', chv, NASTROYKI.prosba);
  const otv = el('div', 'st-tx', 'opacity:0', chv, NASTROYKI.otvet);
  const ins = NASTROYKI.instr.map((s) => el('div', 'st-ins', 'opacity:0', chv, `<b>DC</b>${s}<i>⤢ ⚐ ‹›</i>`));
  const got = el('div', 'st-tx', 'opacity:0', chv, '✓ ' + NASTROYKI.gotovo);
  const vv = el('div', 'st-vv', 'opacity:0', scr, '<span></span><svg viewBox="0 0 26 26" fill="none" stroke="#191919" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 5v8a3 3 0 0 1-3 3H6"/><path d="M10 11l-5 5 5 5"/></svg>');
  const vvT = vv.querySelector('span');
  const pr = el('div', 'st-pr', R([PROG.x, PROG.y, PROG.w, PROG.h]) + ';opacity:0', scr);
  const prLn = el('div', 'ln', '', pr), prIt = NASTROYKI.shagi.map((s) => el('div', 'it', '', pr, s)), prDt = el('div', 'dt', '', pr);
  const flS = [[T.chat, [1290, 48, 175, 44]], [T.otpr, [834, 849, 36, 36]], [T.prog, [850, 50, 40, 40]], [T.panel, [1418, 50, 40, 40]], [T.obnov, [1010, 114, 38, 38]]]
    .map(([t, r]) => [t, el('div', 'st-fl', R(r) + ';opacity:0;background:rgba(0,0,0,.08)', scr)]);

  const cur = el('div', 'st-cur', '', vin, '<svg width="64" height="78" viewBox="0 0 30 40"><path d="M3 2 L3 31 L10 24.5 L14.8 35.5 L19.6 33.4 L14.9 22.8 L24 22.8 Z" fill="#2A1D14" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/></svg><div class="pl">Claude</div>');
  const rip = el('div', 'st-rip', 'opacity:0', vin);
  const vel = el('div', 'st-vel', '', st);

  const op = (e, v) => { e.style.opacity = String(q(clamp(v, 0, 1))); e.style.visibility = v <= 0.001 ? 'hidden' : ''; };
  const naW = (p, w) => ({x: p.tx + p.s * w.x, y: p.ty + p.s * w.y});
  const vsp = (e, t, c) => op(e, (1 - Math.abs(t - c) / 0.18) * 1);
  const raskladka = (shir) => { ch.style.width = (shir - CHAT.x) + 'px'; };
  let prRasstavleno = false;
  const prRasst = () => { let y = PROG.verh - PROG.y; prIt.forEach((e) => { e.style.left = (PROG.tekst - PROG.x) + 'px'; e.style.top = y + 'px'; y += e.offsetHeight + 17; });
    const sr = (e) => e.offsetTop + 14; prLn.style.left = (PROG.liniya - PROG.x) + 'px'; prLn.style.top = sr(prIt[0]) - 14 + 'px'; prLn.style.height = (sr(prIt[prIt.length - 1]) - sr(prIt[0]) + 28) + 'px'; prRasstavleno = true; };

  let tSeychas = 0, zamorozka = false, temp = 1;
  const kadr = (t) => {
    tSeychas = t;
    const p = kamera(t); let pp = p;
    const kV = posadka(seg(t, T.vlet[0], T.vlet[1]));
    if (kV > 0) { const w0 = B(NOV[0], NOV[1] - SKR_B), wr = {x: w0.x, y: w0.y, w: NOV[2] * KB, h: NOV[3] * KB};
      const s = Math.max(1080 / wr.w, 1920 / wr.h), qq = {s, tx: 540 - s * (wr.x + wr.w / 2), ty: 960 - s * (wr.y + wr.h / 2), nx: 0, ny: 0, nz: 0}; pp = mixP(p, qq, kV); }
    world.style.transform = `translate(${q(pp.tx)}px,${q(pp.ty)}px) scale(${Math.round(pp.s * 1e5) / 1e5})`;
    const nx = pp.nx || 0, ny = pp.ny || 0, nz = pp.nz || 0;
    if (Math.abs(nx) + Math.abs(ny) + Math.abs(nz) < 0.01) nakl.style.transform = '';
    else { nakl.style.transformOrigin = '800px 1220px'; nakl.style.transform = `perspective(1700px) rotateX(${q(nx)}deg) rotateY(${q(ny)}deg) rotateZ(${q(nz)}deg)`;
      // наклон меняется каждый кадр — слой встаёт на место заново и рисуется во всю резкость (как в первой анимации)
      const rod = nakl.parentNode, sled = nakl.nextSibling; if (rod) { rod.removeChild(nakl); rod.insertBefore(nakl, sled); } }

    // раскладка приложения: A (окно во всю ширину) → B (чат + окно) → C (чат + «Прогресс») → B
    const kB = seg(t, T.chat, T.chat + 0.25), kC = seg(t, T.prog, T.prog + 0.2) * (1 - seg(t, T.panel, T.panel + 0.2));
    op(app[0], 1); op(app[1], kB * (1 - kC)); op(app[2], kC); op(shapB, kB);
    op(pA, 1 - kB); op(pB, kB * (1 - kC));
    raskladka(kC > 0.5 ? CHAT.c : CHAT.b); op(ch, kB);
    // окно A: «Сцены» → список; колёсико; карточки играют от нажатия
    op(imSceny, seg(t, T.sceny + 0.03, T.sceny + 0.12)); op(pan, seg(t, T.sceny + 0.03, T.sceny + 0.12));
    const skr = eio(seg(t, T.skr[0][0], T.skr[0][1])) * RYAD + eio(seg(t, T.skr[1][0], T.skr[1][1])) * RYAD;
    panIn.style.transform = `translateY(${q(-skr)}px)`;
    kartV.forEach((v, i) => op(v, seg(t, T.kart[i] + 0.04, T.kart[i] + 0.14))); kartF.forEach((e, i) => vsp(e, t, T.kart[i]));
    VSP.forEach(([c, e]) => vsp(e, t, c)); flS.forEach(([c, e]) => vsp(e, t, c));
    // окно B: после ⟳ — загрузка, вкладка «Текст», «Сцены», прокрутка, новая карточка
    const posleObn = t >= T.obnov + 0.04;
    op(zagr, posleObn ? 1 - seg(t, T.zagr[1] - 0.1, T.zagr[1]) : 0);
    const tekst = posleObn && t < T.scenyB + 0.04; op(bTekst, tekst ? 1 : 0); op(bVidT, tekst && t > T.zagr[1] ? 1 : 0);
    vsp(flB, t, T.scenyB);
    const sB = eio(seg(t, T.skrB[0], T.skrB[1])) * SKR_B; bIn.style.transform = `translateY(${q(-sB)}px)`;
    op(ring, seg(t, T.navod, T.navod + 0.2)); op(novV, seg(t, T.nazhat + 0.04, T.nazhat + 0.14));
    // поле ввода: нажали — палочка; печатается; ↵ — уходит в чат пузырём
    const vvW = (kC > 0.5 ? VVOD.c : VVOD.b) - VVOD.x;
    const n = Math.round(NASTROYKI.prosba.length * seg(t, T.pech[0], T.pech[1]));
    const fokus = t >= T.pole + 0.03 && t < T.otpr + 0.04, karetka = fokus && (Math.floor(t * 2.4) % 2 === 0 || (t > T.pech[0] && t < T.pech[1]));
    vvT.innerHTML = (t < T.otpr + 0.04 ? NASTROYKI.prosba.slice(0, n) : '') + (karetka ? '<i class="st-car"></i>' : '');
    vv.style.width = vvW + 'px'; const hT = Math.max(VVOD.h, vvT.offsetHeight + 37); vv.style.height = hT + 'px';
    vv.style.left = VVOD.x + 'px'; vv.style.top = (VVOD.niz - hT) + 'px'; op(vv, kB);
    vv.style.borderColor = fokus ? '#bdbdbd' : '#d9d9d9';
    const bU = eo(seg(t, T.otpr + 0.04, T.otpr + 0.34)); op(bub, bU); bub.style.transform = `translateY(${q(18 * (1 - bU))}px)`;
    op(otv, seg(t, T.otvet, T.otvet + 0.25)); ins.forEach((e, i) => op(e, seg(t, T.instr[i], T.instr[i] + 0.2)));
    op(got, seg(t, T.gotov, T.gotov + 0.25));
    // чат сдвигается вверх, когда сообщений больше, чем помещается над полем
    const vys = chv.offsetHeight + 22, mesto = (VVOD.niz - hT - 14) - CHAT.y; chv.style.transform = `translateY(${q(Math.min(0, mesto - vys))}px)`;
    // задачник «Прогресс»
    op(pr, kC); if (kC > 0 && !prRasstavleno) prRasst();
    const sh = clamp(Math.floor((t - T.shag0) / T.shagD), -1, prIt.length);
    prIt.forEach((e, i) => e.classList.toggle('on', i === sh));
    if (sh >= 0 && sh < prIt.length) { prDt.style.left = (PROG.liniya - PROG.x - 4.7) + 'px'; prDt.style.top = (prIt[sh].offsetTop + 9) + 'px'; op(prDt, 1); } else op(prDt, 0);
    // курсор и нажатие
    const k = kursor(t), c = naW(pp, k);
    cur.style.transform = `translate(${q(c.x)}px,${q(c.y)}px) scale(${q(0.9 * (1 - 0.1 * k.press))})`; op(cur, k.op);
    let rk = -1; KLIKI.forEach((x) => { if (t >= x && t < x + 0.45) rk = x; });
    if (rk >= 0) { const u = (t - rk) / 0.45; rip.style.transform = `translate(${q(c.x)}px,${q(c.y)}px) scale(${q(0.3 + 0.9 * eo(u))})`; op(rip, (1 - u) * 0.9 * k.op); } else op(rip, 0);
    op(vel, Math.max(1 - seg(t, 0, 0.35), seg(t, T.konec, NASTROYKI.dlina)));
    // видео: играют, когда их видно; со своей секунды — с начала файла
    V.forEach(({e}) => { const vid = e.style.opacity !== '0' && e.style.visibility !== 'hidden';
      const pr_ = temp; if (Math.abs(e.playbackRate - pr_) > 0.01) e.playbackRate = pr_;
      if (e.dataset.a != null && vid && e.readyState > 0) { const d = e.duration || 99, w = ((t - +e.dataset.a) + +e.dataset.ot) % d; if (Math.abs(e.currentTime - w) > 0.3) e.currentTime = Math.max(0, w); }
      if (zamorozka) { if (!e.paused) e.pause(); return; }
      if (vid && e.paused) e.play().catch(() => {}); if (!vid && !e.paused) e.pause(); });
  };
  let gruzim = false;
  // загрузка снимков и видео — в свободную минуту браузера, а не посреди кадра листания (иначе соседний блок на миг подтормаживает);
  // картинки распаковываются в фоне
  const zagruzitSrazu = () => { st.querySelectorAll('img[data-src]').forEach((e) => { e.decoding = 'async'; e.src = e.dataset.src; });
    st.querySelectorAll('[data-fon]').forEach((e) => { e.style.backgroundImage = `url(${e.dataset.fon})`; }); V.forEach(({e, src}) => { e.src = src; }); };
  const zagruzit = () => { if (gruzim) return; gruzim = true; if (window.requestIdleCallback) requestIdleCallback(zagruzitSrazu, {timeout: 1200}); else setTimeout(zagruzitSrazu, 60); };
  const adres = new URLSearchParams(location.search), stop = adres.get('st');
  let t0 = null, igraet = false, raf = 0, nTemp = 0;
  const tik = (now) => { raf = 0; if (!igraet) return;
    if (nTemp-- <= 0) { nTemp = 10; temp = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sv-temp')) || 1; }
    const dt = t0 == null ? 0 : Math.min(0.1, (now - t0) / 1000); t0 = now;
    kadr((tSeychas + dt * temp) % NASTROYKI.dlina); raf = requestAnimationFrame(tik); };
  const pusk = () => { if (igraet) return; igraet = true; t0 = null; raf = requestAnimationFrame(tik); };
  const stoy = () => { igraet = false; V.forEach(({e}) => e.pause()); };
  if (stop != null) { zamorozka = true; zagruzit(); setTimeout(() => kadr(+stop), 600); setTimeout(() => kadr(+stop), 2500); }
  else {
    // заранее (за экран до блока) — только грузим снимки и видео; играет — только когда блок на экране хотя бы на четверть;
    // ушёл с экрана совсем и вернулся — с начала (слово владельца 08.12: каждая анимация начинается, когда до неё дошёл)
    new IntersectionObserver((zz) => { if (zz.some((x) => x.isIntersecting)) zagruzit(); }, {rootMargin: '100% 0px'}).observe(host);
    let snachala = true;
    new IntersectionObserver((zz) => zz.forEach((x) => {
      if (x.intersectionRatio >= 0.25) { zagruzit(); if (snachala) { snachala = false; tSeychas = 0; kadr(0); } pusk(); }
      else if (!x.isIntersecting) { stoy(); snachala = true; } else stoy(); }), {threshold: [0, 0.25]}).observe(host); }
  kadr(0);
  window.__STIL = {kadr: (t) => { zamorozka = true; stoy(); kadr(t); }, igrat: () => { zamorozka = false; tSeychas = 0; t0 = null; pusk(); }, T};
}
window.rilsometStil = rilsometStil;
})();
