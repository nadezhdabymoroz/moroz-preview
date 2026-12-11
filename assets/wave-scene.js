(function (g) {
  var D = Math.PI / 180;
  var PH = { front: [0.36, 0.48], earth: [0.47, 0.6], glow: [0.6, 0.69], zoom: [0.69, 0.84], based: 0.82 };
  function clamp(x) { return Math.max(0, Math.min(1, x)); }
  function smooth(x) { x = clamp(x); return x * x * (3 - 2 * x); }
  function ease3(x) { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  var KZ = [48 * D, 67 * D];

  function create(earth) {
    var GW = 720, GH = 360, MAP = new Uint8Array(GW * GH);
    (function () {
      var bin = atob(earth), o = 0;
      for (var i = 0; i < bin.length; i += 2) { var v = bin.charCodeAt(i), n = bin.charCodeAt(i + 1); MAP.fill(v, o, o + n); o += n; }
    })();
    function codeAt(lat, lon) {
      var r = Math.min(GH - 1, Math.max(0, Math.floor((90 - lat / D) * 2))), c = Math.floor((lon / D + 180) * 2);
      return MAP[r * GW + ((c % GW) + GW) % GW];
    }
    var MARKS = [[39.5, -98.4], [25.2, 55.3], [43.24, 76.89], [50, 10], [55.75, 37.62], [-41.29, 174.78]].map(function (m) { return [m[0] * D, m[1] * D]; });

    var N = 14000, PX = new Float32Array(N), PY = new Float32Array(N), PZ = new Float32Array(N), PC = new Uint8Array(N), PD = new Float32Array(N);
    for (var i = 0; i < N; i++) {
      var y = 1 - (i + 0.5) / N * 2, rr = Math.sqrt(1 - y * y), th = i * Math.PI * (3 - Math.sqrt(5));
      var lat = Math.asin(y), lon = Math.atan2(Math.sin(th), Math.cos(th));
      PX[i] = rr * Math.sin(lon); PY[i] = y; PZ[i] = rr * Math.cos(lon);
      PC[i] = codeAt(lat, lon); if (PC[i] === 6) PC[i] = 1;
      PD[i] = (1 - (y + 1) / 2) * 0.65 + ((i * 0.6180339) % 1) * 0.35;
    }
    var KX = [], KY = [], KZp = [];
    for (var r0 = 0; r0 < GH; r0++) for (var c0 = 0; c0 < GW; c0++) if (MAP[r0 * GW + c0] === 4) {
      var la = (90 - (r0 + 0.5) / 2) * D, lo = ((c0 + 0.5) / 2 - 180) * D;
      KX.push(Math.cos(la) * Math.sin(lo)); KY.push(Math.sin(la)); KZp.push(Math.cos(la) * Math.cos(lo));
    }

    var COLS = 110, ROWS = 60;

    function faceYaw(yaw, lon) { var r = -lon; return r + Math.round((yaw - r) / (Math.PI * 2)) * Math.PI * 2; }

    return function draw(ctx, W, H, f) {
      var w = f.w, t = f.t, lift = f.lift;
      ctx.clearRect(0, 0, W, H);
      var e = ease3((w - PH.earth[0]) / (PH.earth[1] - PH.earth[0])), pe = 1 - e;
      var zm = ease3((w - PH.zoom[0]) / (PH.zoom[1] - PH.zoom[0]));
      var glows = [0, 1, 2, 3, 4, 5].map(function (n) { var a = PH.glow[0] + n * 0.013; return smooth((w - a) / 0.035); });
      var mg = Math.max.apply(null, glows);
      ctx.fillStyle = '#fff';

      if (pe > 0.002) {
        var F = H * 0.95, CX = W * 0.69, HOR = H * 0.3, R2 = Math.pow(Math.min(W * 0.62, H) * 0.2, 2), FADE0 = W * 0.3, FADE1 = W * 0.6;
        var k0 = (w - PH.front[0]) / (PH.front[1] - PH.front[0]), wf = smooth(k0 * 3) * (1 - smooth((k0 - 0.66) * 3)), zf = 0.9 + smooth(k0) * 3.6;
        var sink = e * H * 0.18, out = clamp(1 - e * 1.4);
        for (var j = ROWS - 1; j >= 0; j--) {
          var Z = 0.62 + j / (ROWS - 1) * 4.4, fade = Math.max(0, Math.min(1, (5.2 - Z) / 2.4)) * out;
          for (var i2 = 0; i2 < COLS; i2++) {
            var X = (i2 / (COLS - 1) - 0.5) * 3.2 * (0.7 + Z * 0.3);
            var h = 0.11 * Math.sin(X * 1.8 + t * 0.7) + 0.07 * Math.sin(Z * 2.6 - t * 1.05) + 0.04 * Math.sin((X + Z) * 4.1 + t * 1.6), glow = 0;
            if (wf > 0.001) { var fz = Math.exp(-Math.pow((Z - zf) / 0.28, 2)); h += 0.55 * wf * fz; glow = 1.6 * wf * fz; }
            var px = CX + X / Z * F * 0.55, by = HOR + (1 - h) / Z * F * 0.5;
            if (lift > 0.002) { var dx = px - f.mx, dy = by - f.my; h += 0.6 * lift * Math.exp(-(dx * dx + dy * dy) / R2) * Math.min(1, Z); }
            var sx = px, sy = HOR + (1 - h) / Z * F * 0.5 + sink;
            var a = fade * Math.min(1, 0.25 + 0.75 * Math.min(1, (h + 0.25) * 1.6) + glow * 0.8) * clamp((px - FADE0) / (FADE1 - FADE0));
            if (a < 0.01 || sx < -4 || sx > W + 4 || sy < -4 || sy > H + 4) continue;
            var s = Math.max(0.7, Math.min(3, 2.3 / Z)) * (1 + Math.min(1.5, glow) * 0.7);
            ctx.globalAlpha = a; ctx.fillRect(sx - s / 2, sy - s / 2, s, s);
          }
        }
      }

      if (e > 0.002) {
        var free = t * 0.12 + f.yawOff;
        var yaw = free + (faceYaw(free, KZ[1]) - free) * zm, pitch = (0.35 + f.pitchOff) + (KZ[0] - 0.35 - f.pitchOff) * zm;
        var cy = Math.cos(yaw), sy0 = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
        var GX = W * 0.5, GY = H * 0.5, R = Math.min(W, H) * 0.34 * (1 + 3.4 * zm);
        var kzDetail = smooth((zm - 0.35) / 0.4);
        for (var n = 0; n < N; n++) {
          var l = clamp((e - PD[n] * 0.55) / 0.45);
          if (l <= 0) continue;
          var x = PX[n], yy = PY[n], z = PZ[n];
          var x1 = x * cy + z * sy0, z1 = -x * sy0 + z * cy, y2 = yy * cp - z1 * sp, z2 = yy * sp + z1 * cp;
          var front = z2 > 0, code = PC[n];
          if (!front && zm > 0.5) continue;
          var rf = R * (1 + Math.pow(1 - l, 2) * 0.9);
          var sx2 = GX + x1 * rf, sy2 = GY - y2 * rf;
          if (sx2 < -6 || sx2 > W + 6 || sy2 < -6 || sy2 > H + 6) continue;
          var gl = code >= 2 ? glows[code - 2] : 0, isKZ = code === 4, out2 = Math.min(1, zm * 1.4);
          var dim = (code >= 2 ? 1 : 1 - 0.7 * mg) * (isKZ ? 1 - kzDetail : 1 - out2);
          var a2 = code ? 0.55 * dim + 0.45 * gl * (isKZ ? 1 - kzDetail : 1 - out2) : 0.1 * (1 - out2);
          a2 *= l * (front ? 0.55 + 0.45 * z2 : 0.1);
          if (a2 < 0.01) continue;
          var s2 = (code ? 1.5 : 0.9) * (1 + gl * 0.6) * (1 + zm * 0.8) * (front ? 1 : 0.7);
          ctx.globalAlpha = Math.min(1, a2); ctx.fillRect(sx2 - s2 / 2, sy2 - s2 / 2, s2, s2);
        }
        if (kzDetail > 0.01) {
          var ks = Math.max(1.2, Math.min(4, R * 0.0087 * 0.55));
          ctx.globalAlpha = kzDetail;
          for (var q = 0; q < KX.length; q++) {
            var kx1 = KX[q] * cy + KZp[q] * sy0, kz1 = -KX[q] * sy0 + KZp[q] * cy, ky2 = KY[q] * cp - kz1 * sp;
            var ksx = GX + kx1 * R, ksy = GY - ky2 * R;
            if (ksx < -4 || ksx > W + 4 || ksy < -4 || ksy > H + 4) continue;
            ctx.fillRect(ksx - ks / 2, ksy - ks / 2, ks, ks);
          }
        }
        MARKS.forEach(function (pt, n) {
          var m = [pt, glows[n] * (1 - Math.min(1, zm * 1.4)), n * 0.17];
          if (n === 4 || m[1] < 0.01 || e < 0.6) return;
          var la2 = m[0][0], lo2 = m[0][1], mx0 = Math.cos(la2) * Math.sin(lo2), my0 = Math.sin(la2), mz0 = Math.cos(la2) * Math.cos(lo2);
          var mx1 = mx0 * cy + mz0 * sy0, mz1 = -mx0 * sy0 + mz0 * cy, my2 = my0 * cp - mz1 * sp, mz2 = my0 * sp + mz1 * cp;
          if (mz2 <= 0) return;
          var mxp = GX + mx1 * R, myp = GY - my2 * R, ph = (t * 0.8 + m[2]) % 1, blink = 0.55 + 0.45 * Math.cos(ph * Math.PI * 2);
          ctx.globalAlpha = m[1] * blink; ctx.beginPath(); ctx.arc(mxp, myp, 3 + zm * 2, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = m[1] * (1 - ph) * 0.8; ctx.lineWidth = 1; ctx.strokeStyle = '#fff';
          ctx.beginPath(); ctx.arc(mxp, myp, 4 + ph * (16 + zm * 24), 0, Math.PI * 2); ctx.stroke();
        });
      }
      ctx.globalAlpha = 1;
    };
  }

  g.MOROZ_WAVE = { PH: PH, ease3: ease3, create: create };
})(self);
