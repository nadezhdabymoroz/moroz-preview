importScripts('wave-scene.js?v=1');
var draw = null, ctx = null, cv = null, W = 0, H = 0;
onmessage = function (e) {
  var m = e.data;
  if (m.canvas) { cv = m.canvas; ctx = cv.getContext('2d'); draw = self.MOROZ_WAVE.create(m.earth); }
  if (m.size && cv) {
    W = m.size.W; H = m.size.H;
    cv.width = Math.round(W * m.size.dpr); cv.height = Math.round(H * m.size.dpr);
    ctx.setTransform(m.size.dpr, 0, 0, m.size.dpr, 0, 0);
  }
  if (m.frame && draw) { draw(ctx, W, H, m.frame); postMessage('done'); }
};
