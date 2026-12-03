// Carrito: guarda las prendas, muestra foto/talla/precio y lleva al pago
// Para cobrar con tarjeta pega aquí el enlace de pago de tu cuenta (Stripe, SumUp, PayPal...)
const TIENDA = 'https://notyet-fk8unsjd.myshopify.com'; // tienda Shopify que cobra con tarjeta
const VENTA_ACTIVA = false; // pon true cuando las prendas estén listas y la tienda Shopify cobre con tarjeta
const PAGO_URL = '';
const NYCart = (function () {
  const count = document.getElementById('cartCount');
  const dlg = document.getElementById('cart');
  const list = document.getElementById('cartList'), totalEl = document.getElementById('cartTotal');
  const empty = document.getElementById('cartEmpty'), foot = document.getElementById('cartFoot'), note = document.getElementById('cartNote');
  let lines = [];
  try { lines = JSON.parse(localStorage.getItem('notyet-cart') || '[]'); } catch (e) {}
  const save = () => { try { localStorage.setItem('notyet-cart', JSON.stringify(lines)); } catch (e) {} };
  const eur = n => n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  const num = s => parseFloat(String(s).replace(/[^\d,]/g, '').replace(',', '.')) || 0;

  function render() {
    const n = lines.reduce((a, l) => a + l.q, 0);
    count.textContent = n;
    list.textContent = '';
    lines.forEach((l, k) => {
      const li = document.createElement('li'); li.className = 'cart__line';
      const im = new Image(); im.src = l.img; im.alt = l.name;
      const info = document.createElement('div'); info.className = 'cart__info';
      const t = document.createElement('strong'); t.textContent = l.name;
      const d = document.createElement('span'); d.textContent = [l.color, 'Talla ' + l.size].filter(Boolean).join(' · ');
      const pr = document.createElement('span'); pr.textContent = eur(l.price);
      const qty = document.createElement('div'); qty.className = 'cart__qty';
      const mk = (txt, label, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = txt; b.setAttribute('aria-label', label); b.addEventListener('click', fn); return b; };
      const q = document.createElement('span'); q.textContent = l.q;
      qty.append(mk('−', 'Quitar una unidad', () => { l.q--; if (l.q < 1) lines.splice(k, 1); save(); render(); }), q,
                 mk('+', 'Añadir una unidad', () => { l.q++; save(); render(); }));
      const rm = mk('Eliminar', 'Eliminar ' + l.name, () => { lines.splice(k, 1); save(); render(); }); rm.className = 'cart__rm';
      info.append(t, d, pr, qty); li.append(im, info, rm); list.appendChild(li);
    });
    empty.hidden = lines.length > 0; foot.hidden = !lines.length;
    totalEl.textContent = eur(lines.reduce((a, l) => a + l.price * l.q, 0));
    note.textContent = '';
  }
  function add(p) {
    const f = lines.find(l => l.name === p.name && l.size === p.size && l.color === p.color);
    if (f) f.q++; else lines.push({ variant: p.variant, name: p.name, color: p.color || '', size: p.size, price: num(p.price), img: p.img, q: 1 });
    save(); render();
  }
  function open() { render(); dlg.showModal(); }
  document.getElementById('cartBtn').addEventListener('click', e => { e.preventDefault(); open(); });
  document.getElementById('cartClose').addEventListener('click', () => dlg.close());
  document.getElementById('cartKeep').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  document.getElementById('cartPay').addEventListener('click', () => {
    if (!lines.length) return;
    const ids = lines.filter(l => l.variant).map(l => l.variant + ':' + l.q).join(',');
    if (VENTA_ACTIVA && TIENDA && ids) { window.location.href = TIENDA + '/cart/' + ids; return; }
    if (PAGO_URL) { window.location.href = PAGO_URL; return; }
    note.textContent = 'Las prendas del Drop 01 aún no están a la venta. Tu carrito queda guardado: pronto podrás pagar con tarjeta aquí.';
  });
  render();
  return { add, open };
})();

// Los botones "Añadir" de las tarjetas abren la ficha para elegir talla
document.querySelectorAll('.add').forEach(btn => {
  btn.addEventListener('click', () => btn.closest('.card').querySelector('.card__img').click());
});

// Filtro por categoría
const filters = document.querySelectorAll('.filter');
const cards = document.querySelectorAll('.card');
    // Oculta los filtros de categorías que aún no tienen ninguna prenda
    filters.forEach(f => {
      const cat = f.dataset.filter;
      if (cat !== 'all' && ![...cards].some(c => c.dataset.cat === cat)) f.hidden = true;
    });
    if ([...filters].filter(f => !f.hidden).length <= 2) document.querySelector('.filters').hidden = true;
filters.forEach(f => {
  f.addEventListener('click', () => {
    filters.forEach(x => x.classList.remove('is-active'));
    f.classList.add('is-active');
    const cat = f.dataset.filter;
    cards.forEach(c => {
      c.hidden = !(cat === 'all' || c.dataset.cat === cat);
    });
  });
});

// Fotos: si existe img/prenda-N.jpg (N = 1..9) sustituye al cuadrado vacío.
cards.forEach(c => {
  if (c.querySelector('.card__img img')) return; // ya tiene foto
  const img = new Image();
  img.alt = c.querySelector('h3').textContent;
  img.onload = () => {
    const box = c.querySelector('.card__img');
    box.classList.remove('card__img--empty');
    box.innerHTML = '';
    box.appendChild(img);
  };
  img.src = 'img/' + c.dataset.photo + '.jpg';
});


// Camo Lab: tela con camuflaje generado al azar
(function () {
  const PAL = {
    rosa:  { name: 'rosa',  base: '#f4b3c6', cols: ['#c23a6c', '#6e1a45', '#1b1b1b', '#e27a9e'] },
    verde: { name: 'verde', base: '#86ad4f', cols: ['#2f5a26', '#1b1b1b', '#c9d84a', '#4f7f33'] },
    azul:  { name: 'azul',  base: '#4a8ad0', cols: ['#1e4f9a', '#0e2a5c', '#a8d4f0', '#2f6cb8'] },
    negro: { name: 'negro', base: '#2b2b2b', cols: ['#111111', '#4a4a4a', '#6d6d6d', '#1b1b1b'] }
  };
  const stage = document.getElementById('labStage'), patch = document.getElementById('labPatch');
  const blobsG = document.getElementById('labBlobs'), baseEl = document.getElementById('labBase');
  const chip = document.getElementById('labChip'), sw = document.getElementById('labSwatches');
  const NS = 'http://www.w3.org/2000/svg', N = 26;
  let cur = 'rosa', seed = 1, paths = [];

  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  function blob(r) {
    const cx = 20 + r() * 260, cy = 20 + r() * 280, rx = 28 + r() * 42, ry = 12 + r() * 22, rot = (r() - .5) * 1.2, k = 8, pts = [];
    for (let i = 0; i < k; i++) {
      const a = i / k * Math.PI * 2, v = .7 + r() * .45;
      const x = Math.cos(a) * rx * v, y = Math.sin(a) * ry * v;
      pts.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]);
    }
    let d = '';
    for (let i = 0; i < k; i++) {
      const p0 = pts[(i - 1 + k) % k], p1 = pts[i], p2 = pts[(i + 1) % k], p3 = pts[(i + 2) % k];
      if (!i) d += 'M' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1);
      d += 'C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' +
                 (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' +
                 p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
    }
    return d + 'Z';
  }
  for (let i = 0; i < N; i++) { const p = document.createElementNS(NS, 'path'); blobsG.appendChild(p); paths.push(p); }

  function draw() {
    const r = rng(seed * 7919), pal = PAL[cur];
    baseEl.setAttribute('fill', pal.base);
    paths.forEach((p, i) => { p.setAttribute('d', blob(r)); p.setAttribute('fill', pal.cols[i % 4]); });
    chip.textContent = 'Camo ' + pal.name + ' · nº ' + String(seed).padStart(4, '0');
  }
  function shuffle() {
    seed = 1 + Math.floor(Math.random() * 9999);
    draw();
    stage.classList.remove('is-pop'); void stage.offsetWidth; stage.classList.add('is-pop');
  }

  Object.keys(PAL).forEach(k => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'swatch'; b.setAttribute('aria-label', 'Camo ' + PAL[k].name);
    b.setAttribute('aria-pressed', k === cur); b.style.background = PAL[k].base;
    b.addEventListener('click', () => {
      cur = k; sw.querySelectorAll('.swatch').forEach(x => x.setAttribute('aria-pressed', x === b)); draw();
      stage.classList.remove('is-pop'); void stage.offsetWidth; stage.classList.add('is-pop');
    });
    sw.appendChild(b);
  });

  patch.addEventListener('click', shuffle);
  document.getElementById('labShuffle').addEventListener('click', shuffle);

  // Inclinación 3D con el ratón
  if (matchMedia('(hover: hover)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    stage.addEventListener('mousemove', e => {
      const b = stage.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
      patch.style.transform = 'rotateY(' + (x * 22).toFixed(1) + 'deg) rotateX(' + (-y * 22).toFixed(1) + 'deg)';
    });
    stage.addEventListener('mouseleave', () => { patch.style.transform = ''; });
  }
  draw();
})();


// Ficha de producto (se abre al pulsar la foto o el nombre)
(function () {
  const dlg = document.getElementById('prod');
  if (!dlg || !dlg.showModal) return;
  const $ = id => document.getElementById(id);
  const main = $('prodMain'), big = $('prodImg'), thumbs = $('prodThumbs'), sizesEl = $('prodSizes'), msg = $('prodMsg');
  const colorsEl = $('prodColors'), colorsWrap = $('prodColorsWrap'), colorName = $('prodColorName');
  let chosen = null, cur = null, idx = 0, lastSwipe = 0;

  const cardImgs = card => [...card.querySelectorAll('.card__img img')];
  const colorsOf = card => { try { return JSON.parse(card.dataset.colors || '[]'); } catch (e) { return []; } };

  // Cambia el color de una prenda (foto de la tarjeta y de la ficha)
  function applyColor(card, ci) {
    const cols = colorsOf(card); if (!cols.length) return;
    card._ci = ci; const c = cols[ci], title = card.querySelector('h3').textContent;
    cardImgs(card).forEach((im, i) => {
      if (c.i[i]) { im.src = c.i[i]; im.alt = title + ' ' + c.n.toLowerCase() + (i ? ', vista trasera' : ', vista delantera'); }
    });
    const p = card.querySelector('.card__info p'); if (p && card.dataset.sub) p.textContent = c.n + ' · ' + card.dataset.sub;
    card.querySelectorAll('.card__dots .colordot').forEach((d, k) => d.setAttribute('aria-pressed', k === ci));
  }

  function show(i) {
    const imgs = cardImgs(cur); idx = (i + imgs.length) % imgs.length;
    big.src = imgs[idx].src; big.alt = imgs[idx].alt;
    thumbs.querySelectorAll('.prod__thumb').forEach((b, k) => b.setAttribute('aria-pressed', k === idx));
    main.classList.remove('is-zoom');
  }
  const step = d => show(idx + d);

  function buildThumbs() {
    thumbs.innerHTML = '';
    cardImgs(cur).forEach((im, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'prod__thumb';
      b.setAttribute('aria-label', i ? 'Ver parte trasera' : 'Ver parte delantera');
      const t = new Image(); t.src = im.src; t.alt = ''; b.appendChild(t);
      b.addEventListener('click', () => show(i)); thumbs.appendChild(b);
    });
    const many = cardImgs(cur).length > 1;
    thumbs.style.display = many ? '' : 'none';
    main.querySelectorAll('.prod__nav').forEach(n => n.hidden = !many);
  }

  function renderSections() {
    const box = $('prodList'); box.textContent = '';
    const cols = colorsOf(cur), cn = cols.length ? cols[cur._ci || 0].n.toLowerCase() : null;
    let secs = []; try { secs = JSON.parse(cur.dataset.sections || '[]'); } catch (e) {}
    secs.forEach((sec, k) => {
      const d = document.createElement('details'); if (k === 0) d.open = true;
      const sm = document.createElement('summary'); sm.textContent = sec.t; d.appendChild(sm);
      const ul = document.createElement('ul');
      sec.i.forEach(t => {
        const li = document.createElement('li');
        li.textContent = (cn && t.indexOf('Color:') === 0) ? 'Color: ' + cn : t; ul.appendChild(li);
      });
      d.appendChild(ul); box.appendChild(d);
    });
  }

  function open(card) {
    cur = card; idx = 0; chosen = null; sizesEl.innerHTML = ''; msg.textContent = '';
    buildThumbs(); show(0);
    $('prodTag').textContent = card.dataset.tag || '';
    $('prodTitle').textContent = card.querySelector('h3').textContent;
    $('prodPrice').textContent = card.querySelector('strong').textContent;
    $('prodDesc').textContent = card.dataset.desc || '';
    const cols = colorsOf(card);
    colorsWrap.hidden = !cols.length; colorsEl.innerHTML = '';
    cols.forEach((c, k) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'colordot';
      b.style.background = c.c; b.setAttribute('aria-label', c.n); b.setAttribute('aria-pressed', k === (card._ci || 0));
      b.addEventListener('click', () => {
        applyColor(card, k); buildThumbs(); show(idx); renderSections();
        colorName.textContent = c.n;
        colorsEl.querySelectorAll('.colordot').forEach((x, j) => x.setAttribute('aria-pressed', j === k));
      });
      colorsEl.appendChild(b);
    });
    if (cols.length) colorName.textContent = cols[card._ci || 0].n;
    (card.dataset.sizes || 'S,M,L,XL').split(',').forEach(sz => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'size'; b.textContent = sz.trim();
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => {
        chosen = b.textContent; msg.textContent = '';
        sizesEl.querySelectorAll('.size').forEach(x => x.setAttribute('aria-pressed', x === b));
      });
      sizesEl.appendChild(b);
    });
    renderSections();
    document.documentElement.classList.add('is-locked');
    dlg.showModal(); dlg.scrollTop = 0;
  }
  function close() { dlg.close(); }
  dlg.addEventListener('close', () => document.documentElement.classList.remove('is-locked'));
  $('prodClose').addEventListener('click', close);
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
  dlg.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1);
  });
  $('prodPrev').addEventListener('click', () => step(-1));
  $('prodNext').addEventListener('click', () => step(1));

  // deslizar con el dedo (o arrastrar con el ratón) para ver la otra cara; clic para zoom
  let sx = null;
  main.addEventListener('pointerdown', e => { sx = e.clientX; });
  main.addEventListener('pointerup', e => {
    if (sx === null) return; const dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 45) { lastSwipe = Date.now(); step(dx < 0 ? 1 : -1); }
  });
  main.addEventListener('click', e => {
    if (Date.now() - lastSwipe < 400 || e.target.closest('.prod__nav')) return;
    main.classList.toggle('is-zoom');
  });
  main.addEventListener('mousemove', e => {
    const r = main.getBoundingClientRect();
    main.style.setProperty('--zx', ((e.clientX - r.left) / r.width * 100) + '%');
    main.style.setProperty('--zy', ((e.clientY - r.top) / r.height * 100) + '%');
  });

  $('prodAdd').addEventListener('click', () => {
    if (!chosen) { msg.textContent = 'Elige una talla primero.'; return; }
    const cols = colorsOf(cur), cn = cols.length ? cols[cur._ci || 0].n : '';
    NYCart.add({ variant: (function () { const v = JSON.parse(cur.dataset.variants || '{}'), c = colorsOf(cur), cn = c.length ? c[cur._ci || 0].n : ''; return (v[cn] || v)[chosen]; })(), name: cur.querySelector('h3').textContent, color: cn || (cur.querySelector('.card__info p').textContent.split(' · ')[0]), size: chosen, price: cur.querySelector('strong').textContent, img: cardImgs(cur)[0].getAttribute('src') });
    msg.textContent = 'Añadida al carrito (talla ' + chosen + ') ✓';
  });

  document.querySelectorAll('.card[data-desc]').forEach(card => {
    const box = card.querySelector('.card__img');
    box.tabIndex = 0; box.setAttribute('role', 'button'); box.setAttribute('aria-label', 'Ver ' + card.querySelector('h3').textContent);
    const go = () => open(card);
    box.addEventListener('click', go);
    box.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    card.querySelector('h3').addEventListener('click', go);
    // puntos de color en la tarjeta
    const cols = colorsOf(card);
    if (cols.length) {
      const row = document.createElement('div'); row.className = 'card__dots'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'Color');
      cols.forEach((c, k) => {
        const d = document.createElement('button'); d.type = 'button'; d.className = 'colordot colordot--sm';
        d.style.background = c.c; d.setAttribute('aria-label', c.n); d.setAttribute('aria-pressed', k === 0);
        d.addEventListener('click', e => { e.stopPropagation(); applyColor(card, k); });
        row.appendChild(d);
      });
      card.querySelector('.card__info').before(row);
    }
  });
})();

// Newsletter: cada alta te llega por email (servicio gratuito FormSubmit)
// >>> Cambia esto por TU correo (el que quieres que reciba los avisos) <<<
const CORREO_AVISOS = 'rrubio13@iesmigmon.org';
document.getElementById('newsForm').addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.target, msg = document.getElementById('newsMsg'), btn = form.querySelector('button');
  if (form.elements['_honey'].value) return; // antispam: un robot rellenó el campo oculto
  if (CORREO_AVISOS.indexOf('TU_CORREO') === 0) { msg.textContent = 'Falta configurar tu correo en el código (CORREO_AVISOS).'; return; }
  btn.disabled = true; msg.textContent = 'Enviando…';
  try {
    const r = await fetch('https://formsubmit.co/ajax/' + encodeURIComponent(CORREO_AVISOS), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        email: form.elements['email'].value,
        _subject: 'Nueva suscripción a la lista de NotYet',
        _template: 'table'
      })
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || d.success === 'false' || d.success === false) throw new Error('fallo');
    msg.textContent = '¡Estás dentro! Te avisamos del próximo drop.';
    form.reset();
  } catch (err) {
    msg.textContent = 'No se ha podido enviar. Inténtalo de nuevo en un momento.';
  }
  btn.disabled = false;
});


// Lookbook: ampliar fotos
(function () {
  const dlg = document.getElementById('lookDlg'); if (!dlg || !dlg.showModal) return;
  const btns = [...document.querySelectorAll('.look')], big = document.getElementById('lookImg'); let k = 0;
  const show = i => { k = (i + btns.length) % btns.length; const im = btns[k].querySelector('img'); big.src = im.src; big.alt = im.alt; };
  btns.forEach((b, i) => b.addEventListener('click', () => { show(i); dlg.showModal(); }));
  document.getElementById('lookClose').addEventListener('click', () => dlg.close());
  document.getElementById('lookPrev').addEventListener('click', () => show(k - 1));
  document.getElementById('lookNext').addEventListener('click', () => show(k + 1));
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(k + 1); else if (e.key === 'ArrowLeft') show(k - 1); });
})();
