(function () {
  var M = window.MOROZ, DATA = window.MOROZ_PROJECTS || [];
  var wrap = document.getElementById('reels');

  var SV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"';
  var IC = {
    heart: SV + '><path d="M12 19.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 6.7a4.3 4.3 0 0 1 7.5 2.6c0 5.6-7.5 10.2-7.5 10.2Z"/></svg>',
    share: SV + '><path d="M20.5 3.5 10.5 13.5"/><path d="M20.5 3.5 14 20.5l-3.5-7-7-3.5 17-6.5Z"/></svg>',
    close: SV + '><path d="M6 6l12 12M18 6 6 18"/></svg>',
    ig: SV + '><rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.6"/><path d="M16.8 7.2h.01"/></svg>',
    link: SV + '><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
    full: SV + '><path d="M14 4h6v6M10 20H4v-6M20 4l-6.5 6.5M4 20l6.5-6.5"/></svg>',
    about: SV + '><rect x="5" y="4" width="14" height="16" rx="2.5"/><path d="M9 9h6M9 12.5h6M9 16h3.5"/></svg>',
    off: SV + ' class="off-ic"><path d="M11 5.5 6.5 9H4v6h2.5l4.5 3.5v-13Z"/><path d="m15.5 9.5 5 5M20.5 9.5l-5 5"/></svg>',
    on: SV + ' class="on-ic"><path d="M11 5.5 6.5 9H4v6h2.5l4.5 3.5v-13Z"/><path d="M15 9a4.2 4.2 0 0 1 0 6M17.8 6.5a8 8 0 0 1 0 11"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M8.5 5.8v12.4L18.5 12z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="5" width="4" height="14" rx="1.6"/><rect x="13.5" y="5" width="4" height="14" rx="1.6"/></svg>',
    up: SV + '><path d="M12 19V5"/><path d="M6 11l6-6 6 6"/></svg>',
    down: SV + '><path d="M12 5v14"/><path d="M6 13l6 6 6-6"/></svg>'
  };

  // AVIF/WebP <picture> (see MOROZ_PIC in projects-data.js); plain <img> if the helper is missing.
  var PIC = window.MOROZ_PIC, COVER_W = PIC ? PIC.COVER_W : 0, TILE_SIZES = '(max-width: 720px) 150px, 230px';
  function pic(src, w, sizes, attrs, lazy) {
    return PIC ? PIC(src, w, sizes, attrs, lazy) : '<img ' + (lazy ? 'data-src' : 'src') + '="' + src + '"' + attrs + '>';
  }
  function projUrl(p) { return new URL('projects/' + p.slug + '/', document.baseURI).href; }
  function tgShare(p) { return 'https://t.me/share/url?url=' + encodeURIComponent(projUrl(p)) + '&text=' + encodeURIComponent(M.pick(p.title)); }

  var likes = [];
  try { likes = JSON.parse(M.store.get('moroz-likes') || '[]'); } catch (e) {}

  var N = DATA.length;
  var ORDER = N > 1 ? [N - 1].concat(DATA.map(function (_, k) { return k; }), [0]) : [0];
  wrap.innerHTML = ORDER.map(function (pi, i) {
    var p = DATA[pi], real = N < 2 || (i > 0 && i <= N);
    var num = String(pi + 1).padStart(2, '0') + ' / ' + String(N).padStart(2, '0');
    return '<section class="reel"' + (real ? ' id="' + p.slug + '"' : '') + ' data-i="' + i + '" data-p="' + pi + '">' +
      '<div class="media">' +
      '<div class="frame">' +
        '<video playsinline loop muted preload="none"></video>' +
        '<span class="ph-title"></span>' +
        '<button class="tap" type="button" aria-label="Play / pause"></button>' +
        '<span class="flash"></span>' +
        '<div class="cap"><p class="cap-meta"></p><h2 class="c-title"></h2><p class="cap-text"></p>' +
          '<a class="c-open" href="projects/' + p.slug + '/"><span class="link" data-i18n="openProject"></span>' + SV + ' class="works-ic"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg></a></div>' +
        '<div class="bar"><i></i></div><span class="bar-tip" aria-hidden="true"><video muted playsinline preload="none"></video><b></b></span>' +
        '<aside class="desc" aria-hidden="true">' +
          '<span class="desc-grip" aria-hidden="true"></span>' +
          '<button class="desc-close" type="button" aria-label="Закрыть">' + IC.close + '</button>' +
          '<p class="sheet-title" data-i18n="share"></p>' +
          '<div class="sheet-list">' +
            '<a class="sheet-item" href="' + tgShare(p) + '" target="_blank" rel="noopener"><span class="sheet-ic">' + IC.share + '</span><span class="link">Telegram</span></a>' +
            '<button class="sheet-item share-ig" type="button"><span class="sheet-ic">' + IC.ig + '</span><span class="link">Instagram</span></button>' +
            '<button class="sheet-item share-copy" type="button"><span class="sheet-ic">' + IC.link + '</span><span class="link" data-i18n="copyLink"></span></button>' +
          '</div>' +
        '</aside>' +
      '</div>' +
      '<div class="acts">' +
        '<div class="act-top"><span class="act-count">' + num + '</span>' +
          '<div class="arrows"><button class="arrow prev" type="button" aria-label="Previous project">' + IC.up + '</button>' +
          '<button class="arrow next" type="button" aria-label="Next project">' + IC.down + '</button></div></div>' +
        '<div class="act-snd"><button class="act sound" type="button"><span class="ic">' + IC.off + IC.on + '</span><span data-i18n="sound"></span></button></div>' +
        '<div class="act-list">' +
        '<button class="act like" type="button" aria-pressed="' + (likes.indexOf(p.slug) > -1) + '"><span class="ic">' + IC.heart + '<span class="act-num" hidden></span></span><span data-i18n="like"></span></button>' +
        '<button class="act about" type="button" aria-expanded="false"><span class="ic">' + IC.about + '</span><span data-i18n="description"></span></button>' +
        '<button class="act share" type="button" aria-expanded="false"><span class="ic">' + IC.share + '</span><span data-i18n="share"></span></button>' +
        '</div>' +
      '</div>' +
      '</div>' +
    '</section>';
  }).join('');

  var reels = [].slice.call(wrap.querySelectorAll('.reel'));
  var probe = document.createElement('div');
  probe.className = 'grid12 grid12-probe'; probe.setAttribute('aria-hidden', 'true');
  probe.innerHTML = '<i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>';
  document.body.appendChild(probe);
  function gridCol() {
    var c = probe.children, w = c[0].getBoundingClientRect().width;
    if (w) document.body.style.setProperty('--colw', w.toFixed(3) + 'px');
  }
  gridCol();
  addEventListener('resize', gridCol);
  function proj(i) { return DATA[+reels[i].dataset.p]; }
  function isClone(i) { return N > 1 && (i === 0 || i === N + 1); }

  function fillText() {
    reels.forEach(function (el, i) {
      var p = proj(i);
      el.querySelector('.c-title').textContent = M.pick(p.title);
      var meta = [M.pick(p.category), p.year].filter(Boolean).join(' · ');
      var metaEl = el.querySelector('.cap-meta'), textEl = el.querySelector('.cap-text');
      metaEl.textContent = meta; metaEl.hidden = !meta;
      textEl.textContent = M.pick(p.text); textEl.hidden = !M.pick(p.text);
      el.querySelector('.ph-title').textContent = M.pick(p.title);
      el.querySelectorAll('[data-i18n]').forEach(function (n) { n.textContent = M.t(n.dataset.i18n); });
    });
    M.roll(wrap);
  }
  fillText();
  document.addEventListener('moroz:lang', fillText);
  DATA.forEach(function (p, k) { paintLike(k); });

  // Постер ролика ставится, только когда ролик нужен (раньше постеры всех 20 роликов — около 2 МБ JPG — грузились сразу,
  // даже в режиме сетки). Формат и ширину выбирает браузер через <picture> (AVIF/WebP в 2–4 раза легче JPG),
  // в <video> идёт уже загруженный адрес
  function setPoster(v, p) {
    if (v.dataset.poster || !p.poster) return;
    v.dataset.poster = '1';
    if (!PIC || !/^media\/.+\.jpe?g$/i.test(p.poster)) { v.poster = p.poster; return; }
    var box = document.createElement('div');
    box.innerHTML = PIC(p.poster, p.posterW || COVER_W, '(max-width: 720px) 100vw, (max-width: 960px) 50vw, 34vw', ' alt=""');
    var img = box.querySelector('img');
    img.onload = function () { if (!v.poster) v.poster = img.currentSrc || img.src; };
    img.onerror = function () { if (!v.poster) v.poster = p.poster; };
  }
  // soft — соседний ролик: только постер и начало файла (метаданные); целиком качается тот, что на экране
  function ensure(i, soft) {
    var el = reels[i];
    if (!el) return null;
    var v = el.querySelector('.frame > video');
    if (!v.dataset.ready) {
      v.dataset.ready = '1';
      v.addEventListener('play', function () { if (v !== current()) { v.muted = true; v.pause(); } });
      v.addEventListener('error', function () { el.querySelector('.frame').classList.add('missing'); });
      setPoster(v, proj(i));
      v.preload = soft ? 'metadata' : 'auto';
      v.src = proj(i).video;
      M.loader(el.querySelector('.frame'), v);
    } else if (!soft && v.preload !== 'auto') v.preload = 'auto';
    return v;
  }
  // Ролики грузятся и играют, только когда открыт режим роликов: в режиме сетки они скрыты, а раньше три ролика
  // (около 10 МБ) качались впустую, и обложки сетки ждали своей очереди
  var railReady = false;
  function wakeReels() {
    if (!railReady) {
      railReady = true;
      [].forEach.call(railList.querySelectorAll('[data-srcset], [data-src]'), function (n) {
        if (n.dataset.srcset) { n.srcset = n.dataset.srcset; n.removeAttribute('data-srcset'); }
        if (n.dataset.src) { n.src = n.dataset.src; n.removeAttribute('data-src'); }
      });
    }
    var v = ensure(active);
    ensure(active + 1, true); ensure(active - 1, true);
    if (v) playSound(v);
  }

  var active = -1, muted = true, locked = false, unlockedBySound = false;
  function current() { return reels[active] && reels[active].querySelector('.frame > video'); }
  function playSound(v) {
    v.muted = muted;
    var pr = v.play();
    if (!pr || !pr.catch) return;
    pr.catch(function (err) {
      if (muted || v !== current() || (err && err.name === 'AbortError')) return;
      locked = true;
      v.muted = true;
      v.play().catch(function () {});
    });
  }
  function unlock(e) {
    if (!locked) return;
    locked = false;
    unlockedBySound = !!(e.target.closest && e.target.closest('.sound'));
    var v = current();
    if (v && !muted) { v.muted = false; v.play().catch(function () {}); }
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (t) { document.addEventListener(t, unlock, true); });
  function glow(hex) {
    var n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn, h = 0, s = 0;
    if (d) {
      s = d / (1 - Math.abs(2 * l - 1));
      h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    }
    h = (h * 60 + 360) % 360; s = Math.min(s, 0.85); l = Math.min(Math.max(l, 0.42), 0.55);
    var c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2, rgb;
    rgb = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
    return rgb.map(function (v) { return (v + m) * 255; });
  }
  var ambCv = document.querySelector('.ambient canvas'), ambCtx = ambCv.getContext('2d');
  var col = [58, 58, 58], colTo = col.slice(), ambSlug = null;
  function ambSize() {
    var k = 0.12;
    ambCv.width = Math.round(innerWidth * k); ambCv.height = Math.round(innerHeight * k);
  }
  ambSize();
  addEventListener('resize', ambSize);
  function ambient(p) {
    if (p.slug === ambSlug) return;
    var first = ambSlug === null;
    ambSlug = p.slug;
    colTo = glow((p.colors || [])[0] || '#3a3a3a');
    if (first) col = colTo.slice();
  }
  var DOTS = 11, still = matchMedia('(prefers-reduced-motion: reduce)').matches, ambT0 = performance.now(), ambLast = ambT0;
  var ambOdd = false;
  function drawAmbient(now) {
    if (!still && (document.hidden || (ambOdd = !ambOdd))) { requestAnimationFrame(drawAmbient); return; }
    var time = still ? 2 : (now - ambT0) / 1000 * 0.55, dt = Math.min(now - ambLast, 64); ambLast = now;
    for (var k = 0; k < 3; k++) col[k] += (colTo[k] - col[k]) * (1 - Math.exp(-dt / 400));
    var w = ambCv.width, h = ambCv.height, R = Math.min(w, h) * 0.42, cx = w / 2, cy = h / 2, big = Math.max(w, h);
    var ctx = ambCtx, rgb = col.map(Math.round).join(',');
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
    for (var q = 0; q < DOTS; q++) {
      var ang = q / DOTS * Math.PI * 2 + time * (0.25 + (q % 3) * 0.08) * (q % 2 ? 1 : -1);
      var dist = R * (0.55 + 0.45 * Math.sin(time * 0.9 + q * 2.1)) * 1.15;
      var x = cx + Math.cos(ang) * dist + Math.sin(time * 1.3 + q) * R * 0.12;
      var y = cy + Math.sin(ang) * dist + Math.cos(time * 1.1 + q * 1.7) * R * 0.12;
      var dr = big * (0.19 + 0.04 * Math.sin(time * 2 + q));
      var g = ctx.createRadialGradient(x, y, 0, x, y, dr);
      g.addColorStop(0, 'rgba(' + rgb + ',.24)');
      g.addColorStop(0.45, 'rgba(' + rgb + ',.11)');
      g.addColorStop(1, 'rgba(' + rgb + ',0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - dr, y - dr, dr * 2, dr * 2);
    }
    if (!still) requestAnimationFrame(drawAmbient);
  }
  requestAnimationFrame(drawAmbient);
  var rail = document.createElement('nav'), railList = document.createElement('div');
  rail.className = 'rail'; rail.setAttribute('aria-label', 'Проекты');
  railList.className = 'rail-list';
  var railCopies = N > 1 ? 3 : 1, railHtml = '';
  for (var rc = 0; rc < railCopies; rc++) railHtml += DATA.map(function (p, k) {
    var src = p.previewPoster || p.poster || '';
    return '<button class="rail-item" type="button" data-p="' + k + '"' + (rc !== 1 && railCopies > 1 ? ' tabindex="-1" aria-hidden="true"' : '') + ' aria-label="' + M.esc(M.pick(p.title)) + '">' + (src ? pic(src, p.posterW || COVER_W, '10vw', ' alt="" loading="lazy" draggable="false"', true) : '') +
      '<span class="rail-num" aria-hidden="true">' + String(k + 1).padStart(2, '0') + ' / ' + String(N).padStart(2, '0') + '</span></button>';
  }).join('');
  railList.innerHTML = railHtml;
  rail.appendChild(railList);
  document.body.appendChild(rail);
  var railItems = [].slice.call(railList.children), railFrame = 0, railHold = null;
  function railSync() {
    railFrame = 0;
    var a0 = railItems[0], a1 = railItems[1];
    if (!a0 || !wrap.clientHeight) return;
    var step = a1 ? a1.offsetTop - a0.offsetTop : 0, f = railHold !== null ? railHold : wrap.scrollTop / wrap.clientHeight;
    var idx = railCopies > 1 ? N + f - 1 : 0;
    railList.style.transform = 'translateY(' + (rail.clientHeight / 2 - (a0.offsetTop + idx * step + a0.offsetHeight / 2)).toFixed(1) + 'px)';
  }
  function railAsk() { if (!railFrame) railFrame = requestAnimationFrame(railSync); }
  function railTo(pi) {
    railItems.forEach(function (b) { var on = +b.dataset.p === pi; b.classList.toggle('is-on', on); b.setAttribute('aria-current', on ? 'true' : 'false'); });
    railSync();
  }
  wrap.addEventListener('scroll', railAsk, { passive: true });
  rail.dataset.cursor = 'drag';
  var grab = null;
  function railStep() { var a0 = railItems[0], a1 = railItems[1]; return a1 ? a1.offsetTop - a0.offsetTop : 1; }
  function railWrap(f) { if (N < 2) return 0; while (f < 0.5) f += N; while (f > N + 0.5) f -= N; return f; }
  function realReel(i) { return N < 2 ? 0 : ((Math.round(i) - 1) % N + N) % N + 1; }
  rail.addEventListener('mousedown', function (e) { if (e.button === 0) e.preventDefault(); });
  rail.addEventListener('selectstart', function (e) { e.preventDefault(); });
  rail.addEventListener('dragstart', function (e) { e.preventDefault(); });
  rail.addEventListener('pointerdown', function (e) {
    if (e.button !== 0 || moving) return;
    try { getSelection().removeAllRanges(); } catch (err) {}
    grab = { id: e.pointerId, y: e.clientY, f0: wrap.scrollTop / wrap.clientHeight, moved: false, v: 0, ly: e.clientY, lt: performance.now() };
  });
  rail.addEventListener('pointermove', function (e) {
    if (!grab || e.pointerId !== grab.id) return;
    var dy = e.clientY - grab.y;
    if (!grab.moved) {
      if (Math.abs(dy) < 5) return;
      grab.moved = true;
      try { rail.setPointerCapture(e.pointerId); } catch (err) {}
      rail.classList.add('is-grab');
      document.documentElement.classList.add('is-grabbing');
    }
    var now = performance.now(), dt = Math.max(1, now - grab.lt);
    grab.v = 0.8 * grab.v + 0.2 * ((e.clientY - grab.ly) / dt);
    grab.ly = e.clientY; grab.lt = now;
    railHold = railWrap(grab.f0 - dy / railStep());
    railSync();
  });
  function railRelease(e) {
    if (!grab || (e && e.pointerId !== grab.id)) return;
    var g = grab; grab = null;
    if (!g.moved) return;
    rail.classList.remove('is-grab');
    document.documentElement.classList.remove('is-grabbing');
    var fling = Math.max(-3, Math.min(3, -g.v * 220 / railStep()));
    railCommit(Math.round(railHold + fling));
  }
  var railEaseT = 0;
  function railCommit(i) {
    var to = realReel(i);
    clearTimeout(railEaseT);
    railList.classList.add('is-ease');
    railHold = i; railSync();
    wrap.style.scrollSnapType = 'none';
    wrap.scrollTop = reels[to].offsetTop;
    setActive(to); settle();
    wrap.style.scrollSnapType = '';
    railEaseT = setTimeout(function () {
      railList.classList.remove('is-ease'); void railList.offsetWidth;
      railHold = null; railSync();
    }, 480);
  }
  rail.addEventListener('pointerup', railRelease);
  rail.addEventListener('pointercancel', railRelease);
  var wheelT = 0;
  rail.addEventListener('wheel', function (e) {
    e.preventDefault();
    if (grab || moving) return;
    clearTimeout(railEaseT);
    railList.classList.remove('is-ease');
    var px = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * rail.clientHeight : e.deltaY;
    var base = railHold !== null ? railHold : wrap.scrollTop / wrap.clientHeight;
    railHold = railWrap(base + px / railStep());
    railSync();
    clearTimeout(wheelT);
    wheelT = setTimeout(function () { railCommit(Math.round(railHold)); }, 180);
  }, { passive: false });
  addEventListener('resize', railAsk);
  railList.addEventListener('click', function (e) {
    var b = e.target.closest('.rail-item');
    if (!b) return;
    var pi = +b.dataset.p, to = reels.findIndex(function (el, j) { return +el.dataset.p === pi && !isClone(j); });
    if (to > -1) go(to);
  });

  function setActive(i) {
    if (i === active) return;
    active = i;
    descOpen = false; showDesc();
    if (infoOpen && infoFor !== +reels[i].dataset.p) renderInfo(+reels[i].dataset.p);
    railTo(+reels[i].dataset.p);
    reels.forEach(function (el, j) {
      var v = el.querySelector('.frame > video');
      if (j !== i) { v.muted = true; if (v.dataset.ready) v.pause(); }
      el.classList.toggle('is-active', j === i);
    });
    if (!document.body.classList.contains('view-grid')) wakeReels();
    var p = proj(i);
    ambient(p);
    try { history.replaceState(null, '', location.pathname + location.search + '#' + p.slug); } catch (e) {}
  }

  function settle() {
    if (!isClone(active)) return;
    var from = reels[active].querySelector('.frame > video');
    var to = active === 0 ? N : 1;
    var tv = ensure(to);
    if (tv && from.currentTime) { try { tv.currentTime = from.currentTime; } catch (e) {} }
    wrap.scrollTop = reels[to].offsetTop;
    reels[to].classList.add('instant');
    setActive(to);
    void reels[to].offsetWidth;
    reels[to].classList.remove('instant');
  }

  var settleTimer;
  wrap.addEventListener('scroll', function () { clearTimeout(settleTimer); settleTimer = setTimeout(settle, 140); }, { passive: true });
  wrap.addEventListener('scrollend', settle);

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) setActive(+en.target.dataset.i); });
  }, { root: wrap, threshold: 0.6 });
  reels.forEach(function (el) { io.observe(el); });

  (function tick() {
    var el = reels[active];
    if (el) {
      var v = el.querySelector('.frame > video');
      if (v.duration) el.querySelector('.bar i').style.transform = 'scaleX(' + (v.currentTime / v.duration) + ')';
    }
    requestAnimationFrame(tick);
  })();

  function flash(el, icon) {
    var f = el.querySelector('.flash');
    f.innerHTML = icon;
    f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
  }
  function fmt(t) { t = Math.max(0, Math.floor(t)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); }
  function scrubTime(el, e) {
    var bar = el.querySelector('.bar'), v = el.querySelector('.frame video'), r = bar.getBoundingClientRect();
    if (!v.duration || !r.width) return null;
    return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * v.duration;
  }
  if (matchMedia('(hover: hover)').matches) reels.forEach(function (el, i) {
    var bar = el.querySelector('.bar'), tip = el.querySelector('.bar-tip'), pv = tip.querySelector('video'), want = null;
    pv.addEventListener('seeked', function () { if (want !== null && Math.abs(pv.currentTime - want) > 0.04) pv.currentTime = want; });
    bar.addEventListener('pointermove', function (e) {
      var t = scrubTime(el, e);
      if (t === null) return;
      if (!pv.src) { pv.src = proj(i).video; pv.preload = 'auto'; }
      var r = bar.getBoundingClientRect(), half = tip.offsetWidth / 2 + 6;
      tip.style.left = Math.min(Math.max(e.clientX - r.left, half), r.width - half) + 'px';
      tip.querySelector('b').textContent = fmt(t);
      want = t;
      if (!pv.seeking && pv.readyState) pv.currentTime = t;
      bar.classList.add('is-scrub');
    });
    bar.addEventListener('pointerleave', function () { bar.classList.remove('is-scrub'); want = null; });
  });

  function togglePlay(i) {
    var el = reels[i], v = el && el.querySelector('.frame > video');
    if (!v) return;
    if (v.paused) { v.play().catch(function () {}); flash(el, IC.play); }
    else { v.pause(); flash(el, IC.pause); }
  }
  function likeCount(p) { return (+p.likes || 0) + (likes.indexOf(p.slug) > -1 ? 1 : 0); }
  function paintLike(pi) {
    var p = DATA[pi], on = likes.indexOf(p.slug) > -1, n = likeCount(p);
    reels.forEach(function (el) {
      if (+el.dataset.p !== +pi) return;
      var b = el.querySelector('.like'), c = b.querySelector('.act-num');
      b.setAttribute('aria-pressed', String(on));
      c.textContent = n; c.hidden = !n;
    });
  }
  function setLike(i, onlyAdd) {
    var pi = reels[i].dataset.p, slug = DATA[pi].slug, k = likes.indexOf(slug);
    if (k > -1) { if (onlyAdd) return; likes.splice(k, 1); }
    else likes.push(slug);
    M.store.set('moroz-likes', JSON.stringify(likes));
    paintLike(pi);
  }
  var phone = matchMedia('(max-width: 720px)'), descOpen = false;
  function showDesc() {
    reels.forEach(function (el, j) {
      var on = descOpen && j === active;
      el.classList.toggle('is-desc', on);
      el.querySelector('.desc').setAttribute('aria-hidden', String(!on));
      el.querySelector('.share').setAttribute('aria-expanded', String(on));
    });
  }
  function closeDesc() { descOpen = false; showDesc(); }
  function copyLink(p, hint) {
    var url = projUrl(p), fallback = function () { M.toast(url); };
    try { navigator.clipboard.writeText(url).then(function () { M.toast(hint || M.t('copied')); }, fallback); } catch (err) { fallback(); }
  }
  function shareInstagram(p) {
    if (navigator.share && phone.matches) { navigator.share({ title: M.pick(p.title), url: projUrl(p) }).catch(function () {}); return; }
    copyLink(p, M.t('igHint'));
    window.open('https://www.instagram.com/direct/inbox/', '_blank', 'noopener');
  }

  var info = document.createElement('aside'), infoOpen = false, infoFor = -1;
  info.className = 'pinfo'; info.setAttribute('aria-hidden', 'true'); info.setAttribute('data-lenis-prevent', '');
  info.innerHTML = '<div class="pinfo-bar"><span class="pinfo-meta"></span><span class="pinfo-tools">' +
    '<a class="pinfo-btn pinfo-full" href="projects/" aria-label="' + M.esc(M.t('fullPage')) + '">' + IC.full + '</a>' +
    '<button class="pinfo-btn pinfo-close" type="button" aria-label="Закрыть">' + IC.close + '</button></span></div><div class="pinfo-body"></div>';
  var infoBg = document.createElement('div');
  infoBg.className = 'pinfo-bg'; infoBg.setAttribute('aria-hidden', 'true');
  document.body.appendChild(infoBg);
  document.body.appendChild(info);
  info.addEventListener('scroll', function () { info.classList.toggle('is-scrolled', info.scrollTop > 8); }, { passive: true });
  var infoOut = 0;
  var infoBody = info.querySelector('.pinfo-body'), infoClear = 0, infoNext = null;
  function tile(src, video) {
    return '<div class="pinfo-tile">' + (video ? '<video data-src="' + src + '" muted loop playsinline autoplay preload="metadata"></video>' : '<img data-src="' + src + '" alt="" decoding="async">') + '</div>';
  }
  function caseShots(p) {
    var c = (window.MOROZ_CASES || {})[p.slug];
    var imgs = c ? c.blocks.filter(function (b) { return b.img; }).slice(0, 4) : [];
    if (!imgs.length) return '';
    return '<section class="pinfo-sec pinfo-up" style="--d:.2"><p class="pinfo-label">' + M.esc(M.t('caseShots')) + '</p><div class="pinfo-case">' +
      imgs.map(function (b) { return pic(b.img, b.fw || b.w, '(max-width: 720px) 100vw, 50vw', ' width="' + b.w + '" height="' + b.h + '" alt="" decoding="async"', true); }).join('') + '</div></section>';
  }
  var infoOpening = false, infoWake = 0;
  function wakeMedia() {
    // document order: <source data-srcset> before its <img data-src>, so the sources are ready when the img loads
    infoBody.querySelectorAll('[data-srcset], [data-src]').forEach(function (m) {
      if (m.dataset.srcset) { m.srcset = m.dataset.srcset; m.removeAttribute('data-srcset'); }
      if (m.dataset.src) { m.src = m.dataset.src; m.removeAttribute('data-src'); if (m.play) m.play().catch(function () {}); }
    });
  }
  function renderInfo(pi) {
    var p = DATA[pi], next = DATA[(pi + 1) % N], meta = [M.pick(p.category), p.year].filter(Boolean).join(' · ');
    var links = [p.url && [p.url, M.t('projectSite')], p.behance && [p.behance, 'Behance']].filter(Boolean).map(function (l) {
      return '<a class="pinfo-link" href="' + M.esc(l[0]) + '" target="_blank" rel="noopener"><span class="link">' + M.esc(l[1]) + '</span>' + SV + ' class="works-ic"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg></a>';
    }).join('');
    infoFor = pi;
    info.querySelector('.pinfo-meta').textContent = meta || String(pi + 1).padStart(2, '0') + ' / ' + String(N).padStart(2, '0');
    info.querySelector('.pinfo-full').href = 'projects/' + p.slug + '/';
    infoBody.innerHTML = '<div class="end end--panel"><div class="end-stage">' +
      '<h2 class="pinfo-title"><span class="ln"><span class="in">' + M.esc(M.pick(p.title)) + '</span></span></h2>' +
      (M.pick(p.text) ? '<div class="pinfo-text pinfo-up" style="--d:.1">' + M.pick(p.text).split(/\n\s*\n/).map(function (t) { return '<p>' + M.esc(t.trim()) + '</p>'; }).join('') + '</div>' : '') +
      (links ? '<div class="pinfo-links pinfo-up" style="--d:.15">' + links + '</div>' : '') +
      caseShots(p) +
      '<section class="next pinfo-up" style="--d:.3" aria-label="' + M.esc(M.t('next')) + '"><a class="next-link" href="projects/' + next.slug + '/">' +
        '<span class="next-side">' + M.esc(M.t('next')) + '</span>' +
        '<span class="next-mark"><canvas aria-hidden="true"></canvas><span class="next-name next-name--proj">' + M.esc(M.pick(next.title)) + '</span></span>' +
        '<span class="next-side next-num">0%</span></a></section></div></div>';
    info.scrollTop = 0;
    M.roll(infoBody);
    if (infoNext) infoNext.destroy();
    if (!infoOpening) wakeMedia();
    infoNext = M.nextBlock(infoBody.querySelector('section.next'), info, function () { go(active + 1); });
  }
  function setInfo(open) {
    if (open && phone.matches) { location.href = 'projects/' + proj(active).slug + '/'; return; }
    infoOpen = open;
    clearTimeout(infoClear);
    clearTimeout(infoWake);
    if (open) {
      infoOpening = true;
      renderInfo(+reels[active].dataset.p);
      infoWake = setTimeout(function () { infoOpening = false; wakeMedia(); }, 2500);
    }
    else infoClear = setTimeout(function () { if (infoNext) { infoNext.destroy(); infoNext = null; } infoBody.innerHTML = ''; infoFor = -1; }, 700);
    document.body.classList.toggle('is-info', open);
    clearTimeout(infoOut); document.body.classList.toggle('info-out', !open);
    if (!open) infoOut = setTimeout(function () { document.body.classList.remove('info-out'); }, 1700);
    info.setAttribute('aria-hidden', String(!open));
    reels.forEach(function (el) { el.querySelector('.about').setAttribute('aria-expanded', String(open)); });
  }
  info.addEventListener('click', function (e) {
    if (e.target.closest('.pinfo-close')) setInfo(false);
    else if (e.target.closest('.next-link')) { e.preventDefault(); go(active + 1); }
  });
  reels.forEach(function (el) {
    var d = el.querySelector('.desc'), y0 = 0, t0 = 0, dy = 0, drag = false;
    d.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 || e.target.closest('a, button') || d.scrollTop > 0) return;
      drag = true; y0 = e.clientY; t0 = performance.now(); dy = 0;
      d.setPointerCapture(e.pointerId);
      d.classList.add('is-drag');
    });
    d.addEventListener('pointermove', function (e) {
      if (!drag) return;
      dy = Math.max(0, e.clientY - y0);
      d.style.transform = 'translateY(' + dy + 'px)';
    });
    function end() {
      if (!drag) return;
      drag = false;
      d.classList.remove('is-drag');
      var fast = dy / Math.max(1, performance.now() - t0) > 0.6;
      d.style.transform = '';
      if (dy > 80 || (fast && dy > 20)) closeDesc();
    }
    d.addEventListener('pointerup', end);
    d.addEventListener('pointercancel', end);
  });

  function toggleDesc() { descOpen = !descOpen; showDesc(); }

  var DUR = 1000, moving = false;
  function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function go(i, dur) {
    if (moving || i < 0 || i >= reels.length || (i === active && wrap.scrollTop === reels[i].offsetTop)) return;
    moving = true;
    wrap.style.scrollSnapType = 'none';
    var from = wrap.scrollTop, to = reels[i].offsetTop, t0 = performance.now(), D = dur || DUR;
    (function step(now) {
      var t = Math.min(1, (now - t0) / D);
      wrap.scrollTop = from + (to - from) * easeInOut(t);
      if (t < 1) { requestAnimationFrame(step); return; }
      wrap.style.scrollSnapType = '';
      moving = false;
      setActive(i);
      settle();
    })(t0);
  }

  var clickTimer = null;
  wrap.addEventListener('click', function (e) {
    var reel = e.target.closest('.reel');
    if (!reel) return;
    var i = +reel.dataset.i;

    if (e.target.closest('.tap')) {
      if (clickTimer) {
        clearTimeout(clickTimer); clickTimer = null;
        setLike(i, true);
        var heart = document.createElement('span');
        heart.className = 'heart-pop'; heart.innerHTML = IC.heart.replace('fill="none"', 'fill="currentColor"');
        var box = reel.querySelector('.frame').getBoundingClientRect();
        heart.style.left = (e.clientX - box.left) + 'px'; heart.style.top = (e.clientY - box.top) + 'px';
        reel.querySelector('.frame').appendChild(heart);
        setTimeout(function () { heart.remove(); }, 900);
      } else {
        clickTimer = setTimeout(function () { clickTimer = null; togglePlay(i); }, 240);
      }
      return;
    }
    if (e.target.closest('.bar')) {
      var bt = scrubTime(reel, e), bv = reel.querySelector('.frame video');
      if (bt !== null) bv.currentTime = bt;
      return;
    }
    if (e.target.closest('.arrow')) {
      go(active + (e.target.closest('.next') ? 1 : -1));
    } else if (e.target.closest('.about')) {
      setInfo(!infoOpen);
    } else if (e.target.closest('.desc-close')) {
      closeDesc();
    } else if (e.target.closest('.share-ig')) {
      shareInstagram(proj(i));
    } else if (e.target.closest('.share-copy')) {
      copyLink(proj(i));
    } else if (e.target.closest('.like')) {
      setLike(i);
    } else if (e.target.closest('.share')) {
      if (phone.matches) { if (navigator.share) navigator.share({ title: M.pick(proj(i).title), url: projUrl(proj(i)) }).catch(function () {}); else copyLink(proj(i)); return; }
      toggleDesc();
    } else if (e.target.closest('.sound')) {
      if (unlockedBySound) { unlockedBySound = false; return; }
      muted = !muted;
      wrap.classList.toggle('unmuted', !muted);
      var v = current();
      if (v) { v.muted = muted; if (!muted) v.play().catch(function () {}); }
    }
  });

  document.addEventListener('keydown', function (e) {
    if (document.body.classList.contains('view-grid')) return;
    if (e.key === 'Escape') { if (descOpen) closeDesc(); else if (infoOpen) setInfo(false); return; }
    if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === 'j') { e.preventDefault(); go(active + 1); }
    else if (e.key === 'ArrowUp' || e.key === 'PageUp' || e.key === 'k') { e.preventDefault(); go(active - 1); }
    else if (e.key === ' ' && !e.target.closest('a, button')) { e.preventDefault(); togglePlay(active); }
    else if (e.key === 'm') { wrap.querySelector('.reel .sound') && reels[active].querySelector('.sound').click(); }
  });

  addEventListener('hashchange', function () {
    var k = DATA.findIndex(function (p) { return p.slug === location.hash.slice(1); });
    if (k > -1 && +reels[active].dataset.p !== k) go(k + (N > 1 ? 1 : 0));
  });

  var start = DATA.findIndex(function (p) { return p.slug === location.hash.slice(1); });
  var startPos = N > 1 ? Math.max(start, 0) + 1 : 0;
  document.body.classList.toggle('view-grid', start < 0);
  wrap.scrollTop = reels[startPos].offsetTop;
  setActive(startPos);

  var tiles = document.getElementById('tiles');
  tiles.setAttribute('data-cursor', 'drag');
  // viewW/viewH — размер окна на момент layout(): чтение innerWidth в каждом кадре заставляло пересчитывать раскладку
  var COLS = 5, ROWS = Math.ceil(N / COLS), cellW = 0, cellH = 0, tileW = 0, tileH = 0, viewW = 0, viewH = 0, pool = [], PX = 0, PY = 0;
  function tileIndex(col, row) {
    var c = ((col % COLS) + COLS) % COLS, r = ((row % ROWS) + ROWS) % ROWS;
    return (r * COLS + c + Math.floor(row / ROWS) * 2) % N;
  }
  function fill(el, k, pri) {
    if (el._k === k) return;
    el._k = k;
    var p = DATA[(k % N + N) % N], img = el.querySelector('img'), src = p.previewPoster || p.poster || '';
    el.href = 'projects/#' + p.slug; el.dataset.k = (k % N + N) % N;
    var ss = el.querySelectorAll('source'), ok = PIC && /^media\/.+\.jpe?g$/i.test(src);
    if (ss.length === 2) {
      if (ok) { ss[0].srcset = PIC.srcset(src, p.posterW || COVER_W, 'avif'); ss[1].srcset = PIC.srcset(src, p.posterW || COVER_W, 'webp'); }
      else { ss[0].removeAttribute('srcset'); ss[1].removeAttribute('srcset'); }
    }
    img.fetchPriority = pri || 'auto';
    img.src = src;
    el.querySelector('.tile-title').textContent = M.pick(p.title);
    el.querySelector('.tile-meta').textContent = [M.pick(p.category), p.year].filter(Boolean).join(' · ');
    M.loader(el.querySelector('.tile-media'), img);
  }
  function layout() {
    var small = innerWidth < 721;
    var w = small ? 150 : 230;
    tileW = w; tileH = w * 16 / 9; viewW = innerWidth; viewH = innerHeight;
    cellW = w + (small ? 24 : 56); cellH = w * 16 / 9 + (small ? 70 : 96);
    PX = Math.ceil(innerWidth / cellW) + 3; PY = Math.ceil(innerHeight / cellH) + 3;
    tiles.style.setProperty('--tile-w', w + 'px');
    while (pool.length < PX * PY) {
      var el = document.createElement('a');
      el.className = 'tile';
      el.setAttribute('data-cursor', 'view');
      el.innerHTML = '<span class="tile-media">' + (PIC ? '<picture style="display:contents"><source type="image/avif" sizes="' + TILE_SIZES + '"><source type="image/webp" sizes="' + TILE_SIZES + '"><img alt="" draggable="false"></picture>' : '<img alt="" draggable="false">') + '</span><span class="tile-title"></span><span class="tile-meta"></span>';
      tiles.appendChild(el); pool.push(el);
    }
    pool.forEach(function (el, i) { el.style.display = i < PX * PY ? '' : 'none'; el._k = null; });
  }
  layout();
  addEventListener('resize', layout);
  document.addEventListener('moroz:lang', function () { pool.forEach(function (el) { el._k = null; }); });

  var tx = (innerWidth - COLS * cellW) / 2, ty = 90, cx = tx, cy = ty, mxp = 0, myp = 0, pxp = 0, pyp = 0, dragging = false, moved = 0, lastX = 0, lastY = 0, vx = 0, vy = 0;
  tiles.addEventListener('pointerdown', function (e) {
    dragging = true; moved = 0; lastX = e.clientX; lastY = e.clientY; vx = vy = 0;
    tiles.classList.add('grabbing');
  });
  addEventListener('pointermove', function (e) {
    mxp = e.clientX / innerWidth - 0.5; myp = e.clientY / innerHeight - 0.5;
    if (!dragging) return;
    var dx = e.clientX - lastX, dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    tx += dx; ty += dy; vx = dx; vy = dy; moved += Math.abs(dx) + Math.abs(dy);
  });
  addEventListener('pointerup', function () {
    if (!dragging) return;
    dragging = false; tiles.classList.remove('grabbing');
    tx += vx * 14; ty += vy * 14;
  });
  tiles.addEventListener('wheel', function (e) {
    e.preventDefault();
    tx -= e.deltaX; ty -= e.deltaY;
  }, { passive: false });
  tiles.addEventListener('dragstart', function (e) { e.preventDefault(); });

  // Сразу, ещё при разборе скрипта и с высоким приоритетом, обложки получают только плитки, видные хотя бы наполовину;
  // краевые — после первой отрисовки, запас для перетаскивания — тоже после неё и не больше 6 плиток за кадр.
  // Иначе все обложки спорили за канал с первыми, а заполнение всех разом было длинной задачей
  var tilesAll = false;
  M.afterFirst(function () { tilesAll = true; });
  function paintTiles(first) {
    var ox = cx + pxp, oy = cy + pyp, W = viewW, H = viewH, mx = W / 2, my = H / 2;
    var c0 = Math.floor(-ox / cellW) - 1, r0 = Math.floor(-oy / cellH) - 1, i = 0, budget = 6;
    for (var r = r0; r < r0 + PY; r++) for (var c = c0; c < c0 + PX; c++) {
      var el = pool[i++]; if (!el) continue;
      var x = c * cellW + ox + (((r % 2) + 2) % 2) * cellW * 0.5, y = r * cellH + oy;
      var k = tileIndex(c, r);
      if (el._k !== k) {
        var vw = Math.min(x + tileW, W) - Math.max(x, 0), vh = Math.min(y + tileH, H) - Math.max(y, 0);
        var f = vw > 0 && vh > 0 ? vw * vh / (tileW * tileH) : 0;
        if (f >= 0.5) fill(el, k, tilesAll ? '' : 'high');
        else if (tilesAll && (f > 0 || budget-- > 0)) fill(el, k, '');
      }
      var nx = (x + cellW / 2 - mx) / mx, ny = (y + cellH / 2 - my) / my, d = Math.min(1.6, nx * nx + ny * ny);
      el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,' + (-d * 160).toFixed(1) + 'px) ' +
        'rotateY(' + (nx * -9).toFixed(2) + 'deg) rotateX(' + (ny * 7).toFixed(2) + 'deg) scale(' + Math.max(0.78, 1.1 - d * 0.2).toFixed(3) + ')';
    }
  }
  function drawTiles() {
    requestAnimationFrame(drawTiles);
    if (!document.body.classList.contains('view-grid')) return;
    cx += (tx - cx) * 0.085; cy += (ty - cy) * 0.085;
    pxp += (mxp * -90 - pxp) * 0.06; pyp += (myp * -70 - pyp) * 0.06;
    paintTiles();
  }
  // обложки первого экрана запрашиваются сразу, пока выполняется скрипт, а не в первом кадре — LCP сетки раньше
  if (document.body.classList.contains('view-grid')) paintTiles(true);
  requestAnimationFrame(drawTiles);

  var btns = [].slice.call(document.querySelectorAll('.view-btn'));
  function setView(view) {
    var grid = view === 'grid';
    document.body.classList.toggle('view-grid', grid);
    btns.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.view === view); });
    M.store.set('moroz-view', view);
    var v = current();
    if (grid) { if (v) v.pause(); }
    else wakeReels();
  }
  btns.forEach(function (b) { b.addEventListener('click', function () { setView(b.dataset.view); }); });
  tiles.addEventListener('click', function (e) {
    var t = e.target.closest('.tile'); if (!t) return;
    e.preventDefault();
    if (moved > 6) return;
    var pos = +t.dataset.k + (N > 1 ? 1 : 0);
    wrap.scrollTop = reels[pos].offsetTop;
    setActive(pos);
    setView('reels');
  });
  setView(start > -1 ? 'reels' : 'grid');
})();
