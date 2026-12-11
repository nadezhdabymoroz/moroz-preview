(function () {
  var sec = document.querySelector('.studio-tr'), cv = sec && sec.querySelector('.studio-tr__wave'), WV = window.MOROZ_WAVE;
  if (!cv || !window.MOROZ_EARTH || !WV) return;
  var title = sec.querySelector('.studio-tr__text'), clients = sec.querySelector('.studio-tr__clients'), base = sec.querySelector('.studio-tr__base');
  var dpr = Math.min(window.devicePixelRatio || 1, 2), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PH = WV.PH, W = 0, H = 0;
  var mouse = { x: -1e4, y: -1e4 }, lift = 0, liftTarget = 0, clock = 0, last = 0, raf = 0, near = false, spinOn = null;
  function whole() {
    var r = sec.getBoundingClientRect(), run = Math.max(0, r.height - innerHeight * 2), start = innerHeight * 0.06;
    var k = Math.max(0, Math.min(1, (start - r.top) / (start + run)));
    return sec.classList.contains('studio-tr--open') ? 0.35 + 0.65 * k : k;
  }

  var worker = null, busy = false, pending = null, ctx = null, scene = null;
  function local() { ctx = cv.getContext('2d'); scene = WV.create(window.MOROZ_EARTH); }
  function send(f) {
    if (busy) { pending = f; return; }
    busy = true; worker.postMessage({ frame: f });
  }
  try {
    if (window.Worker && cv.transferControlToOffscreen) {
      worker = new Worker('assets/wave-worker.js?v=1');
      var off = cv.transferControlToOffscreen();
      worker.postMessage({ canvas: off, earth: window.MOROZ_EARTH }, [off]);
      worker.onmessage = function () { busy = false; if (pending) { var f = pending; pending = null; send(f); } };
      worker.onerror = function () {
        worker.terminate(); worker = null; busy = false; pending = null;
        var fresh = cv.cloneNode(false); cv.parentNode.replaceChild(fresh, cv); cv = fresh;
        bind(); local(); size();
      };
    }
  } catch (err) { if (worker) worker.terminate(); worker = null; }
  if (!worker) local();

  function size() {
    var r = cv.getBoundingClientRect();
    W = r.width; H = r.height;
    if (worker) { worker.postMessage({ size: { W: W, H: H, dpr: dpr } }); return; }
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  addEventListener('mousemove', function (e) {
    var r = cv.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    liftTarget = mouse.x > 0 && mouse.x < W && mouse.y > 0 && mouse.y < H ? 1 : 0;
  }, { passive: true });
  document.addEventListener('mouseleave', function () { liftTarget = 0; });

  var yawOff = 0, pitchOff = 0, vYaw = 0, vPitch = 0, drag = null;
  function bind() {
    cv.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      drag = { x: e.clientX, y: e.clientY, t: performance.now() }; vYaw = vPitch = 0;
    });
    cv.addEventListener('mousedown', function (e) { if (e.button === 0) e.preventDefault(); });
  }
  bind();
  addEventListener('pointermove', function (e) {
    if (!drag) return;
    var now = performance.now(), dt = Math.max(1, now - drag.t), dx = (e.clientX - drag.x) * 0.006, dy = (e.clientY - drag.y) * 0.006;
    yawOff += dx; pitchOff = Math.max(-0.8, Math.min(0.8, pitchOff + dy));
    vYaw = dx / dt * 1000; vPitch = dy / dt * 1000;
    drag.x = e.clientX; drag.y = e.clientY; drag.t = now;
  });
  addEventListener('pointerup', function () { drag = null; });

  function draw(t, dt) {
    var w = whole();
    var e = WV.ease3((w - PH.earth[0]) / (PH.earth[1] - PH.earth[0])), zm = WV.ease3((w - PH.zoom[0]) / (PH.zoom[1] - PH.zoom[0]));
    if (e > 0.002 && !drag) {
      yawOff += vYaw * dt; pitchOff = Math.max(-0.8, Math.min(0.8, pitchOff + vPitch * dt));
      var damp = Math.exp(-dt / 0.6); vYaw *= damp; vPitch *= damp;
    }
    var f = { w: w, t: t, lift: lift, mx: mouse.x, my: mouse.y, yawOff: yawOff, pitchOff: pitchOff };
    if (worker) send(f); else scene(ctx, W, H, f);
    var spin = e > 0.7 && zm < 0.05;
    if (spin !== spinOn) {
      spinOn = spin;
      cv.style.pointerEvents = spin ? 'auto' : 'none';
      if (spin) cv.setAttribute('data-cursor', 'drag'); else cv.removeAttribute('data-cursor');
    }
    if (title) { var to = Math.max(0, 1 - e * 1.6).toFixed(3); if (title.style.opacity !== to) title.style.opacity = to; }
    if (clients) clients.classList.toggle('is-on', w >= PH.glow[0] && w < PH.zoom[0] + 0.03);
    if (base) base.classList.toggle('is-small', w >= PH.based);
  }
  function frame(now) {
    var dt = last ? Math.min(now - last, 64) / 1000 : 0; last = now;
    lift += (liftTarget - lift) * (1 - Math.exp(-dt / 0.35));
    if (!still) clock += dt;
    if (sec.classList.contains('is-dark')) draw(clock, dt);
    raf = near ? requestAnimationFrame(frame) : 0;
  }
  function wake() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }
  if (window.IntersectionObserver) new IntersectionObserver(function (es) { near = es[0].isIntersecting; if (near) wake(); }).observe(sec);
  else { near = true; wake(); }
  addEventListener('resize', size);
  size();
})();
