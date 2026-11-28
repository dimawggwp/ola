import { SITE, CATEGORIES, WORKS, CALC } from './config.js';
import { catName, esc, waLink, phoneMask, phoneValid, toast, submitLead } from './core.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = () => innerWidth <= 680;

$('#year').textContent = new Date().getFullYear();

/* =================== ШАПКА, ПРОГРЕСС, НИЖНЯЯ ПАНЕЛЬ =================== */
const hd = $('#hd'), progress = $('#progress'), mbar = $('#mbar');
let ticking = false;
function onScroll() {
  ticking = false;
  const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
  hd.classList.toggle('is-solid', y > 10);
  progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  document.body.classList.toggle('show-bar', y > innerHeight * 0.55);
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

const burger = $('#burger');
burger.addEventListener('click', () => {
  const open = document.body.classList.toggle('menu-open');
  burger.setAttribute('aria-expanded', open);
});
$$('#menu a').forEach((a) => a.addEventListener('click', () => { document.body.classList.remove('menu-open'); burger.setAttribute('aria-expanded', false); }));
$$('[data-wa]').forEach((a) => { a.href = waLink(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });

/* =================== ПЕРВЫЙ ЭКРАН: слова заголовка по очереди =================== */
const heroH = $('#heroH');
// делим только по обычным пробелам: «на&nbsp;заказ» и «в&nbsp;Алматы» остаются неразрывными
heroH.innerHTML = heroH.innerHTML.split(/ +/).map((w) => `<span class="w"><span>${w}</span></span>`).join(' ');
$$('.w > span', heroH).forEach((s, i) => s.style.setProperty('--i', i));
requestAnimationFrame(() => setTimeout(() => document.body.classList.add('is-loaded'), 60));
onScroll();

// статус салона по времени Алматы (UTC+5): Пн–Пт 10:00–18:00
(function status() {
  const el = $('#status');
  const now = new Date(Date.now() + 5 * 3600e3); // «часы» Алматы в UTC-полях
  const d = now.getUTCDay(), m = now.getUTCHours() * 60 + now.getUTCMinutes();
  const workday = d >= 1 && d <= 5, open = workday && m >= 600 && m < 1080;
  let text;
  if (open) text = 'Салон открыт до 18:00';
  else if (workday && m < 600) text = 'Откроемся сегодня в 10:00';
  else if (d >= 1 && d <= 4) text = 'Откроемся завтра в 10:00';
  else text = 'Откроемся в понедельник в 10:00';
  el.classList.toggle('is-open', open);
  $('b', el).textContent = text;
})();

// счётчик проектов на плитке
const cnt = $('#worksCount');
cnt.textContent = WORKS.length;
new IntersectionObserver(([e], o) => {
  if (!e.isIntersecting || reduceMotion) return; o.disconnect();
  const t0 = performance.now(), n = WORKS.length;
  (function tick(t) { const k = Math.min(1, (t - t0 - 900) / 900); cnt.textContent = Math.max(1, Math.round(n * (1 - Math.pow(1 - Math.max(0, k), 3)))); if (k < 1) requestAnimationFrame(tick); })(t0);
}).observe(cnt);

/* =================== ПОЯВЛЕНИЕ ПРИ ПРОКРУТКЕ =================== */
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
}), { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
$$('.rv, #heroPic, .brand-card').forEach((el) => io.observe(el));

/* =================== ОБРАЗЦЫ ЦВЕТОВ =================== */
function sample(hex, wood) {
  const c = document.createElement('canvas'); c.width = c.height = 240;
  const x = c.getContext('2d');
  let seed = parseInt(hex.slice(1), 16) % 9973 + 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  x.fillStyle = hex; x.fillRect(0, 0, 240, 240);
  if (wood) {
    for (let i = 0; i < 180; i++) {
      const gx = rnd() * 260 - 10, amp = 0.4 + rnd() * 2, f = 0.005 + rnd() * 0.012, ph = rnd() * 6;
      x.strokeStyle = rnd() > 0.4 ? `rgba(45,22,6,${0.06 + rnd() * 0.15})` : `rgba(255,240,215,${0.05 + rnd() * 0.1})`;
      x.lineWidth = 0.4 + rnd(); x.beginPath();
      for (let y = 0; y <= 240; y += 6) { const px = gx + Math.sin(y * f + ph) * amp; y ? x.lineTo(px, y) : x.moveTo(px, y); }
      x.stroke();
    }
  } else {
    const d = x.getImageData(0, 0, 240, 240);
    for (let i = 0; i < d.data.length; i += 4) { const n = (rnd() - 0.5) * 9; d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n; }
    x.putImageData(d, 0, 0);
  }
  return c.toDataURL('image/jpeg', 0.85);
}
const MATS = [
  ['Слива', 'матовый', '#6A3E52', false], ['Мята', 'матовый', '#8FB0A6', false], ['Дуб', 'декор дерева', '#C49A6C', true],
  ['Кашемир', 'эмаль', '#E3D7CC', false], ['Графит', 'матовый', '#3F3D40', false], ['Синий', 'матовый', '#22406A', false],
];
$('#mats').innerHTML = MATS.map(([n, t, hex, w], i) => `<div class="mat" style="--i:${i}"><div class="mat-c" style="background-image:url(${sample(hex, w)})"></div><b>${n}</b><small>${t}</small></div>`).join('');

/* =================== ГАЛЕРЕЯ =================== */
const track = $('#track');
const ALL = WORKS;
let setWidth = 0, pos = 0, anim = null, pausedUntil = 0, hovering = false, activeCat = 'all';

function renderChips() {
  const present = new Set(ALL.map((i) => i.category));
  const cats = [{ id: 'all', name: 'Все работы' }, ...CATEGORIES.filter((c) => present.has(c.id))];
  $('#chips').innerHTML = cats.map((c) => `<button class="${c.id === activeCat ? 'on' : ''}" data-cat="${c.id}">${c.name}</button>`).join('');
  $$('#chips button').forEach((b) => b.addEventListener('click', () => {
    $$('#chips button').forEach((x) => x.classList.toggle('on', x === b));
    track.classList.add('is-swap');
    setTimeout(() => { applyFilter(b.dataset.cat); track.classList.remove('is-swap'); }, 220);
  }));
}

const cardHTML = (it, i) => `<div class="card" data-id="${esc(it.id)}" role="button" tabindex="-1" aria-label="${esc(it.title)}">
  <div class="card-img"><img src="${esc(it.images[0])}" alt="${esc(it.title)} — ${esc(catName(it.category).toLowerCase())} на заказ в Алматы, салон Ola" loading="${i < 6 ? 'eager' : 'lazy'}" decoding="async" draggable="false">
  ${it.images.length > 1 ? `<span class="card-n">${it.images.length} фото</span>` : ''}</div>
  <div class="card-cap"><div><b>${esc(it.title)}</b><small>${esc(catName(it.category))}</small></div><i aria-hidden="true">→</i></div>
</div>`;

function applyFilter(cat) {
  activeCat = cat; setWidth = 0;
  let list = cat === 'all' ? ALL : ALL.filter((i) => i.category === cat);
  if (!list.length) list = ALL;
  const cardW = (isMobile() ? innerWidth * 0.78 : Math.min(420, Math.max(240, innerHeight * 0.33))) + 16;
  const need = Math.ceil((innerWidth * 1.4) / cardW);
  let set = [...list];
  while (set.length < need) set = set.concat(list);
  const html = set.map(cardHTML).join('');
  track.innerHTML = html + html + html;
  requestAnimationFrame(() => {
    const cards = track.children;
    setWidth = cards[set.length].offsetLeft - cards[0].offsetLeft;
    pos = setWidth; track.scrollLeft = pos;
  });
}

function wrapPos() {
  if (!setWidth) return 0;
  let s = 0;
  if (pos < setWidth * 0.5) s = setWidth; else if (pos > setWidth * 1.5) s = -setWidth;
  if (s) { pos += s; track.scrollLeft = pos; }
  return s;
}
let programmatic = false;
track.addEventListener('scroll', () => {
  if (programmatic) { programmatic = false; return; }
  pos = track.scrollLeft;
  const s = wrapPos(); if (anim && s) { anim.from += s; anim.to += s; }
}, { passive: true });
const pause = (ms = 3000) => { pausedUntil = performance.now() + ms; };
const hint = $('.swipe-hint');
['touchstart', 'wheel'].forEach((ev) => track.addEventListener(ev, () => { pause(4000); anim = null; hint.classList.add('is-gone'); }, { passive: true }));
track.addEventListener('mouseenter', () => { hovering = true; });
track.addEventListener('mouseleave', () => { hovering = false; });

let drag = null;
track.addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'mouse' || e.button !== 0) return;
  drag = { x: e.clientX, start: pos, moved: false, v: 0, lx: e.clientX, lt: performance.now() };
  anim = null; pause(4000);
});
addEventListener('pointermove', (e) => {
  if (!drag) return;
  const dx = e.clientX - drag.x;
  if (Math.abs(dx) > 5 && !drag.moved) { drag.moved = true; track.classList.add('is-drag'); }
  if (drag.moved) {
    const now = performance.now();
    drag.v = (e.clientX - drag.lx) / Math.max(1, now - drag.lt); drag.lx = e.clientX; drag.lt = now;
    pos = drag.start - dx; programmatic = true; track.scrollLeft = pos;
    const s = wrapPos(); if (s) drag.start += s;
  }
});
addEventListener('pointerup', () => {
  if (!drag) return;
  const moved = drag.moved, v = drag.v; drag = null;
  setTimeout(() => track.classList.remove('is-drag'), 0);
  if (moved && Math.abs(v) > 0.1) glide(-v * 16);
  pause(3000);
});
function glide(vel) {
  const step = () => { if (Math.abs(vel) < 0.2 || drag) return; pos += vel; vel *= 0.94; programmatic = true; track.scrollLeft = pos; wrapPos(); requestAnimationFrame(step); };
  step();
}
const cardStep = () => (track.children[0]?.offsetWidth || 300) + 16;
function slideBy(dx) { pause(4000); anim = { from: pos, to: (anim ? anim.to : pos) + dx, t0: performance.now(), dur: 650 }; }
$('#gNext').addEventListener('click', () => slideBy(cardStep()));
$('#gPrev').addEventListener('click', () => slideBy(-cardStep()));
track.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') { e.preventDefault(); slideBy(cardStep()); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); slideBy(-cardStep()); }
});
let galleryVisible = true;
new IntersectionObserver(([e]) => { galleryVisible = e.isIntersecting; }).observe($('#works'));
(function loop(now) {
  if (setWidth) {
    if (anim) {
      const k = Math.min(1, (now - anim.t0) / anim.dur), e = 1 - Math.pow(1 - k, 4);
      pos = anim.from + (anim.to - anim.from) * e; programmatic = true; track.scrollLeft = pos;
      const s = wrapPos(); if (s) { anim.from += s; anim.to += s; }
      if (k >= 1) anim = null;
    } else if (!drag && !hovering && galleryVisible && now > pausedUntil && !reduceMotion && !document.hidden) {
      pos += isMobile() ? 0.3 : 0.4; programmatic = true; track.scrollLeft = pos; wrapPos();
    }
  }
  requestAnimationFrame(loop);
})(performance.now());
addEventListener('resize', (() => { let t, w = innerWidth; return () => { if (innerWidth === w) return; w = innerWidth; clearTimeout(t); t = setTimeout(() => applyFilter(activeCat), 250); }; })());

renderChips(); applyFilter('all');

/* =================== ОКНО РАБОТЫ =================== */
const modal = $('#workModal'), box = $('#modalBox'), mMain = $('#mMain'), mDots = $('#mDots');
let current = null, lastFocus = null;
track.addEventListener('click', (e) => {
  const card = e.target.closest('.card');
  if (!card || track.classList.contains('is-drag')) return;
  const it = ALL.find((x) => x.id === card.dataset.id);
  if (it) openWork(it);
});
function openWork(it) {
  current = it; lastFocus = document.activeElement;
  $('#mCat').textContent = catName(it.category);
  $('#mTitle').textContent = it.title;
  $('#mDesc').textContent = it.description || '';
  $('#mSpec').innerHTML = (it.spec || []).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
  // фото листаются свайпом (scroll-snap), точки показывают текущее
  mMain.innerHTML = it.images.map((s, i) => `<img src="${esc(s)}" alt="${esc(it.title)} — фото ${i + 1}" draggable="false">`).join('');
  mMain.scrollLeft = 0;
  mDots.innerHTML = it.images.length > 1 ? it.images.map((_, i) => `<button class="${i ? '' : 'on'}" aria-label="Фото ${i + 1}"></button>`).join('') : '';
  $$('button', mDots).forEach((b, i) => b.addEventListener('click', () => mMain.scrollTo({ left: i * mMain.clientWidth, behavior: 'smooth' })));
  $('#mWa').href = waLink(`Здравствуйте! Понравилась работа «${it.title}» на сайте. Хочу узнать стоимость под мои размеры.`); $('#mWa').target = '_blank'; $('#mWa').rel = 'noopener';
  box.style.transform = ''; box.scrollTop = 0;
  modal.classList.add('is-open'); modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  setTimeout(() => $('.modal-x', modal).focus({ preventScroll: true }), 50);
}
mMain.addEventListener('scroll', () => {
  const i = Math.round(mMain.scrollLeft / mMain.clientWidth);
  $$('button', mDots).forEach((b, j) => b.classList.toggle('on', i === j));
}, { passive: true });
function closeWork() {
  modal.classList.remove('is-open'); modal.setAttribute('aria-hidden', 'true');
  box.style.transform = '';
  document.body.style.overflow = '';
  lastFocus?.focus?.({ preventScroll: true });
}
$$('[data-close]', modal).forEach((b) => b.addEventListener('click', closeWork));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal.classList.contains('is-open')) closeWork(); });

// на телефоне окно — шторка: тянем вниз, чтобы закрыть
let sheet = null;
box.addEventListener('touchstart', (e) => {
  if (!isMobile() || box.scrollTop > 0 || e.target.closest('.m-main')) return;
  sheet = { y: e.touches[0].clientY, dy: 0 };
  box.style.transition = 'none';
}, { passive: true });
box.addEventListener('touchmove', (e) => {
  if (!sheet) return;
  sheet.dy = Math.max(0, e.touches[0].clientY - sheet.y);
  box.style.transform = `translateY(${sheet.dy}px)`;
}, { passive: true });
box.addEventListener('touchend', () => {
  if (!sheet) return;
  box.style.transition = '';
  if (sheet.dy > 110) closeWork(); else box.style.transform = '';
  sheet = null;
});

const TYPE_BY_CAT = { kitchen: 'Кухня', wardrobe: 'Шкаф', hallway: 'Прихожая' };
$('#mOrder').addEventListener('click', () => {
  closeWork();
  prefillLead(current.id === 'plum' || current.id === 'neoclassic' ? 'Кухня с островом' : (TYPE_BY_CAT[current.category] || 'Другое / несколько'), `Хочу как «${current.title}» из галереи.`);
});

/* =================== КОНФИГУРАТОР =================== */
const st = { type: CALC.types[0].id, len: CALC.types[0].def, height: 2.6, body: CALC.body[0].id, facade: CALC.facade[0].id, handle: CALC.handles[0].id, fittings: CALC.fittings[0].id, top: CALC.countertops[0].id, extras: {} };
CALC.extras.forEach((x) => { st.extras[x.id] = x.qty ? x.def : false; });
const T = () => CALC.types.find((x) => x.id === st.type);
const hasTop = () => CALC.countertopFor.includes(st.type);
const fmtM = (v) => (+v).toFixed(2).replace(/0$/, '').replace(/\.0$/, '').replace('.', ',') + ' м';

function buildCfg() {
  const f = $('#cfgForm'), t = T();
  const radios = (name, list, cur, sub) => `<div class="opts">${list.map((o) => `<label class="opt"><input type="radio" name="${name}" value="${o.id}"${o.id === cur ? ' checked' : ''}><span>${o.name}${sub && o[sub] ? `<small>${o[sub]}</small>` : ''}</span></label>`).join('')}</div>`;
  const facades = CALC.facade.filter((x) => x.id !== 'mirror' || CALC.mirrorFor.includes(st.type));
  if (!facades.find((x) => x.id === st.facade)) st.facade = facades[0].id;
  const extras = CALC.extras.filter((x) => !x.only || x.only.includes(st.type));
  let n = 0; const num = () => String(++n).padStart(2, '0');
  f.innerHTML = `
    <div class="cg"><div class="cg-h"><b><i>${num()}</i>Что делаем</b></div>${radios('type', CALC.types, st.type)}</div>
    <div class="cg"><div class="cg-h"><b><i>${num()}</i>Длина</b><output id="oLen">${fmtM(st.len)}</output></div>
      <input class="range" type="range" id="rLen" min="${t.min}" max="${t.max}" step="0.1" value="${st.len}" aria-label="Длина">
      <div class="scale"><span>${fmtM(t.min)}</span><span>${fmtM(t.max)}</span></div>
      ${t.height ? `<div class="cg-h" style="margin-top:22px"><b>Высота</b><output id="oH">${fmtM(st.height)}</output></div>
      <input class="range" type="range" id="rH" min="2" max="3" step="0.05" value="${st.height}" aria-label="Высота">
      <div class="scale"><span>2 м</span><span>3 м, до потолка</span></div>` : ''}</div>
    <div class="cg"><div class="cg-h"><b><i>${num()}</i>Корпус</b></div>${radios('body', CALC.body, st.body)}</div>
    <div class="cg"><div class="cg-h"><b><i>${num()}</i>Фасады</b></div>${radios('facade', facades, st.facade)}</div>
    ${hasTop() ? `<div class="cg"><div class="cg-h"><b><i>${num()}</i>Столешница</b></div>${radios('top', CALC.countertops, st.top)}</div>` : ''}
    <div class="cg"><div class="cg-h"><b><i>${num()}</i>Ручки</b></div>${radios('handle', CALC.handles, st.handle)}</div>
    <div class="cg"><div class="cg-h"><b><i>${num()}</i>Фурнитура</b></div>${radios('fittings', CALC.fittings, st.fittings, 'note')}</div>
    <div class="cg"><div class="cg-h"><b><i>${num()}</i>Механизмы и опции</b></div><div class="extras">
      ${extras.map((x) => x.qty
        ? `<div class="extra"><span>${x.name}</span><span class="stepper"><button type="button" data-dec="${x.id}" aria-label="Меньше">−</button><output>${st.extras[x.id]}</output><button type="button" data-inc="${x.id}" aria-label="Больше">+</button></span></div>`
        : `<div class="extra"><label><input type="checkbox" data-ex="${x.id}"${st.extras[x.id] ? ' checked' : ''}><span>${x.name}</span></label></div>`).join('')}
    </div></div>`;
  $$('input[type=radio]', f).forEach((r) => r.addEventListener('change', () => {
    st[r.name] = r.value;
    if (r.name === 'type') { st.len = T().def; buildCfg(); }
    summary();
  }));
  const bindRange = (id, out, key) => {
    const r = $(id); if (!r) return;
    const p = () => r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min)) * 100 + '%'); p();
    r.addEventListener('input', () => { st[key] = +r.value; $(out).textContent = fmtM(r.value); p(); summary(); });
  };
  bindRange('#rLen', '#oLen', 'len'); bindRange('#rH', '#oH', 'height');
  $$('[data-ex]', f).forEach((c) => c.addEventListener('change', () => { st.extras[c.dataset.ex] = c.checked; summary(); }));
  $$('[data-inc],[data-dec]', f).forEach((b) => b.addEventListener('click', () => {
    const id = b.dataset.inc || b.dataset.dec, x = CALC.extras.find((e) => e.id === id);
    st.extras[id] = Math.max(0, Math.min(x.max, st.extras[id] + (b.dataset.inc ? 1 : -1)));
    const o = b.parentElement.querySelector('output'); o.textContent = st.extras[id];
    o.classList.remove('bump'); void o.offsetWidth; o.classList.add('bump');
    summary();
  }));
}

let cfgData = null, lastClass = -1;
function summary() {
  const t = T();
  const body = CALC.body.find((x) => x.id === st.body), fac = CALC.facade.find((x) => x.id === st.facade);
  const fit = CALC.fittings.find((x) => x.id === st.fittings), top = CALC.countertops.find((x) => x.id === st.top);
  const ex = CALC.extras.filter((x) => (!x.only || x.only.includes(st.type)) && st.extras[x.id]).map((x) => x.qty ? `${x.name} × ${st.extras[x.id]}` : x.name);
  const score = body.k * fac.k * fit.k * (hasTop() ? top.k : 1) * (1 + ex.length * 0.03);
  const ci = CALC.classes.findIndex((c) => score <= c.max), cls = CALC.classes[ci];
  $$('#cfgMeter i').forEach((el, i) => el.classList.toggle('on', i <= ci));
  const clsEl = $('#cfgClass');
  clsEl.textContent = cls.name; $('#cfgClassText').textContent = cls.text;
  if (ci !== lastClass && lastClass !== -1) { clsEl.classList.remove('pop'); void clsEl.offsetWidth; clsEl.classList.add('pop'); }
  lastClass = ci;
  const rows = [['Мебель', t.name], ['Размер', fmtM(st.len) + (t.height ? ' × ' + fmtM(st.height) : '')], ['Корпус', body.name], ['Фасады', fac.name]];
  if (hasTop()) rows.push(['Столешница', top.name]);
  rows.push(['Ручки', CALC.handles.find((x) => x.id === st.handle).name], ['Фурнитура', fit.name], ['Опции', ex.length ? ex.join(', ') : '—']);
  $('#cfgList').innerHTML = rows.map(([k, v]) => `<li><span>${k}</span><b>${esc(v)}</b></li>`).join('');
  cfgData = { class: cls.name, rows };
}
buildCfg(); summary();

const cfgLead = $('#cfgLead');
phoneMask($('#cPhone'));
cfgLead.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('#cName').value.trim(), phone = $('#cPhone').value;
  $('#cName').parentElement.classList.toggle('is-err', !name);
  $('#cPhone').parentElement.classList.toggle('is-err', !phoneValid(phone));
  if (!name || !phoneValid(phone)) { toast('Укажите имя и номер телефона', 'err'); return; }
  const message = `Конфигурация с сайта (класс: ${cfgData.class})\n` + cfgData.rows.map(([k, v]) => `${k}: ${v}`).join('\n') + '\nПрошу связаться и проконсультировать.';
  const res = submitLead({ name, phone, furniture: T().name, message });
  cfgLead.outerHTML = `<div class="cfg-done"><b>Спасибо, ${esc(name.split(' ')[0])}!</b><p>${res.opened ? 'Отправьте сообщение в открывшемся WhatsApp — дизайнер ответит в рабочее время.' : 'Нажмите кнопку ниже, чтобы отправить конфигурацию в WhatsApp.'} Срочно — <a href="tel:${SITE.phoneTel}">${SITE.phoneDisplay}</a></p>
    <a class="b b--wa b--full" href="${esc(res.link)}" target="_blank" rel="noopener"><svg><use href="#i-wa"/></svg>${res.opened ? 'Открыть WhatsApp ещё раз' : 'Отправить в WhatsApp'}</a></div>`;
});

/* =================== ЗАЯВКА =================== */
phoneMask($('#fPhone'));
function prefillLead(type, msg) {
  if (!$('#leadForm')) return;
  $('#fType').value = type; $('#fMsg').value = msg;
  $('#contact').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  setTimeout(() => $('#fName').focus({ preventScroll: true }), 700);
}
$('#leadForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.currentTarget;
  if ($('#fHp').value) return;
  const name = $('#fName').value.trim(), phone = $('#fPhone').value;
  $('#fName').parentElement.classList.toggle('is-err', !name);
  $('#fPhone').parentElement.classList.toggle('is-err', !phoneValid(phone));
  if (!name || !phoneValid(phone)) { toast('Укажите имя и номер телефона', 'err'); return; }
  const res = submitLead({ name, phone, furniture: $('#fType').value, message: $('#fMsg').value.trim() });
  form.outerHTML = `<div class="done"><b>Спасибо, ${esc(name.split(' ')[0])}!</b>
    <p>${res.opened ? 'Отправьте сообщение в открывшемся WhatsApp — мы ответим в рабочее время.' : 'Нажмите кнопку, чтобы отправить заявку в WhatsApp.'}</p>
    <a class="b b--wa" href="${esc(res.link)}" target="_blank" rel="noopener"><svg><use href="#i-wa"/></svg>${res.opened ? 'Открыть WhatsApp ещё раз' : 'Отправить в WhatsApp'}</a></div>`;
});

/* =================== КАРТА =================== */
// Загружаем карту только по нажатию — чтобы страница не тормозила и карта не «ловила» прокрутку на телефоне.
$('#mapCover').addEventListener('click', () => {
  const { lat, lon } = SITE.geo;
  const map = $('#map');
  map.insertAdjacentHTML('beforeend', `<iframe title="Салон Ola на карте" src="https://yandex.kz/map-widget/v1/?ll=${lon}%2C${lat}&z=17&pt=${lon}%2C${lat}%2Cpm2rdm&lang=ru_RU" loading="lazy" allowfullscreen></iframe>`);
  map.classList.add('is-live');
});
