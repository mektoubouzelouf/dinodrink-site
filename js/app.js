/* DinoDrink : panier, menu, humeurs, page produit. Pas de dépendance. */
{
  const D = window.DD, H = D.humeurs, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const eur = n => n.toFixed(2).replace('.', ',') + ' €';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* tous les prix affichés viennent de data.js */
  const eur0 = n => (Math.round(n * 100) % 100 ? n.toFixed(2).replace('.', ',') : String(Math.round(n))) + ' €';
  document.querySelectorAll('[data-prix]').forEach(e => { const [k, div] = e.dataset.prix.split('/'); const v = D.prix[k] / (+div || 1); e.textContent = k === 'franco' ? eur0(v) : (Math.round(v * 100) / 100).toFixed(2).replace('.', ',') + ' €'; });

  /* ---------- panier (gardé dans ce navigateur) ---------- */
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem('dd-cart') || '[]'); } catch (e) { cart = []; }
  const save = () => { try { localStorage.setItem('dd-cart', JSON.stringify(cart)); } catch (e) {} };
  const FMT = { unite: ['Canette', D.prix.unite, 'face'], pack: ['Pack x6', D.prix.pack, 'face'], mix: ['Pack Mix x6', D.prix.mix, 'face'] };
  const label = (it) => it.fmt === 'mix' ? 'Pack Mix x6' : `${FMT[it.fmt][0]} ${H[it.h].nom}`;
  function renderCart() {
    const n = cart.reduce((s, i) => s + i.q, 0), tot = cart.reduce((s, i) => s + i.q * FMT[i.fmt][1], 0);
    $$('[data-count]').forEach(e => e.textContent = n);
    const ul = $('[data-items]');
    ul.innerHTML = cart.map((it, k) => `<li><img src="assets/img/${it.fmt === 'mix' ? 'camion' : it.fmt === 'pack' ? 'camion_' + it.h : it.h + '_face'}.webp" alt=""><div><b>${esc(label(it))}</b><span>${it.q} × ${eur(FMT[it.fmt][1])}</span></div><button class="btn btn-line" style="color:var(--ink);border-color:var(--ink);min-height:36px;padding:0 12px" type="button" data-rm="${k}" aria-label="Retirer ${esc(label(it))}">Retirer</button></li>`).join('');
    $('[data-empty]').hidden = cart.length > 0;
    $('[data-total]').textContent = eur(tot);
    $('[data-checkout]').hidden = !cart.length;
    $('[data-ship]').textContent = !cart.length ? '' : tot >= D.prix.franco ? 'La livraison est offerte.' : `Plus que ${eur(D.prix.franco - tot)} pour la livraison offerte.`;
  }
  let tt;
  function add(h, fmt, q = 1) {
    const key = fmt === 'mix' ? 'mix' : h;
    const f = cart.find(i => i.h === key && i.fmt === fmt);
    if (f) f.q += q; else cart.push({ h: key, fmt, q });
    save(); renderCart();
    const c = $('.cart'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
    const t = $('.toast'); $('[data-toast]').textContent = `${q > 1 ? q + ' × ' : ''}${label({ h, fmt })} ajouté${fmt === 'unite' ? 'e' : ''} au panier. RAAAWR !`;
    t.hidden = false; clearTimeout(tt); tt = setTimeout(() => t.hidden = true, 3600);
    return key;
  }
  const drawer = $('#drawer');
  let lastFocus;
  const openCart = () => { $('.toast').hidden = true; lastFocus = document.activeElement; drawer.hidden = false; $('[data-close]', drawer).focus(); document.body.style.overflow = 'hidden'; };
  const closeCart = () => { drawer.hidden = true; document.body.style.overflow = ''; lastFocus && lastFocus.focus(); };
  $('.cart').addEventListener('click', openCart);
  $('[data-open-cart]').addEventListener('click', () => { $('.toast').hidden = true; openCart(); });
  $('[data-close]', drawer).addEventListener('click', closeCart);
  drawer.addEventListener('click', e => { if (e.target === drawer) closeCart(); const rm = e.target.closest('[data-rm]'); if (rm) { cart.splice(+rm.dataset.rm, 1); save(); renderCart(); } });
  $('[data-checkout]').addEventListener('click', () => { $('[data-ship]').textContent = 'Le paiement arrive dans la vraie version. DD garde ton panier au chaud.'; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!drawer.hidden) closeCart(); if (!menu.hidden) closeMenu(); } });

  /* ---------- menu mobile ---------- */
  const menu = $('#menu'), burger = $('.burger');
  const closeMenu = () => { menu.hidden = true; burger.setAttribute('aria-expanded', 'false'); burger.focus(); };
  burger.addEventListener('click', () => { menu.hidden = false; burger.setAttribute('aria-expanded', 'true'); $('.x', menu).focus(); });
  $('.x', menu).addEventListener('click', closeMenu);
  $$('a', menu).forEach(a => a.addEventListener('click', () => { menu.hidden = true; burger.setAttribute('aria-expanded', 'false'); }));

  /* ---------- newsletter ---------- */
  const nl = $('[data-nl]');
  if (nl) nl.addEventListener('submit', e => {
    e.preventDefault();
    const inp = $('input', nl), msg = $('.nl-msg', nl), box = $('.nl', nl), v = inp.value.trim();
    const set = (st, t) => { box.dataset.state = st; msg.dataset.state = st; msg.textContent = t; inp.setAttribute('aria-invalid', st === 'err'); };
    if (!v) { set('err', 'Écris ton adresse e-mail pour rejoindre la bande.'); inp.focus(); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { set('err', 'Cette adresse ne ressemble pas à un e-mail : vérifie le @ et le point.'); inp.focus(); return; }
    set('ok', 'Bienvenue dans la bande. Un e-mail de confirmation arrive dans ta boîte.'); inp.value = '';
  });

  const theme = (el, h) => { const x = H[h]; el.style.setProperty('--a', x.a); el.style.setProperty('--b', x.b); el.dataset.forme = x.forme; $$('.shapes .sh', el).forEach(s => s.classList.toggle('on', s.dataset.s === h)); const g = $('[data-ghost]', el); if (g) g.textContent = x.nom; };
  const swap = (els, fn) => {
    if (reduce) return fn();
    els.forEach(e => e.classList.add('out'));
    setTimeout(() => { fn(); requestAnimationFrame(() => els.forEach(e => e.classList.remove('out'))); }, 220);
  };

  /* =============== accueil =============== */
  if (document.body.dataset.page === 'home') {
    const sec = $('.hum'), slider = $('#slider'), N = D.ordre.length;
    let cur = 'colere', anim = null;
    const paint = (h) => {
      sec.style.setProperty('--a', H[h].a); sec.style.setProperty('--b', H[h].b);
      $$('.shapes .sh').forEach(el => el.classList.toggle('on', el.dataset.s === h));
    };
    const setH = (h) => {
      if (h === cur) return; cur = h;
      const x = H[h], i = D.ordre.indexOf(h);
      paint(h);
      $$('.hum-list button').forEach(b => b.setAttribute('aria-pressed', b.dataset.h === h));
      slider.setAttribute('aria-valuetext', x.nom);
      swap($$('.swap', sec), () => {
        $('[data-ghost]', sec).textContent = x.nom;
        $('[data-idx]').textContent = '0' + (i + 1);
        $('[data-nom]', sec).textContent = x.nom;
        $('[data-q]', sec).textContent = x.question;
        $('[data-cri]', sec).textContent = x.cri;
        $('[data-gouts]', sec).textContent = x.gouts;
        $('[data-pack-link]').href = `produit.html#${h}-pack`;
      });
      $('.hum-can img').src = `assets/img/${h}_face.webp`;
      const c3 = $('#can-hum'); c3.dataset.h = h; c3.setAttribute('aria-label', `Canette ${x.nom} en 3D, fais-la tourner en la faisant glisser`);
      document.dispatchEvent(new CustomEvent('dd:humeur', { detail: { h, target: '#can-hum' } }));
    };
    /* va vers une humeur : bascule nette (fond + forme qui tourne), le curseur glisse jusqu'à sa place */
    const goTo = (i) => {
      cancelAnimationFrame(anim);
      setH(D.ordre[i]);
      const v0 = +slider.value, t0 = performance.now(), dur = reduce ? 1 : 450;
      const step = (t) => {
        const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        slider.value = v0 + (i - v0) * e;
        if (k < 1) anim = requestAnimationFrame(step);
      };
      anim = requestAnimationFrame(step);
    };
    $$('.hum-list button').forEach(b => b.addEventListener('click', () => goTo(D.ordre.indexOf(b.dataset.h))));
    slider.addEventListener('input', () => {
      cancelAnimationFrame(anim);
      setH(D.ordre[Math.round(+slider.value)]);
    });
    slider.addEventListener('change', () => goTo(Math.round(+slider.value)));
    slider.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
      const i = D.ordre.indexOf(cur);
      if (d) { e.preventDefault(); goTo(Math.min(N - 1, Math.max(0, i + d))); }
      else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); goTo(e.key === 'Home' ? 0 : N - 1); }
    });
    paint(cur);
    $('[data-add-unit]').addEventListener('click', () => add(cur, 'unite'));
    /* hero : fiche produit au survol d'une canette */
    const hero = $('.hero'), cansBox = $('.cans'), hover = matchMedia('(hover: hover) and (min-width: 701px)');
    $$('[data-hero-can]').forEach(a => {
      const x = H[a.dataset.h], card = document.createElement('div');
      card.className = 'hcard'; card.id = 'hc-' + a.dataset.h; card.setAttribute('role', 'tooltip');
      card.style.setProperty('--d', x.dot);
      card.innerHTML = `<h3><i></i>${esc(x.nom)}</h3><p class="q">${esc(x.question)}</p><p class="g">${esc(x.gouts)}</p><div class="row"><span class="px nb">${eur(D.prix.unite)}</span><a class="btn btn-ink" href="produit.html#${a.dataset.h}" tabindex="-1">Voir la canette</a></div>`;
      hero.appendChild(card);
      a.setAttribute('aria-describedby', card.id); a.setAttribute('aria-label', `Canette ${x.nom}`);
      let timer;
      const place = () => {
        const hb = hero.getBoundingClientRect(), cb = cansBox.getBoundingClientRect(), ar = a.getBoundingClientRect();
        card.style.width = Math.max(190, Math.min(260, (hb.width - cb.width) / 2 - 24)) + 'px'; const w = card.offsetWidth;
        const left = a.dataset.side === 'left' ? cb.left - hb.left - w - 8 : cb.right - hb.left + 8;
        card.style.left = Math.max(12, Math.min(hb.width - w - 12, left)) + 'px';
        card.style.top = Math.max(90, ar.top - hb.top + ar.height * 0.12) + 'px';
        card.style.setProperty('--o', a.dataset.side === 'left' ? 'right center' : 'left center');
      };
      const show = () => { clearTimeout(timer); if (!hover.matches && !a.matches(':focus-visible')) return; place(); card.classList.add('on'); document.dispatchEvent(new CustomEvent('dd:herohover', { detail: { h: a.dataset.h, on: true } })); };
      const hide = () => { timer = setTimeout(() => { card.classList.remove('on'); document.dispatchEvent(new CustomEvent('dd:herohover', { detail: { h: a.dataset.h, on: false } })); }, 140); };
      a.addEventListener('pointerenter', show); a.addEventListener('pointerleave', hide);
      a.addEventListener('focus', show); a.addEventListener('blur', hide);
      card.addEventListener('pointerenter', () => clearTimeout(timer)); card.addEventListener('pointerleave', hide);
    });
    $('[data-revs]').innerHTML = D.avisAccueil.map(([q, a, w]) => `<figure class="rev glass-d" style="margin:0"><span class="stars" aria-label="5 étoiles sur 5">★★★★★</span><blockquote style="margin:0"><q>${esc(q)}</q></blockquote><figcaption><cite>${esc(a)} · ${esc(w)}</cite></figcaption></figure>`).join('');
  }

  /* =============== page produit =============== */
  if (document.body.dataset.page === 'produit') {
    const sec = $('.pdp-hero');
    const VUES = [['dessus', 'vue du dessus'], ['dos_ingredients', 'dos, ingrédients'], ['dos_nutrition', 'dos, valeurs nutritionnelles'], ['trois_quarts', 'trois quarts'], ['penchee_droite', 'penchée']];
    const ANGLES = { dessus: [0, 28], dos_ingredients: [130, 0], dos_nutrition: [-130, 0], trois_quarts: [0, 9], penchee_droite: [28, -12] };
    let h = 'colere', fmt = 'pack', q = 1, view = 'trois_quarts';
    const parse = () => {
      const [a, b] = (location.hash.slice(1) || 'colere').split('-');
      h = H[a] ? a : 'colere';
      if (['unite', 'pack', 'mix'].includes(b)) fmt = b;
    };
    const setMain = () => {
      const m = $('[data-main]'), x = H[h], box = $('#can-pdp');
      box.classList.toggle('is-mix', fmt === 'mix');
      if (fmt === 'mix') { m.src = 'assets/img/camion.webp'; m.alt = 'Pack mix DinoDrink : le camion avec les six humeurs'; m.classList.add('wide', 'truck'); return; }
      m.classList.remove('wide', 'truck');
      m.src = `assets/img/${h}_${view}.webp`; m.alt = `Canette ${x.nom}, ${VUES.find(v => v[0] === view)[1]}`;
    };
    const price = () => fmt === 'unite' ? D.prix.unite : fmt === 'mix' ? D.prix.mix : D.prix.pack;
    const renderBuy = () => {
      const x = H[h];
      $$('[data-fmt]').forEach(b => b.setAttribute('aria-pressed', b.dataset.fmt === fmt));
      const title = fmt === 'mix' ? 'Pack Mix x6' : fmt === 'pack' ? `Pack ${x.nom}` : `Canette ${x.nom}`;
      $('[data-title]').textContent = title;
      $('[data-crumb]').textContent = fmt === 'unite' ? 'À l’unité' : fmt === 'mix' ? 'Pack mix' : 'Packs humeur';
      document.title = `${title} · DinoDrink`;
      $('[data-q]').textContent = q;
      $('[data-addpx]').textContent = eur(price() * q);
      setMain();
    };
    const render = () => {
      const x = H[h];
      theme(sec, h);
      $('#can-pdp').dataset.h = h;
      document.dispatchEvent(new CustomEvent('dd:humeur', { detail: { h, target: '#can-pdp' } }));
      $$('[data-nom]').forEach(e => e.textContent = x.nom);
      $('[data-rate]').textContent = `${x.note_avis} · ${x.nb_avis} avis`;
      $('[data-tag]').innerHTML = x.accroche;
      $('[data-desc]').textContent = x.desc;
      $('[data-sw]').innerHTML = D.ordre.map(k => `<a href="#${k}-${fmt}" style="--d:${H[k].dot}" aria-label="${H[k].nom}"${k === h ? ' aria-current="true"' : ''}></a>`).join('');
      $('[data-thumbs]').innerHTML = VUES.map(([v, l]) => `<li><button type="button" data-v="${v}" aria-pressed="${v === view}" aria-label="Voir ${l}"><img src="assets/img/${h}_${v}.webp" alt="" width="76" height="76"></button></li>`).join('');
      $('[data-note]').textContent = x.note;
      $('[data-ing]').innerHTML = x.ingr.map(([i, n, d]) => `<article class="glass-c"><span class="pic"><img src="assets/svg/p_${i}.svg" alt="" width="40" height="40"></span><h3>${esc(n)}</h3><p>${esc(d)}</p></article>`).join('');
      $('[data-bars]').innerHTML = Object.entries(x.profil).map(([k, v]) => `<span>${esc(k)}</span><span class="bar" role="meter" aria-label="${esc(k)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${v}"><i style="--w:${v}%"></i></span>`).join('');
      document.dispatchEvent(new Event('dd:bars'));
      $('[data-liste]').textContent = x.liste;
      $('[data-nut]').innerHTML = D.nutrition.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('');
      const pi = $('[data-packimg]'); pi.src = `assets/img/camion_${h}.webp`; pi.alt = `Pack humeur ${x.nom} : le camion DinoDrink`;
      $('[data-revlabel]').textContent = `★ ${x.note_avis}/5 · ${x.nb_avis} avis sur la ${x.nom}`.replace('sur la Amour', 'sur l’Amour');
      $('[data-rail]').innerHTML = x.avis.concat(D.avisAccueil.slice(1, 2).map(a => [a[0], a[1], a[2], 5])).map(([t, a, w, s]) => `<figure class="rev glass-c" style="margin:0"><span class="stars" aria-label="${s} étoiles sur 5">${'★'.repeat(s)}${'☆'.repeat(5 - s)}</span><blockquote style="margin:0"><q>${esc(t)}</q></blockquote><figcaption><cite>${esc(a)} · ${esc(w)}</cite></figcaption></figure>`).join('');
      $('[data-others]').innerHTML = D.ordre.filter(k => k !== h).map(k => { const y = H[k]; return `<a class="ocard" href="#${k}-unite" style="--c1:${y.c1};--c2:${y.c2}"><div class="ph"><img src="assets/img/${k}_face.webp" alt="" width="560" height="1260" loading="lazy"></div><h3>${y.nom}</h3><p>${esc(y.question)}</p><div class="px"><span class="nb">${eur(D.prix.unite)}</span><span class="plus" aria-hidden="true">+</span></div><span class="sr">Voir la canette ${y.nom}</span></a>`; }).join('');
      renderBuy();
    };
    const bars = $('[data-bars]'); let barsSeen = false;
    new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { barsSeen = true; bars.classList.add('in'); o.disconnect(); } }), { threshold: 0.4 }).observe(bars);
    const replayBars = () => { if (!barsSeen) return; bars.classList.remove('in'); void bars.offsetWidth; requestAnimationFrame(() => bars.classList.add('in')); };
    document.addEventListener('dd:bars', replayBars);
    const stage = $('.stage');
    const centre = () => { const a = sec.getBoundingClientRect(), b = stage.getBoundingClientRect(); sec.style.setProperty('--sx', ((b.left + b.width / 2 - a.left) / a.width * 100).toFixed(2) + '%'); sec.style.setProperty('--sy', ((b.top + b.height / 2 - a.top) / a.height * 100).toFixed(2) + '%'); };
    new ResizeObserver(centre).observe(sec);
    const go = () => { parse(); render(); };
    window.addEventListener('hashchange', () => { go(); if (!reduce) window.scrollTo({ top: 0, behavior: 'smooth' }); else window.scrollTo(0, 0); });
    $('[data-thumbs]').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; view = b.dataset.v; if (fmt === 'mix') fmt = 'pack'; $$('[data-v]').forEach(x => x.setAttribute('aria-pressed', x === b)); renderBuy(); const [yaw, tilt] = ANGLES[view]; document.dispatchEvent(new CustomEvent('dd:vue', { detail: { yaw, tilt, target: '#can-pdp' } })); });
    $$('[data-fmt]').forEach(b => b.addEventListener('click', () => { fmt = b.dataset.fmt; renderBuy(); $$('[data-sw] a').forEach(a => a.href = a.href.replace(/-(unite|pack|mix)$/, '-' + fmt)); }));
    $$('[data-qty]').forEach(b => b.addEventListener('click', () => { q = Math.min(24, Math.max(1, q + +b.dataset.qty)); renderBuy(); }));
    $('[data-add]').addEventListener('click', () => add(h, fmt, q));
    go();
  }
  /* ---------- apparitions au scroll (DD, + DD, RAAAWR) ---------- */
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { threshold: 0.35 });
  $$('.team, .rawr').forEach(el => seen.observe(el));

  /* ---------- FAQ : ouverture et fermeture qui se déroulent ---------- */
  $$('.faq details').forEach(d => {
    const sum = $('summary', d);
    let a = null;
    sum.addEventListener('click', e => {
      e.preventDefault();
      if (reduce) { d.open = !d.open; return; }
      const from = d.offsetHeight;
      if (a) a.cancel();
      const closing = d.open && !d.classList.contains('closing');
      if (closing) {
        d.classList.add('closing');
        a = d.animate({ height: [from + 'px', sum.offsetHeight + 'px'] }, { duration: 380, easing: 'cubic-bezier(.4,0,.2,1)' });
        a.onfinish = () => { d.open = false; d.classList.remove('closing'); a = null; };
      } else {
        d.classList.remove('closing');
        d.open = true;
        const to = d.offsetHeight;
        a = d.animate({ height: [from + 'px', to + 'px'] }, { duration: 420, easing: 'cubic-bezier(.23,1,.32,1)' });
        a.onfinish = () => { a = null; };
      }
    });
  });
  renderCart();
}
