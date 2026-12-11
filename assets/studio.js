(function () {
  var sec = document.querySelector('.studio-tr');
  if (!sec) return;
  var mark = sec.querySelector('.studio-tr__mark'), letters = sec.querySelector('.studio-tr__m');
  var solid = sec.querySelector('.studio-tr__solid'), live = sec.querySelector('.studio-tr__live');
  var M = window.MOROZ, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var p = 0, raf = 0, near = false, it = null, markSize = 0;
  function put(el, prop, v) { if (el.style[prop] !== v) el.style[prop] = v; }
  var open = sec.classList.contains('studio-tr--open');

  function setupLive() {
    if (open) return;
    var cv = live && live.querySelector('canvas');
    if (!cv || !M || !M.mark) return;
    var d = markSize = mark.offsetWidth;
    it = M.mark.canvas(cv, d);
    it.r = d / 2 * 0.764 / 0.923;
    it.ctx.fillStyle = '#0d0d0d';
  }
  function drawLive(settle) {
    if (!it) return;
    var time = M.clock();
    if (still) M.mark.draw(it.ctx, it.r, it.size, 'solid', 'solid', 0, time);
    else M.mark.draw(it.ctx, it.r, it.size, 'liquid', 'solid', M.mark.ease(settle), time);
  }

  function ease(x) { return x * x; }
  function update() {
    var r = sec.getBoundingClientRect(), run = r.height - innerHeight * 2;
    near = r.bottom > -innerHeight && r.top < innerHeight * 2;
    if (!near) return;
    var start = innerHeight * 0.06;
    var whole = Math.max(0, Math.min(1, (start - r.top) / (start + Math.max(0, run))));
    p = open ? 1 : Math.min(1, whole / 0.35);
    sec.classList.toggle('is-dark', p >= 1);
    if (open) return;
    var size = markSize || (markSize = mark.offsetWidth) || 1;
    var full = Math.hypot(innerWidth, innerHeight) / 2 / (0.382 * size) * 1.05;
    put(mark, 'transform', 'scale(' + (1 + (full - 1) * ease(p)).toFixed(4) + ')');
    put(letters, 'opacity', Math.max(0, Math.min(1, 1 - (p - 0.15) / 0.2)).toFixed(3));
    var settle = Math.max(0, Math.min(1, p / 0.1)), done = settle >= 1 || !it;
    if (live) put(live, 'visibility', done ? 'hidden' : '');
    if (solid) put(solid, 'visibility', done ? 'visible' : 'hidden');
    if (!done) drawLive(settle);
  }
  function frame() { update(); raf = near ? requestAnimationFrame(frame) : 0; }
  function wake() { if (!raf) raf = requestAnimationFrame(frame); }
  addEventListener('scroll', function () { if (raf) return; update(); if (near) wake(); }, { passive: true });
  addEventListener('resize', function () { markSize = 0; setupLive(); update(); });
  var titles = sec.querySelectorAll('.studio-title');
  function lines() { [].forEach.call(titles, lineUp); }
  function lineUp(title) {
    var text = title.dataset.lined === title.textContent ? title.dataset.text : title.textContent;
    title.dataset.text = text;
    title.innerHTML = text.split('\n').map(function (para) {
      var words = [];
      para.split(/\s+/).filter(Boolean).forEach(function (w) {
        var prev = words[words.length - 1];
        if (prev && /^[^\s]{1,2}$/.test(prev.split('\u00a0').pop()) && !/[,.!?]$/.test(prev)) words[words.length - 1] = prev + '\u00a0' + w;
        else words.push(w);
      });
      return words.map(function (w) { return '<span class="w">' + M.esc(w) + '</span>'; }).join(' ');
    }).join('<br>');
    var rows = [], top = null;
    [].forEach.call(title.querySelectorAll('.w'), function (w) {
      if (w.offsetTop !== top) { rows.push([]); top = w.offsetTop; }
      rows[rows.length - 1].push(w.textContent);
    });
    title.innerHTML = rows.map(function (r, i) {
      return '<span class="ln"><span class="in" style="--d:' + (i * 0.1).toFixed(2) + '">' + M.esc(r.join(' ')) + '</span></span>';
    }).join('');
    title.dataset.lined = title.textContent;
    title.setAttribute('aria-label', text);
  }
  lines();
  addEventListener('resize', lines);
  if (document.fonts) document.fonts.ready.then(lines);
  document.addEventListener('moroz:lang', lines);

  setupLive();
  update();
  if (near) wake();
})();
