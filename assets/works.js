(function () {
  var M = window.MOROZ, DATA = window.MOROZ_PROJECTS || [];
  var section = document.getElementById('works');
  if (!section || !DATA.length) return;
  var track = section.querySelector('.works-grid');
  // .work is 44vw (<=720px), else clamp(200px, 17vw, 300px)
  var PIC = window.MOROZ_PIC, SIZES = '(max-width: 720px) 44vw, (max-width: 1176px) 200px, (max-width: 1765px) 17vw, 300px';
  function poster(p) {
    var a = ' alt="" loading="lazy" decoding="async" draggable="false"';
    return PIC ? PIC(p.poster, p.posterW || PIC.COVER_W, SIZES, a, true) : '<img src="' + p.poster + '"' + a + '>';
  }
  // Обложки — с data-srcset/data-src, настоящие адреса подставляем, когда первый экран отрисован: иначе ближайшие к экрану «ленивые»
  // картинки стартуют ещё до первой отрисовки и отнимают канал у первого экрана (постер шоурила, шрифты)
  var picsOn = false;
  function activate() {
    if (!picsOn) return;
    [].forEach.call(track.querySelectorAll('source[data-srcset]'), function (s) { s.srcset = s.getAttribute('data-srcset'); s.removeAttribute('data-srcset'); });
    [].forEach.call(track.querySelectorAll('img[data-src]'), function (im) { im.src = im.getAttribute('data-src'); im.removeAttribute('data-src'); });
  }

  function cards(copy) {
    return DATA.map(function (p) {
    return '<article class="work"' + (copy ? ' aria-hidden="true"' : '') + '>' +
      '<a class="work-link" href="projects/' + p.slug + '/" data-slug="' + p.slug + '" data-cursor="view" draggable="false"' + (copy ? ' tabindex="-1"' : '') + '>' +
        '<span class="work-img" style="background:' + ((p.colors && p.colors[0]) || '#888') + '">' +
          poster(p) +
          (p.preview ? '<video class="work-vid" muted loop playsinline preload="none" data-src="' + p.preview + '" aria-hidden="true"></video>' : '') +
        '</span>' +
        '<span class="work-cap"><span class="work-name link">' + M.esc(M.pick(p.title)) + '</span></span>' +
      '</a></article>';
    }).join('');
  }
  // На старте — один комплект карточек. Две копии нужны только бесконечной ленте: их дописывает addCopies (ниже), когда
  // лента подходит к экрану, — в первой отрисовке страницы так на ~700 узлов DOM меньше
  track.innerHTML = cards(false);
  M.roll(track);
  M.afterFirst(function () { picsOn = true; activate(); });
  var feed = matchMedia('(max-width: 960px)');
  function links() {
    [].forEach.call(track.querySelectorAll('.work-link'), function (a) { a.href = feed.matches ? 'projects/#' + a.dataset.slug : 'projects/' + a.dataset.slug + '/'; });
  }
  links();
  if (feed.addEventListener) feed.addEventListener('change', links);

  var HOVER = matchMedia('(hover: hover) and (pointer: fine)').matches;
  function hookPreviews() {
    if (!HOVER) return;
    [].forEach.call(track.querySelectorAll('.work-link:not([data-hooked])'), function (link) {
      link.setAttribute('data-hooked', '');
      var v = link.querySelector('.work-vid'), off = 0;
      if (!v) return;
      link.addEventListener('mouseenter', function () {
        clearTimeout(off);
        if (!v.src) v.src = v.dataset.src;
        var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
        link.classList.add('is-playing');
      });
      link.addEventListener('mouseleave', function () {
        link.classList.remove('is-playing');
        off = setTimeout(function () { v.pause(); }, 800);
      });
    });
  }
  hookPreviews();

  var userAt = 0;
  function userScroll() { userAt = performance.now(); }
  track.addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) { e.stopPropagation(); userScroll(); }
  }, { passive: true });
  track.addEventListener('touchstart', userScroll, { passive: true });
  track.addEventListener('touchmove', userScroll, { passive: true });

  var down = false, moved = false, x0 = 0, s0 = 0;
  track.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    down = true; moved = false; x0 = e.clientX; s0 = track.scrollLeft;
  });
  addEventListener('pointermove', function (e) {
    if (!down) return;
    var dx = e.clientX - x0;
    if (!moved && Math.abs(dx) > 5) { moved = true; track.classList.add('is-dragging'); }
    if (moved) track.scrollLeft = s0 - dx;
  });
  addEventListener('pointerup', function () {
    if (!down) return;
    down = false;
    track.classList.remove('is-dragging');
  });
  track.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);

  var SPEED = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 32;
  var pos = 0, speed = SPEED, last = 0, setW = 0, raf = 0, seen = true;
  var TILT = SPEED && !section.classList.contains('foot-works') ? 1.5 : 0, tilt = -TILT;
  function measure() {
    var w = track.children, had = setW;
    setW = w.length > DATA.length ? w[DATA.length].offsetLeft - w[0].offsetLeft : 0;
    if (setW && !had) { pos = setW; track.scrollLeft = pos; }
  }
  function wrapPos() { if (setW) { while (pos < setW) pos += setW; while (pos >= 2 * setW) pos -= setW; } }
  function run(now) {
    var dt = last ? Math.min(now - last, 64) / 1000 : 0; last = now;
    var manual = down || now - userAt < 500;
    if (manual || Math.abs(track.scrollLeft - Math.round(pos)) > 2) pos = track.scrollLeft;
    speed += ((manual ? 0 : SPEED) - speed) * (1 - Math.exp(-dt / 0.35));
    pos += speed * dt;
    var before = pos; wrapPos();
    if (!manual || pos !== before) track.scrollLeft = pos;
    if (down && pos !== before) s0 += pos - before;
    if (TILT) {
      var r = track.getBoundingClientRect(), mid = innerHeight / 2;
      var p = Math.max(0, Math.min(1, (mid - r.top) / r.height));
      tilt += ((-TILT + 2 * TILT * p) - tilt) * (1 - Math.exp(-dt / 0.35));
      track.style.transform = 'rotate(' + tilt.toFixed(3) + 'deg)';
    }
    raf = seen ? requestAnimationFrame(run) : 0;
  }
  // Копии дописываются, когда лента показалась (в свободную минуту): одного комплекта ей хватает на минуты хода.
  // Лента не прыгает: та же позиция, только уже во втором комплекте
  var copied = false;
  function addCopies() {
    if (copied) return;
    copied = true;
    var keep = track.scrollLeft;
    track.insertAdjacentHTML('beforeend', cards(true) + cards(true));
    activate();
    M.roll(track);
    links();
    hookPreviews();
    measure();
    if (setW) { pos = setW + keep; wrapPos(); track.scrollLeft = pos; }
  }
  requestAnimationFrame(measure);
  // в кадре, а не синхронно: resize и load приходят во время загрузки, синхронный замер пересчитывал раскладку страницы
  var mId = 0; function measureSoon() { if (!mId) mId = requestAnimationFrame(function () { mId = 0; measure(); }); }
  addEventListener('resize', measureSoon);
  addEventListener('load', measureSoon);
  if (window.IntersectionObserver) new IntersectionObserver(function (es) {
    seen = es[0].isIntersecting;
    if (seen && !copied) (window.requestIdleCallback || setTimeout)(addCopies, { timeout: 600 });
    if (seen && !raf) { last = 0; raf = requestAnimationFrame(run); }
  }).observe(track);
  else addCopies();
  raf = requestAnimationFrame(run);
})();
