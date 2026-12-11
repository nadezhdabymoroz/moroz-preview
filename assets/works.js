(function () {
  var M = window.MOROZ, DATA = window.MOROZ_PROJECTS || [];
  var section = document.getElementById('works');
  if (!section || !DATA.length) return;
  var track = section.querySelector('.works-grid');

  function cards(copy) {
    return DATA.map(function (p) {
    return '<article class="work"' + (copy ? ' aria-hidden="true"' : '') + '>' +
      '<a class="work-link" href="projects/' + p.slug + '/" data-slug="' + p.slug + '" data-cursor="view" draggable="false"' + (copy ? ' tabindex="-1"' : '') + '>' +
        '<span class="work-img" style="background:' + ((p.colors && p.colors[0]) || '#888') + '">' +
          '<img src="' + p.poster + '" alt="" loading="lazy" decoding="async" draggable="false">' +
          (p.preview ? '<video class="work-vid" muted loop playsinline preload="none" data-src="' + p.preview + '" aria-hidden="true"></video>' : '') +
        '</span>' +
        '<span class="work-cap"><span class="work-name link">' + M.esc(M.pick(p.title)) + '</span></span>' +
      '</a></article>';
    }).join('');
  }
  track.innerHTML = cards(false) + cards(true) + cards(true);
  M.roll(track);
  var feed = matchMedia('(max-width: 960px)');
  function links() {
    [].forEach.call(track.querySelectorAll('.work-link'), function (a) { a.href = feed.matches ? 'projects/#' + a.dataset.slug : 'projects/' + a.dataset.slug + '/'; });
  }
  links();
  if (feed.addEventListener) feed.addEventListener('change', links);

  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    [].forEach.call(track.querySelectorAll('.work-link'), function (link) {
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
  measure();
  addEventListener('resize', measure);
  addEventListener('load', measure);
  if (window.IntersectionObserver) new IntersectionObserver(function (es) {
    seen = es[0].isIntersecting;
    if (seen && !raf) { last = 0; raf = requestAnimationFrame(run); }
  }).observe(track);
  raf = requestAnimationFrame(run);
})();
