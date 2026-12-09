// Анимация блока «Reels не залетел? Да и хрен с ним / Ты всё равно потратил 0 минут» (слово владельца 09.12 13:07, вид — 13:46).
// «Листаю — и не жалко»: его профиль в Инстаграме на iPhone (вкладка Reels), лента листается рывками. На каждой остановке все
// плитки на экране переворачиваются на «0 минут» (оборот — затемнённая обложка, приём сцены «На каждый — 0 минут»), двумя
// способами по очереди: волной по ряду — и подлётом: камера приближается, одна плитка взлетает к ней, переворачивается и встаёт
// на место, следом волной переворачиваются остальные. К концу все плитки — «0 минут», камера отъезжает на весь телефон.
// Вид — настоящие снимки его профиля: плитки — куски снимков, шапка и нижняя панель — с тех же снимков.
// Резкость и ровные края — как в прошлых анимациях сайта: слой наклона каждый кадр встаёт на место заново и рисуется во всю
// резкость, у корпуса и картинок — прозрачная обводка (края без лесенки), без наклона — без 3D-слоя вовсе.
// Ручки — переменные --zl-* в :root сайта (подбираются в образце). Кадр 1080 × (1080·--zl-kadr/100) зависит только от секунды t;
// видна верхняя часть кадра высотой --zl-vys (низ обрезан).
(function () {
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => (b <= a ? (t >= b ? 1 : 0) : clamp((t - a) / (b - a), 0, 1));
const lerp = (a, b, k) => a + (b - a) * k;
const eio = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const eo = (k) => 1 - Math.pow(1 - k, 3);
const eoBack = (k, s = 1.25) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2));
const q = (v) => Math.round(v * 1000) / 1000 || 0;

// ── экран телефона в точках снимка (снимки 1206 × 2622) ──
const SW = 1206, SH = 2622, SHAPKA = 468, PANEL = {x: 66, y: 2374, w: 1074, h: 184};
const KOL = [0, 403, 806], TW = 400, TH = 711, RYAD = 714;
const KORP = 34, R_EKR = 168, ZAHOD = 8;
const VIDNO_C = (SHAPKA + PANEL.y) / 2;                  // середина видимой части ленты (между шапкой и панелью)
// его ролики по кругу: в любых трёх рядах подряд повторов нет
const PLITKI = ['b02', 'a10', 'b01', 'b10', 'a11', 'a02', 'b00', 'b11', 'a12', 'b12', 'a01'];
const RYADOV = 12;
const RYVOK = 0.55, RYVOK_KON = 0.65;                   // длительность рывка ленты, последнего — чуть дольше
const VOLNA_SHAG = 0.07;                                 // шаг волны между соседними плитками
const PODLET = {vzlet: 0.45, perev: 0.35, posadka: [1.0, 1.45]};
PODLET.kamStoit = PODLET.posadka[1] + 0.2;               // камера стоит, пока плитка не села, — иначе её наклон уводит плитку вбок
PODLET.kamNazad = PODLET.kamStoit + 0.6;
PODLET.volna = PODLET.posadka[1] + 0.2;                  // соседние — только когда плитка перевернулась и встала на место (и присела)

const STIL = `
.zl-sc{position:absolute;left:0;top:0;width:1080px;transform-origin:0 0;overflow:hidden}
.zl-nakl,.zl-w{position:absolute;left:0;top:0}
.zl-nakl{width:1080px;height:100%}
.zl-w{transform-origin:0 0}
.zl-ten-tel{position:absolute;left:${-KORP - 320}px;top:${-KORP - 320}px;width:${SW + 2 * KORP + 640}px;height:${SH + 2 * KORP + 640}px;max-width:none;display:block;pointer-events:none}
.zl-ten-pl{position:absolute;left:-170px;top:-170px;width:${TW + 340}px;height:${TH + 340}px;max-width:none;display:block;pointer-events:none;transform-origin:50% 50%}
.zl-tel{position:absolute;left:${-KORP}px;top:${-KORP}px;width:${SW + 2 * KORP}px;height:${SH + 2 * KORP}px;border-radius:${R_EKR + KORP}px;
 background:var(--zl-telo,#1F1B18);outline:1px solid transparent;box-shadow:inset 0 0 0 5px #3a3b40}
.zl-ekr{position:absolute;left:${KORP}px;top:${KORP}px;width:${SW}px;height:${SH}px;border-radius:${R_EKR}px;overflow:hidden;background:#0c0c0c;isolation:isolate;outline:1px solid transparent}
.zl-ostrov{position:absolute;left:${(SW - 354) / 2}px;top:36px;width:354px;height:104px;border-radius:52px;background:#000;z-index:5}
.zl-shapka{position:absolute;left:0;top:0;width:${SW}px;height:${SHAPKA}px;z-index:3;display:block;outline:1px solid transparent}
.zl-panel{position:absolute;left:${PANEL.x}px;top:${PANEL.y}px;width:${PANEL.w}px;height:${PANEL.h}px;border-radius:${PANEL.h / 2}px;overflow:hidden;z-index:3;
 background:rgba(255,255,255,.86);box-shadow:0 10px 36px rgba(0,0,0,.16)}
.zl-panel img{position:absolute;inset:0;width:100%;height:100%;display:block}
/* щели между плитками — тёмные всегда (как тёмная тема Инстаграма): за плиткой в перевороте ничего белого не мелькает */
.zl-lenta{position:absolute;left:0;top:0;width:${SW}px;height:${RYADOV * RYAD}px;background:#0c0c0c}
.zl-c{position:absolute;width:${TW}px;height:${TH}px}
.zl-c.kray .zl-f img,.zl-c.kray .zl-b img{width:100%;height:100%;object-fit:cover}
.zl-yama{position:absolute;inset:0;background:transparent;visibility:hidden}
.zl-in{position:absolute;inset:0;transform-origin:50% 50%}
.zl-f,.zl-b{position:absolute;inset:0;overflow:hidden}
.zl-f img,.zl-b img{position:absolute;left:0;top:0;width:${TW}px;height:${TH}px;display:block;max-width:none;outline:1px solid transparent}
.zl-b{visibility:hidden}
.zl-b i{position:absolute;inset:0;background:#000}
.zl-b span{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;color:#fff;white-space:nowrap;
 font-family:Stolzl,-apple-system,system-ui,sans-serif;font-weight:500;letter-spacing:-.02em;-webkit-font-smoothing:antialiased;text-shadow:0 1px 3px rgba(0,0,0,.3)}
.zl-let{position:absolute;width:${TW}px;height:${TH}px;display:none;z-index:4;outline:1px solid transparent}
.zl-let .zl-in{border-radius:8px;overflow:hidden}
.zl-let .zl-ten-pl{opacity:0}
`;

function rilsometZaletel(box, baza) {
	if (!box || box.__zl) return; box.__zl = 1;
	if (!document.getElementById('zl-stil')) { const s = document.createElement('style'); s.id = 'zl-stil'; s.textContent = STIL; document.head.appendChild(s); }
	const img = (n) => `<img src="${baza}s/${n}.jpg" alt="" draggable="false">`;
	const plitka = (n) => `<div class="zl-in"><div class="zl-f">${img(n)}</div><div class="zl-b">${img(n)}<i></i><span>0 минут</span></div></div>`;
	let lenta = '';
	for (let r = 0; r < RYADOV; r++) for (let c = 0; c < 3; c++) { const n = PLITKI[(r * 3 + c) % PLITKI.length];
		// крайние плитки заходят под рамку телефона на ZAHOD: их край не ложится на границу экрана — без светлого ободка
		const st = c === 0 ? `left:${-ZAHOD}px;width:${TW + ZAHOD}px` : c === 2 ? `left:${KOL[c]}px;width:${TW + ZAHOD}px` : `left:${KOL[c]}px`;
		lenta += `<div class="zl-c${c !== 1 ? ' kray' : ''}" data-n="${n}" style="${st};top:${r * RYAD}px"><div class="zl-yama"></div>${plitka(n)}</div>`; }
	box.innerHTML = `<div class="zl-sc"><div class="zl-nakl"><div class="zl-w">`
		+ `<img class="zl-ten-tel" src="${baza}s/ten-tel.png" alt="" draggable="false"><div class="zl-tel"><div class="zl-ekr"><div class="zl-ostrov"></div><img class="zl-shapka" src="${baza}s/shapka.jpg" alt="" draggable="false">`
		+ `<div class="zl-lenta">${lenta}</div>`
		+ `<div class="zl-panel"><img src="${baza}s/panel-ikonki.png" alt="" draggable="false"></div></div></div>`
		+ `<div class="zl-let"><img class="zl-ten-pl" src="${baza}s/ten-plitka.png" alt="" draggable="false">${plitka('a10')}</div></div></div></div>`;
	const $ = (s) => box.querySelector(s);
	const sc = $('.zl-sc'), w = $('.zl-w'), tel = $('.zl-tel'), tenTel = $('.zl-ten-tel'), lentaEl = $('.zl-lenta'), let_ = $('.zl-let'), tenPl = let_.querySelector('.zl-ten-pl');
	let nakl = $('.zl-nakl');
	const C = [...lentaEl.children].map((e, i) => ({e, i, n: e.dataset.n, r: Math.floor(i / 3), k: i % 3, in: e.querySelector('.zl-in'), f: e.querySelector('.zl-f'),
		b: e.querySelector('.zl-b'), sl: e.querySelector('.zl-b i'), sp: e.querySelector('.zl-b span'), y: e.querySelector('.zl-yama'),
		x0: KOL[i % 3], y0: Math.floor(i / 3) * RYAD, g: -1, skr: null, vid: null}));
	const L = {e: let_, in: let_.querySelector('.zl-in'), f: let_.querySelector('.zl-f'), b: let_.querySelector('.zl-b'), sl: let_.querySelector('.zl-b i'), sp: let_.querySelector('.zl-b span'), n: 'a10'};

	// ── ручки ──
	const R = {};
	const chislo = (cs, v, d) => { const x = parseFloat(cs.getPropertyValue(v)); return Number.isFinite(x) ? x : d; };
	let klR = '';
	const ruchki = () => { const cs = getComputedStyle(document.documentElement);
		R.temp = clamp(chislo(cs, '--zl-temp', 1.25), 0.1, 3); R.shir = chislo(cs, '--zl-shir', 700); R.naklon = chislo(cs, '--zl-naklon', 1);
		R.blizko = chislo(cs, '--zl-blizko', 1.45); R.podlet = chislo(cs, '--zl-podlet', 1.6); R.perev = chislo(cs, '--zl-perevorot', 0.45);
		R.temno = chislo(cs, '--zl-temno', 0.62); R.tekst = chislo(cs, '--zl-tekst0', 66); R.pauza = chislo(cs, '--zl-pauza', 1.4);
		R.ten = chislo(cs, '--zl-ten', 0.28); R.ryvok = chislo(cs, '--zl-ryvok', 1.6); R.stop = chislo(cs, '--zl-stop', 0.75);
		R.kadr = chislo(cs, '--zl-kadr', 150); R.vys = chislo(cs, '--zl-vys', 128); R.sdvig = chislo(cs, '--zl-sdvig', 0); R.ostanovok = Math.round(clamp(chislo(cs, '--zl-ostanovok', 4), 2, 6));
		const kl = JSON.stringify(R); if (kl !== klR) { klR = kl; plan = sostavit(); [...C, L].forEach((c) => { c.sl.style.opacity = R.temno; c.sp.style.fontSize = R.tekst + 'px'; }); } };

	// ── камера: точка экрана (x, y) — в середине кадра, масштаб s, наклон rx/ry/rz ──
	const FW = 1080;
	const s0 = () => R.shir / SW;
	const kam = (x, y, z, rx, ry, rz) => ({x, y, s: s0() * z, rx: rx * R.naklon, ry: ry * R.naklon, rz: rz * R.naklon});
	// kamV — точка экрана (x, y) встаёт в середину видимой части кадра (кадр обрезан снизу: видно --zl-vys из --zl-kadr)
	const kamV = (x, y, z, rx, ry, rz) => { const sz = s0() * z, d = (FW * R.vys / 100 / 2 - FW * R.kadr / 100 / 2 - R.sdvig) / sz;
		return {x, y: y - d, s: sz, rx: rx * R.naklon, ry: ry * R.naklon, rz: rz * R.naklon}; };
	const mixK = (a, b, k) => ({x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), s: a.s * Math.pow(b.s / a.s, k), rx: lerp(a.rx, b.rx, k), ry: lerp(a.ry, b.ry, k), rz: lerp(a.rz, b.rz, k)});
	const poDorozhke = (dor, t) => { if (t <= dor[0][0]) return dor[0][1];
		for (let i = 1; i < dor.length; i++) if (t <= dor[i][0]) return mixK(dor[i - 1][1], dor[i][1], eio(seg(t, dor[i - 1][0], dor[i][0])));
		return dor[dor.length - 1][1]; };

	// ── план: остановки ленты; на каждой — переворот всех плиток на экране, способы по очереди: волна → подлёт → волна → …;
	//    последняя остановка — всегда подлёт, после неё камера отъезжает на весь телефон ──
	let plan = null;
	const sostavit = () => {
		const N = R.ostanovok, Ys = [], vidy = [];
		// середина видимой части ленты — сюда встаёт плитка, которая подлетает к камере
		const CY = VIDNO_C + 40;
		const srednie = C.filter((c) => c.k === 1);
		for (let k = 0; k < N; k++) { vidy.push((N - 1 - k) % 2 ? 'volna' : 'podlet');
			const nado = k ? Ys[k - 1] + R.ryvok * RYAD : 0;
			if (vidy[k] !== 'podlet') { Ys.push(nado); continue; }
			// остановка с подлётом: лента доезжает так, чтобы плитка среднего столбца встала ровно по центру
			const mozhno = srednie.map((c) => SHAPKA + c.y0 + TH / 2 - CY).filter((Y) => Y >= (k ? Ys[k - 1] + 0.55 * RYAD : 0));
			Ys.push(mozhno.reduce((b, Y) => (Math.abs(Y - nado) < Math.abs(b - nado) ? Y : b), mozhno[0])); }
		const start = {}, vzlety = [], dor = [], rvy = [];
		const KB = kamV(SW / 2, CY, R.blizko * 0.92, 12, -10, -2);
		const KK = kam(SW / 2, SH / 2, 0.98, 4, 6, 0.8);
		let t = 0.35; dor.push([0, KB]);
		const naEkrane = (Y) => C.filter((c) => { const y = SHAPKA + c.y0 - Y; return y + TH > SHAPKA - TH * 0.4 && y < SH; });
		const volna = (spisok, a) => { spisok.sort((x, y) => x.r - y.r || x.k - y.k).forEach((c, i) => { start[c.i] = a + i * VOLNA_SHAG; });
			return spisok.length ? a + (spisok.length - 1) * VOLNA_SHAG + R.perev : a; };
		let podletN = 0;
		for (let k = 0; k < N; k++) {
			if (k > 0) { const d = k === N - 1 ? RYVOK_KON : RYVOK; rvy.push([t, t + d, Ys[k - 1], Ys[k]]); t += d; }
			const novye = naEkrane(Ys[k]).filter((c) => start[c.i] == null);
			// волна — только верхняя часть ленты, до середины: плитка, которая подлетит на следующей остановке, ещё целая
			if (vidy[k] === 'volna') { const kon = volna(novye.filter((c) => SHAPKA + c.y0 + TH / 2 - Ys[k] <= CY + TH / 2), t + 0.05); dor.push([t, KB], [Math.max(kon, t + R.stop), KB]); t = Math.max(kon, t + R.stop); continue; }
			// подлёт: плитка ближе всех к середине экрана (средний ряд — средний столбец), камера к ней, взлёт, переворот, посадка
			const yc = (c) => SHAPKA + c.y0 + TH / 2 - Ys[k];
			const cel = C.filter((c) => c.k === 1).sort((x, y) => Math.abs(yc(x) - CY) - Math.abs(yc(y) - CY))[0];
			if (start[cel.i] == null || start[cel.i] > t) start[cel.i] = t + PODLET.perev;
			const zn = podletN++ % 2 ? 1 : -1;
			// подлёт: камера только приближается — тот же наклон, та же точка (плитка), поэтому плитка весь путь стоит ровно на своём месте
			const KP = kamV(SW / 2, yc(cel), R.blizko * 1.15, 12, -10, -2);
			vzlety.push({c: cel, a: t, Y: Ys[k], zn});
			const kon = volna(novye.filter((c) => c !== cel && start[c.i] == null), t + PODLET.volna);
			const posle = k === N - 1 ? KK : KB;
			dor.push([t, KB], [t + PODLET.vzlet, KP], [t + PODLET.kamStoit, KP], [t + PODLET.kamNazad, posle]);
			t = Math.max(kon, t + PODLET.kamNazad);
		}
		const vse = t, nazad = vse + R.pauza;
		dor.push([vse, KK], [nazad, kam(SW / 2, SH / 2, 1.01, 3, 5, 0.6)], [nazad + 0.8, KB]);
		return {Ys, rvy, start, vzlety, dor, vse, nazad, dlina: nazad + 0.85}; };

	// ── плитка: угол переворота g (0…180); поворот плоский — ширина по косинусу угла, лёгкий перекос даёт глубину ──
	const perevorot = (c, g, m = 1) => { const r = g * Math.PI / 180;
		c.in.style.transform = `skewY(${q(9 * Math.sin(r) * Math.sign(Math.cos(r) || 1))}deg) scale(${q(Math.max(0.002, Math.abs(Math.cos(r))) * m)},${q(m)})`;
		const zad = g >= 90; c.f.style.visibility = zad ? 'hidden' : 'visible'; c.b.style.visibility = zad ? 'visible' : 'hidden'; };
	const yacheyka = (c, g, skryta, m = 1) => { const kl = g + '|' + m; if (c.g !== kl) { perevorot(c, g, m); c.g = kl; }
		if (c.skr !== skryta) { c.in.style.opacity = skryta ? 0 : 1; c.y.style.visibility = skryta ? 'visible' : 'hidden'; c.skr = skryta; } };
	// летящая плитка: фото подставляется заранее — для ближайшего подлёта, пока плитка ещё лежит в ленте (без пустого кадра на взлёте)
	const zaranee = (c) => { if (c && L.n !== c.n) { L.n = c.n; L.in.querySelectorAll('img').forEach((im) => { im.src = `${baza}s/${c.n}.jpg`; }); } };
	const vzlet = (c, g, k, tx, ty, rz, sdvig) => {
		zaranee(c);
		// экран телефона начинается в точке 0 слоя камеры (корпус — вокруг него), поэтому летящая плитка стоит ровно поверх своей ячейки
		const x = c.x0, y = c.y0 + sdvig, cx = x + TW / 2, cy = y + TH / 2;
		const dx = (tx - cx) * k * 0.42, dy = (ty - cy) * k * 0.42, m = 1 + (R.podlet - 1) * k;
		L.e.style.left = x + 'px'; L.e.style.top = y + 'px'; L.e.style.display = 'block';
		L.e.style.transform = `translate(${q(dx)}px,${q(dy)}px) rotate(${q(rz * k)}deg) scale(${q(m)})`;
		perevorot(L, g);
		// тень поворачивается вместе с плиткой (та же ширина и перекос) — за узкой плиткой в перевороте виден интерфейс, а не тень
		tenPl.style.opacity = q(k * Math.max(0, Math.abs(Math.cos(g * Math.PI / 180))));
		tenPl.style.transform = `translateY(${q(30 * k)}px) ${L.in.style.transform} scale(${q(1 + 0.06 * k)})`; };

	// ── кадр ──
	let predK = null, rastr = null, gotovoPred = -1;
	const kadr = (t) => {
		const P = plan;
		// лента: рывок — быстро и с торможением, как пальцем; в конце — обратно наверх
		let Y = P.Ys[0], tolchok = 0;
		P.rvy.forEach(([a, b, y0, y1]) => { if (t >= a) { const u = seg(t, a, b); Y = lerp(y0, y1, eo(u)); tolchok = u < 1 ? Math.sin(Math.PI * Math.min(1, u * 1.6)) : 0; } });
		const nazad = seg(t, P.nazad, P.nazad + 0.75); if (nazad > 0) Y = lerp(P.Ys[P.Ys.length - 1], P.Ys[0], eio(nazad));
		const sdvig = SHAPKA - Y;
		lentaEl.style.transform = `translateY(${q(sdvig)}px)`;

		let K = poDorozhke(P.dor, t);
		if (tolchok) K = {...K, rx: K.rx + 3.5 * tolchok * R.naklon, rz: K.rz - 0.8 * tolchok * R.naklon};
		// плитки: угол — по плану; обратный ход — все встают лицом
		const ugol = (c) => { const a = P.start[c.i]; let g = a == null ? 0 : 180 * eoBack(seg(t, a, a + R.perev));
			if (nazad > 0) g = Math.min(g, 180 * (1 - eio(seg(nazad, 0, 0.55)))); return g; };
		// перевороты закончились (волна целиком) — один раз перерисовать во всю резкость
		const starty = Object.values(P.start), gotovo = starty.filter((a) => t >= a + R.perev).length, idut = starty.some((a) => t >= a && t < a + R.perev);
		zaranee((P.vzlety.find((v) => t < v.a + PODLET.posadka[1]) || P.vzlety[0]).c);
		let letit = null;
		P.vzlety.forEach((v) => { const u = t - v.a; const k = eio(seg(u, 0, PODLET.vzlet)) * (1 - eio(seg(u, PODLET.posadka[0], PODLET.posadka[1])));
			if (k > 0.0005) letit = {v, k}; });
		C.forEach((c) => { const y = sdvig + c.y0; const vid = !(y + TH < 0 || y > SH);
			if (c.vid !== vid) { c.e.style.display = vid ? '' : 'none'; c.vid = vid; }
			if (!vid) return;
			const g = ugol(c);
			if (letit && letit.v.c === c) { vzlet(c, g, letit.k, c.x0 + TW / 2, sdvig + c.y0 + TH / 2, 4 * letit.v.zn * (t - letit.v.a < PODLET.posadka[0] ? 1 : letit.k), sdvig); yacheyka(c, g, true); return; }
			// посадка: плитка чуть приседает на месте
			const v = P.vzlety.find((x) => x.c === c), m = v ? 1 - 0.035 * Math.sin(Math.PI * seg(t - v.a, PODLET.posadka[1] - 0.05, PODLET.posadka[1] + 0.2)) : 1;
			yacheyka(c, Math.round(g * 100) / 100, false, Math.round(m * 1000) / 1000); });
		if (!letit) L.e.style.display = 'none';
		// кадр и камера
		const shir = box.clientWidth || 360, FH = FW * R.kadr / 100;
		sc.style.transform = `scale(${shir / FW})`; sc.style.height = FH + 'px';
		w.style.transform = `translate(${q(FW / 2 - K.x * K.s)}px,${q(FH / 2 + R.sdvig - K.y * K.s)}px) scale(${Math.round(K.s * 1e5) / 1e5})`;
		if (Math.abs(K.rx) + Math.abs(K.ry) + Math.abs(K.rz) < 0.01) nakl.style.transform = '';
		else { nakl.style.transformOrigin = `${FW / 2}px ${q(FH / 2 + R.sdvig)}px`;
			nakl.style.transform = `perspective(2400px) rotateX(${q(K.rx)}deg) rotateY(${q(K.ry)}deg) rotateZ(${q(K.rz)}deg)`;
			// слой наклона встаёт на место заново и рисуется во всю резкость (как в прошлых анимациях) — но не каждый кадр, а когда
			// камера заметно сменила приближение или наклон, и ещё раз, когда остановилась: резко всегда, а работы браузеру мало
			const stoit = predK && Math.abs(K.s - predK.s) < 1e-4 && Math.abs(K.rx - predK.rx) + Math.abs(K.ry - predK.ry) + Math.abs(K.rz - predK.rz) < 0.01;
			const daleko = !rastr || Math.abs(K.s / rastr.s - 1) > 0.04 || Math.abs(K.rx - rastr.rx) + Math.abs(K.ry - rastr.ry) + Math.abs(K.rz - rastr.rz) > 2;
			const sdelan = rastr && Math.abs(K.s - rastr.s) < 1e-4 && Math.abs(K.rx - rastr.rx) + Math.abs(K.ry - rastr.ry) + Math.abs(K.rz - rastr.rz) < 0.01;
			if (daleko || (stoit && !sdelan) || (!idut && gotovo !== gotovoPred)) { const rod = nakl.parentNode, sled = nakl.nextSibling; if (rod) { rod.removeChild(nakl); rod.insertBefore(nakl, sled); } rastr = K; } }
		predK = K; if (!idut) gotovoPred = gotovo;
		const tt = q(R.ten / 0.28); if (tenTel.__o !== tt) { tenTel.style.opacity = tt; tenTel.__o = tt; }
	};

	// ── ход: играет, пока блок на экране; ушёл и вернулся — сначала; t в секундах сцены (скорость — множитель) ──
	let t = 0, pred = 0, idet = false, zamer = 0;
	const api = {snova: () => { t = 0; }, stop: null};
	window.__ZL = api;
	const shag = (ms) => { if (!idet) return;
		const dt = pred ? Math.min(0.06, (ms - pred) / 1000) : 0; pred = ms;
		if (ms - zamer > 250) { ruchki(); zamer = ms; }
		if (api.stop != null) t = Math.min(api.stop, plan.dlina); else { t += dt * R.temp; if (t > plan.dlina) t = 0; }
		kadr(t); requestAnimationFrame(shag); };
	const pusk = () => { if (idet) return; idet = true; pred = 0; requestAnimationFrame(shag); };
	ruchki(); kadr(0);
	api.dlina = () => plan.dlina;
	if (matchMedia('(prefers-reduced-motion: reduce)').matches) { kadr(plan.vse + 0.3); return; }
	const io = new IntersectionObserver((z) => z.forEach((e) => { if (e.isIntersecting) { t = 0; pusk(); } else idet = false; }), {threshold: 0.15});
	io.observe(box);
}

// ── текст блока: каждое слово — своим цветом. Цвета слов — строка --zl-slova («2 2 2 1 1 …», номер цвета --zl-c1…--zl-c4 по порядку
//    слов); переносы строк — как в тексте. Подобранная строка из образца переносится в :root ──
function rilsometZaletelTekst(h) {
	if (!h) return;
	let posl = '';
	const slova = () => { const cs = getComputedStyle(document.documentElement); return (cs.getPropertyValue('--zl-slova') || '').replace(/["']/g, '').trim().split(/\s+/).filter(Boolean); };
	const razlozhit = () => {
		if (h.isContentEditable && document.activeElement === h) return;
		const tekst = h.innerHTML.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
		const cv = slova(); let n = 0;
		// число и слово за ним («0 минут») — всегда на одной строке
		const html = tekst.split('\n').map((s) => { const sl = s.trim().split(/\s+/).filter(Boolean).map((x) => `<span class="zl-s zl-c${clamp(parseInt(cv[n++], 10) || 1, 1, 4)}">${x.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>`);
			const sk = s.trim().split(/\s+/).filter(Boolean), out = [];
			for (let i = 0; i < sl.length; i++) { if (/^\d+$/.test(sk[i]) && i + 1 < sl.length) { out.push(`<span class="zl-vm">${sl[i]} ${sl[i + 1]}</span>`); i++; } else out.push(sl[i]); }
			return out.join(' '); }).join('<br>');
		const kl = html; if (kl !== posl || h.innerHTML !== html) { posl = kl; if (h.innerHTML !== html) h.innerHTML = html; }
		h.dataset.slov = n; };
	window.__ZL_SLOVA = () => [...h.querySelectorAll('.zl-s')].map((s) => s.textContent);
	if (!document.getElementById('zl-vm')) { const st = document.createElement('style'); st.id = 'zl-vm'; st.textContent = '.zl-vm{white-space:nowrap}'; document.head.appendChild(st); }
	razlozhit(); setInterval(razlozhit, 300);
}
window.rilsometZaletel = rilsometZaletel;
window.rilsometZaletelTekst = rilsometZaletelTekst;
})();
