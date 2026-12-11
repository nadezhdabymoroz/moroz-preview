import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.165.0/build/three.module.min.js';
import { parse as parseFont } from 'https://cdn.jsdelivr.net/npm/opentype.js@1.3.4/dist/opentype.module.min.js';
import { INTER_600, INTER_500 } from './mark3d-font.js';

function font(b64) {
  var bin = atob(b64), buf = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
  return parseFont(buf.buffer);
}

var TABLE = 720, OUTLINE = (function () {
  var R = 0.72, C = 0.14, V = [], out = new Float32Array(TABLE);
  for (var v = 0; v < 6; v++) { var a = Math.PI / 2 + v * Math.PI / 3; V.push([Math.cos(a) * R, Math.sin(a) * R]); }
  function dist(x, y) {
    var inside = true, best = Infinity;
    for (var i = 0; i < 6; i++) {
      var A = V[i], B = V[(i + 1) % 6], ex = B[0] - A[0], ey = B[1] - A[1];
      if (ex * (y - A[1]) - ey * (x - A[0]) < 0) inside = false;
      var u = Math.max(0, Math.min(1, ((x - A[0]) * ex + (y - A[1]) * ey) / (ex * ex + ey * ey)));
      best = Math.min(best, Math.hypot(x - A[0] - u * ex, y - A[1] - u * ey));
    }
    return inside ? 0 : best;
  }
  for (var k = 0; k < TABLE; k++) {
    var th = k / TABLE * Math.PI * 2, lo = 0, hi = 2;
    for (var it = 0; it < 30; it++) { var mid = (lo + hi) / 2; if (dist(Math.cos(th) * mid, Math.sin(th) * mid) < C) lo = mid; else hi = mid; }
    out[k] = lo;
  }
  return out;
})();
function iceRadius(th) { return OUTLINE[Math.round(th / (Math.PI * 2) * TABLE) % TABLE]; }

var RC = 0.8;
function softRadius(state, th, t) {
  if (state === 'gel') {
    var j = Math.sin(t * 5.2), j2 = Math.sin(t * 7.9 + 1);
    return RC * (1 + 0.2 * j * Math.cos(2 * th) + 0.06 * j2 * Math.cos(3 * th + 0.5));
  }
  return RC * (1 + 0.08 * Math.sin(3 * th - t * 2.4) + 0.06 * Math.sin(5 * th + t * 3.1)
         + 0.2 * Math.pow(Math.max(0, -Math.sin(th)), 6) * (0.8 + 0.2 * Math.sin(t * 2)));
}

var MAIL_W = 0.86, MAIL_H = 0.6;
function mailRadius(th) {
  var c = Math.abs(Math.cos(th)) / MAIL_W, s = Math.abs(Math.sin(th)) / MAIL_H, n = 8;
  return Math.pow(Math.pow(c, n) + Math.pow(s, n), -1 / n);
}
var STAR = (function () {
  var V = [], out = new Float32Array(TABLE), tmp = new Float32Array(TABLE);
  for (var v = 0; v < 10; v++) { var a = Math.PI / 2 + v * Math.PI / 5, r = v % 2 ? 0.49 : 0.98; V.push([Math.cos(a) * r, Math.sin(a) * r]); }
  for (var k = 0; k < TABLE; k++) {
    var th = k / TABLE * Math.PI * 2, dx = Math.cos(th), dy = Math.sin(th), best = 2;
    for (var i = 0; i < 10; i++) {
      var A = V[i], B = V[(i + 1) % 10], ex = B[0] - A[0], ey = B[1] - A[1], den = dx * ey - dy * ex;
      if (Math.abs(den) < 1e-9) continue;
      var t = (A[0] * ey - A[1] * ex) / den, u = (A[0] * dy - A[1] * dx) / den;
      if (t > 0 && u >= 0 && u <= 1) best = Math.min(best, t);
    }
    tmp[k] = best;
  }
  for (var j = 0; j < TABLE; j++) {
    var sum = 0;
    for (var o = -6; o <= 6; o++) sum += tmp[(j + o + TABLE) % TABLE];
    out[j] = sum / 13;
  }
  return out;
})();
function starRadius(th) { return STAR[Math.round(th / (Math.PI * 2) * TABLE) % TABLE]; }

var HEART = (function () {
  var RC = 0.42, CX = 0.36, CY = 0.30, TIP = -0.86, SH = (0.72 + TIP) / 2;
  function inside(x, y) {
    y += SH;
    if ((x - CX) * (x - CX) + (y - CY) * (y - CY) <= RC * RC) return true;
    if ((x + CX) * (x + CX) + (y - CY) * (y - CY) <= RC * RC) return true;
    if (y > CY || y < TIP) return false;
    var half = (CX + RC) * (1 - Math.pow((CY - y) / (CY - TIP), 1.8));
    return Math.abs(x) <= half;
  }
  var out = new Float32Array(TABLE), mx = 0;
  for (var j = 0; j < TABLE; j++) {
    var th = j / TABLE * Math.PI * 2, dx = Math.cos(th), dy = Math.sin(th), r = 0;
    for (var step = 0.004; r < 2 && inside(dx * (r + step), dy * (r + step)); r += step);
    out[j] = r; mx = Math.max(mx, r);
  }
  var sm = new Float32Array(TABLE);
  for (var m = 0; m < TABLE; m++) { var acc = 0; for (var o = -6; o <= 6; o++) acc += out[(m + o + TABLE) % TABLE]; sm[m] = acc / 13 * 0.95 / mx; }
  return sm;
})();
function heartRadius(th) { return HEART[Math.round(th / (Math.PI * 2) * TABLE) % TABLE]; }

function glyphShapes(font, ch, size, x, y) {
  var sp = new THREE.ShapePath();
  font.getPath(ch, 0, 0, size).commands.forEach(function (c) {
    if (c.type === 'M') sp.moveTo(x + c.x, y - c.y);
    else if (c.type === 'L') sp.lineTo(x + c.x, y - c.y);
    else if (c.type === 'Q') sp.quadraticCurveTo(x + c.x1, y - c.y1, x + c.x, y - c.y);
    else if (c.type === 'C') sp.bezierCurveTo(x + c.x1, y - c.y1, x + c.x2, y - c.y2, x + c.x, y - c.y);
  });
  return sp.toShapes();
}

var VEWOO_D = 'M159.749 0.0785898C176.889 1.853 184.19 33.1676 179.261 74.9829C188.784 51.5712 201.552 35.796 211.715 36.848C225.304 38.2587 229.089 69.2359 220.171 106.041C211.252 142.851 193.006 171.551 179.414 170.143C169.93 169.161 165.221 153.784 166.269 132.073C151.178 176.841 127.81 208.803 109.632 206.921C91.5119 205.041 84.3836 170.135 91.0896 124.716C81.0725 153.407 65.6194 173.718 53.3985 172.456C38.8351 170.949 34.3766 139.373 43.4493 101.929C52.5217 64.4874 71.6848 35.3587 86.2476 36.8641C97.6255 38.042 102.833 57.5715 100.24 83.9141L100.28 83.794C115.144 34.4464 140.393 -1.92066 159.749 0.0785898ZM25.439 71.3204C34.1756 72.2271 37.7651 87.3659 33.4597 105.134C29.1539 122.903 18.5792 136.576 9.84138 135.671C1.10586 134.763 -2.4844 119.625 1.82071 101.858C6.12647 84.0876 16.7011 70.4157 25.439 71.3204Z';
function vewooShapes(size) {
  var k = size / 225, out = [], sh = null, n = VEWOO_D.match(/[MLCZ]|-?[\d.]+(?:e-?\d+)?/g), i = 0, cmd;
  function X() { return (parseFloat(n[i++]) - 112.5) * k; }
  function Y() { return (103.5 - parseFloat(n[i++])) * k; }
  while (i < n.length) {
    if (/[MLCZ]/.test(n[i])) cmd = n[i++];
    if (cmd === 'M') { sh = new THREE.Shape(); out.push(sh); sh.moveTo(X(), Y()); cmd = 'L'; }
    else if (cmd === 'L') sh.lineTo(X(), Y());
    else if (cmd === 'C') sh.bezierCurveTo(X(), Y(), X(), Y(), X(), Y());
    else if (cmd === 'Z') { cmd = null; }
    else i++;
  }
  return out;
}

var BRANDS = {
  awwwards: { color: '#222222', d: 'm14.72 5.6-2.24 8.68-2.12-8.68H7.47l-2.12 8.68L3.11 5.6H0l4.01 12.65h2.74l2.17-8.18 2.16 8.18h2.74L17.83 5.6zm5.1 10.7c0 1.2.9 2.1 2.09 2.1 1.2 0 2.09-.9 2.09-2.1s-.9-2.12-2.1-2.12c-1.19 0-2.08.9-2.08 2.11' },
  behance: { color: '#1769ff', d: 'M16.969 16.927a2.561 2.561 0 0 0 1.901.677 2.501 2.501 0 0 0 1.531-.475c.362-.235.636-.584.779-.99h2.585a5.091 5.091 0 0 1-1.9 2.896 5.292 5.292 0 0 1-3.091.88 5.839 5.839 0 0 1-2.284-.433 4.871 4.871 0 0 1-1.723-1.211 5.657 5.657 0 0 1-1.08-1.874 7.057 7.057 0 0 1-.383-2.393c-.005-.8.129-1.595.396-2.349a5.313 5.313 0 0 1 5.088-3.604 4.87 4.87 0 0 1 2.376.563c.661.362 1.231.87 1.668 1.485a6.2 6.2 0 0 1 .943 2.133c.194.821.263 1.666.205 2.508h-7.699c-.063.79.184 1.574.688 2.187ZM6.947 4.084a8.065 8.065 0 0 1 1.928.198 4.29 4.29 0 0 1 1.49.638c.418.303.748.711.958 1.182.241.579.357 1.203.341 1.83a3.506 3.506 0 0 1-.506 1.961 3.726 3.726 0 0 1-1.503 1.287 3.588 3.588 0 0 1 2.027 1.437c.464.747.697 1.615.67 2.494a4.593 4.593 0 0 1-.423 2.032 3.945 3.945 0 0 1-1.163 1.413 5.114 5.114 0 0 1-1.683.807 7.135 7.135 0 0 1-1.928.259H0V4.084h6.947Zm-.235 12.9c.308.004.616-.029.916-.099a2.18 2.18 0 0 0 .766-.332c.228-.158.411-.371.534-.619.142-.317.208-.663.191-1.009a2.08 2.08 0 0 0-.642-1.715 2.618 2.618 0 0 0-1.696-.505h-3.54v4.279h3.471Zm13.635-5.967a2.13 2.13 0 0 0-1.654-.619 2.336 2.336 0 0 0-1.163.259 2.474 2.474 0 0 0-.738.62 2.359 2.359 0 0 0-.396.792c-.074.239-.12.485-.137.734h4.769a3.239 3.239 0 0 0-.679-1.785l-.002-.001Zm-13.813-.648a2.254 2.254 0 0 0 1.423-.433c.399-.355.607-.88.56-1.413a1.916 1.916 0 0 0-.178-.891 1.298 1.298 0 0 0-.495-.533 1.851 1.851 0 0 0-.711-.274 3.966 3.966 0 0 0-.835-.073H3.241v3.631h3.293v-.014ZM21.62 5.122h-5.976v1.527h5.976V5.122Z' },
  linkedin: { color: '#0a66c2', d: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z' },
  instagram: { color: '#ff0069', d: 'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077' },
  facebook: { color: '#0866ff', d: 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z' },
  telegram: { color: '#26a5e4', d: 'M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z' },
  whatsapp: { color: '#25d366', d: 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z' },
  dprofile: { color: '#111111', rule: 'evenodd', d: 'M28.327 3.45l8.224 8.223c4.599 4.599 4.599 12.055 0 16.654l-8.224 8.224c-4.599 4.599-12.055 4.599-16.654 0l-8.224-8.224c-4.599-4.599-4.599-12.055 0-16.654l8.224-8.224c4.599-4.599 12.055-4.599 16.654 0zM5.5 24.792v-9.586C5.5 9.846 9.846 5.5 15.207 5.5h9.586c5.361 0 9.707 4.346 9.707 9.707v9.586c0 5.361-4.346 9.707-9.707 9.707h-9.586c-5.361 0-9.707-4.346-9.707-9.707z' }
};
var svgLoader = null;
function loadSVG() {
  return svgLoader || (svgLoader = import('https://cdn.jsdelivr.net/npm/three@0.165.0/examples/jsm/loaders/SVGLoader.js').then(function (m) { return m.SVGLoader; }));
}

function wrapOnSphere(src, s, kz) {
  var p = src.attributes.position, nr = src.attributes.normal, out = [], MAX2 = 0.035 * 0.035;
  function vtx(i) { return [p.getX(i) * s, p.getY(i) * s, p.getZ(i), nr.getX(i), nr.getY(i), nr.getZ(i)]; }
  function mid(a, b) { return a.map(function (v, k) { return (v + b[k]) / 2; }); }
  function d2(a, b) { var dx = a[0] - b[0], dy = a[1] - b[1]; return dx * dx + dy * dy; }
  function tri(a, b, c, depth) {
    var ab = d2(a, b), bc = d2(b, c), ca = d2(c, a), m = Math.max(ab, bc, ca);
    if (m < MAX2 || depth > 10) { out.push(a, b, c); return; }
    if (m === ab) { var x = mid(a, b); tri(a, x, c, depth + 1); tri(x, b, c, depth + 1); }
    else if (m === bc) { var y = mid(b, c); tri(a, b, y, depth + 1); tri(a, y, c, depth + 1); }
    else { var z = mid(c, a); tri(a, b, z, depth + 1); tri(z, b, c, depth + 1); }
  }
  for (var i = 0; i < p.count; i += 3) tri(vtx(i), vtx(i + 1), vtx(i + 2), 0);
  var pos = new Float32Array(out.length * 3), nor = new Float32Array(out.length * 3);
  out.forEach(function (v, k) {
    var x = v[0], y = v[1], sz = Math.sqrt(Math.max(0, 1 - x * x - y * y)), sn = Math.hypot(x, y);
    pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = sz + v[2] * kz;
    var nx = v[3], ny = v[4], nz = v[5];
    if (sn > 1e-6) {
      var kx = -y / sn, ky = x / sn, kd = kx * nx + ky * ny;
      var cx = ky * nz, cy = -kx * nz, cz = kx * ny - ky * nx;
      nx = nx * sz + cx * sn + kx * kd * (1 - sz);
      ny = ny * sz + cy * sn + ky * kd * (1 - sz);
      nz = nz * sz + cz * sn;
    }
    nor[k * 3] = nx; nor[k * 3 + 1] = ny; nor[k * 3 + 2] = nz;
  });
  var g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  return g;
}

function studio(renderer) {
  var env = new THREE.Scene();
  env.background = new THREE.Color('#05060a');
  function panel(color, intensity, w, h, pos) {
    var mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide });
    var p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    p.position.set(pos[0], pos[1], pos[2]);
    p.lookAt(0, 0, 0);
    env.add(p);
  }
  panel('#ffffff', 6, 4, 3, [-3, 4, 4]);
  panel('#d8dbe0', 3, 6, 2, [5, 0, 2]);
  panel('#9a9da3', 3, 5, 2, [-4, -3, 1]);
  panel('#c4c6ca', 1.5, 2, 4, [0, -5, -2]);
  panel('#e6e8eb', 3, 8, 1, [0, 1, -6]);
  panel('#ffffff', 5, 0.6, 6, [3.5, 3, 3]);
  panel('#ffffff', 4, 6, 0.5, [0, -3, 4]);
  var pm = new THREE.PMREMGenerator(renderer);
  var tex = pm.fromScene(env, 0.04).texture;
  pm.dispose();
  return tex;
}

export function create(box) {
  var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  box.appendChild(renderer.domElement);

  var scene = new THREE.Scene();
  scene.environment = studio(renderer);
  var camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0, 5.45);

  var common = {
    color: '#d4d7dc', metalness: 1, roughness: 0.24,
    clearcoat: 1, clearcoatRoughness: 0.06,
    envMapIntensity: 1.25
  };
  var face = new THREE.MeshPhysicalMaterial(common);
  var side = face;
  var letterMat = new THREE.MeshPhysicalMaterial(Object.assign({}, common, { color: '#a9aeb5', roughness: 0.3 }));

  var N = 240, H = 0.08, B = 0.07, CAP = 14, BEV = 8, prof = [];
  for (var r = 0; r <= CAP; r++) prof.push([r / CAP, 0, H + B]);
  for (var f = 1; f <= BEV; f++) { var phi = f / BEV * Math.PI / 2; prof.push([1, B * Math.sin(phi), H + B * Math.cos(phi)]); }
  for (var f2 = 1; f2 <= BEV; f2++) { var phi2 = Math.PI / 2 + f2 / BEV * Math.PI / 2; prof.push([1, B * Math.sin(phi2), -H + B * Math.cos(phi2)]); }
  for (var r2 = CAP - 1; r2 >= 0; r2--) prof.push([r2 / CAP, 0, -H - B]);
  var P = prof.length;

  var geo = new THREE.BufferGeometry();
  var posArr = new Float32Array(N * P * 3), uvArr = new Float32Array(N * P * 2), idx = [];
  var cosT = new Float32Array(N), sinT = new Float32Array(N), thetas = new Float32Array(N);
  for (var i = 0; i < N; i++) { thetas[i] = i / N * Math.PI * 2; cosT[i] = Math.cos(thetas[i]); sinT[i] = Math.sin(thetas[i]); }
  for (var j = 0; j < P - 1; j++) {
    for (var i2 = 0; i2 < N; i2++) {
      var a0 = i2 * P + j, b0 = ((i2 + 1) % N) * P + j, c0 = b0 + 1, d0 = a0 + 1;
      idx.push(a0, c0, b0, a0, d0, c0);
    }
  }
  geo.setIndex(idx);
  geo.addGroup(0, CAP * N * 6, 0);
  geo.addGroup(CAP * N * 6, (P - 1 - CAP) * N * 6, 1);
  var posAttr = new THREE.BufferAttribute(posArr, 3), uvAttr = new THREE.BufferAttribute(uvArr, 2);
  geo.setAttribute('position', posAttr);
  geo.setAttribute('uv', uvAttr);

  var radii = new Float32Array(N), letters = null, logo = null, logos = {};
  function build(zs) {
    for (var i = 0; i < N; i++) {
      var R = radii[i], inner = R - B;
      for (var j = 0; j < P; j++) {
        var pr = prof[j], rr = pr[0] * inner + pr[1], k = (i * P + j) * 3;
        posArr[k] = cosT[i] * rr; posArr[k + 1] = sinT[i] * rr; posArr[k + 2] = pr[2] * zs;
        uvArr[k / 3 * 2] = posArr[k]; uvArr[k / 3 * 2 + 1] = posArr[k + 1];
      }
    }
    posAttr.needsUpdate = uvAttr.needsUpdate = true;
    geo.computeVertexNormals();
    if (letters) letters.position.z = (H + B) * zs - 0.012;
    for (var key in logos) logos[key].position.z = (H + B) * zs - 0.012;
  }
  for (var i3 = 0; i3 < N; i3++) radii[i3] = iceRadius(thetas[i3]);
  build(1);

  var mesh = new THREE.Mesh(geo, [face, side]);
  mesh.frustumCulled = false;

  letters = new THREE.Group();
  mesh.add(letters);
  build(1);
  try {
    var f = [font(INTER_600), font(INTER_500)];
    var fm = 0.8, LZ = 0.022;
    var gm = f[0].charToGlyph('m'), em = f[0].unitsPerEm;
    var adv = gm.advanceWidth / em * fm, xh = gm.getBoundingBox().y2 / em * fm;
    var base = -xh / 2;
    var shapes = glyphShapes(f[0], 'm', fm, -adv / 2, base);
    var gr = f[1].charToGlyph('®'), bb = gr.getBoundingBox(), em2 = f[1].unitsPerEm;
    var fr = 0.194 * fm * em2 / (bb.x2 - bb.x1);
    var rx = adv / 2 + 0.1 * fm - (bb.x1 + bb.x2) / 2 / em2 * fr;
    var ry = base + xh + 0.04 * fm - (bb.y1 + bb.y2) / 2 / em2 * fr;
    shapes = shapes.concat(glyphShapes(f[1], '®', fr, rx, ry));
    var g = new THREE.ExtrudeGeometry(shapes, {
      depth: LZ, curveSegments: 14,
      bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.007, bevelOffset: -0.007, bevelSegments: 5
    });
    letters.add(new THREE.Mesh(g, letterMat));
    var letterGeo = g;
  } catch (err) { console.warn('moroz: буквы 3D-знака не собрались', err); }
  var SILVER = new THREE.Color(common.color), VIOLET = new THREE.Color('#6e5cf1');
  try {
    var logoMat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', metalness: 0, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1, emissive: '#ffffff', emissiveIntensity: 0.6 });
    logo = new THREE.Mesh(new THREE.ExtrudeGeometry(vewooShapes(0.72), {
      depth: 0.022, curveSegments: 14,
      bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.007, bevelOffset: -0.007, bevelSegments: 5
    }), logoMat);
    logo.visible = false;
    mesh.add(logo);
    logos.vewoo = logo;
    build(1);
  } catch (err) { console.warn('moroz: логотип VEWOO в 3D-знаке не собрался', err); }

  var COIN = { vewoo: VIOLET }, coinKey = 'vewoo', coinColor = VIOLET.clone(), logoW = { vewoo: 0 }, pending = {};
  Object.keys(BRANDS).forEach(function (k) { COIN[k] = new THREE.Color(BRANDS[k].color); });
  var EXTRUDE = { depth: 0.022, curveSegments: 14, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.007, bevelOffset: -0.007, bevelSegments: 5 };
  function fitShapes(shapes, size) {
    var box = new THREE.Box2(), v = new THREE.Vector2();
    shapes.forEach(function (sh) { sh.getPoints(8).forEach(function (pt) { box.expandByPoint(v.set(pt.x, pt.y)); }); });
    var c = box.getCenter(new THREE.Vector2()), dim = box.getSize(new THREE.Vector2()), k = size / Math.max(dim.x, dim.y);
    var g = new THREE.ExtrudeGeometry(shapes, EXTRUDE);
    g.translate(-c.x, -c.y, 0); g.scale(k, k, 1);
    return g;
  }
  function addLogo(key, geom) {
    var m = new THREE.Mesh(geom, logoMat);
    m.visible = false; m.scale.set(0.0001, 0.0001, 1);
    mesh.add(m); logos[key] = m; logoW[key] = 0;
    build(1);
  }
  function brandLogo(key) {
    if (logos[key] || pending[key] || !BRANDS[key] || !logoMat) return;
    pending[key] = true;
    var b = BRANDS[key];
    loadSVG().then(function (SVGLoader) {
      var data = new SVGLoader().parse('<svg xmlns="http://www.w3.org/2000/svg"><path transform="scale(1,-1)" fill-rule="' + (b.rule || 'nonzero') + '" d="' + b.d + '"/></svg>');
      var shapes = [];
      data.paths.forEach(function (pth) { shapes = shapes.concat(SVGLoader.createShapes(pth)); });
      addLogo(key, fitShapes(shapes, 0.66));
    }).catch(function (err) { console.warn('moroz: логотип ' + key + ' не загрузился', err); });
  }
  var pivot = new THREE.Group();
  pivot.add(mesh);
  scene.add(pivot);

  var STATES = ['solid', 'gel', 'liquid', 'gas', 'mail', 'star', 'heart', 'vewoo'];
  var w = { solid: 1, gel: 0, liquid: 0, gas: 0, mail: 0, star: 0, heart: 0, vewoo: 0 }, target = 'solid', still = true;

  var DOTS = 11;
  var dots = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 32, 20), side, DOTS);
  dots.visible = false;
  dots.frustumCulled = false;
  pivot.add(dots);
  var dotLetters = null;
  if (letterGeo) {
    dotLetters = new THREE.InstancedMesh(wrapOnSphere(letterGeo, 1.05, 1.2), letterMat, DOTS);
    dotLetters.visible = false;
    dotLetters.frustumCulled = false;
    pivot.add(dotLetters);
  }
  var m4 =new THREE.Matrix4(), q = new THREE.Quaternion(), v3 = new THREE.Vector3(), sc = new THREE.Vector3();

  function ease(x) { x = Math.min(1, Math.max(0, x)); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function morph(t) {
    var sum = w.solid + w.gel + w.liquid + w.mail + w.star + w.heart + w.vewoo;
    var a = sum > 0.001 ? w.gel / sum : 0, b = sum > 0.001 ? w.liquid / sum : 0;
    var ml = sum > 0.001 ? w.mail / sum : 0, st = sum > 0.001 ? w.star / sum : 0, hr = sum > 0.001 ? w.heart / sum : 0;
    var vw = sum > 0.001 ? w.vewoo / sum : 0;
    if (a < 0.002 && b < 0.002 && ml < 0.002 && st < 0.002 && hr < 0.002 && vw < 0.002) {
      if (!still) { for (var i = 0; i < N; i++) radii[i] = iceRadius(thetas[i]); build(1); still = true; }
    } else {
      for (var k = 0; k < N; k++) {
        var th = thetas[k];
        radii[k] = (1 - a - b - ml - st - hr - vw) * iceRadius(th) + vw * 0.8 + (a ? a * softRadius('gel', th, t) : 0) + (b ? b * softRadius('liquid', th, t) : 0)
                 + (ml ? ml * mailRadius(th) : 0) + (st ? st * starRadius(th) : 0) + (hr ? hr * heartRadius(th) : 0);
      }
      build(1 - 0.22 * a * Math.sin(t * 5.2 + 0.8) + 0.12 * b);
      still = false;
    }

    coinColor.lerp(COIN[coinKey] || VIOLET, 0.1);
    face.color.copy(SILVER).lerp(coinColor, vw);
    face.metalness = 1 - 0.85 * vw; face.roughness = 0.24 + 0.08 * vw;
    face.emissive.copy(coinColor).multiplyScalar(0.5 * vw);
    for (var lk in logos) {
      logoW[lk] += (((lk === coinKey && target === 'vewoo') ? 1 : 0) - logoW[lk]) * 0.1;
      var lv = Math.max(0.0001, ease(logoW[lk]));
      logos[lk].scale.set(lv, lv, 1); logos[lk].visible = logoW[lk] > 0.01;
    }
    if (letters) { var ls = Math.max(0.0001, (1 - 0.3 * st - 0.2 * hr) * (1 - ease(vw))); letters.scale.set(ls, ls, 1); letters.visible = vw < 0.99; letters.position.y = 0.12 * hr; }

    var gas = ease(w.gas);
    mesh.scale.setScalar(Math.max(0.0001, 1 - gas));
    mesh.visible = gas < 0.995;
    dots.visible = gas > 0.01;
    if (dots.visible) {
      for (var d = 0; d < DOTS; d++) {
        var an = d / DOTS * Math.PI * 2 + t * (0.25 + (d % 3) * 0.08) * (d % 2 ? 1 : -1);
        var dist = gas * (0.55 + 0.45 * Math.sin(t * 0.9 + d * 2.1)) * 1.05;
        v3.set(Math.cos(an) * dist + Math.sin(t * 1.3 + d) * 0.12 * gas,
               Math.sin(an) * dist + Math.cos(t * 1.1 + d * 1.7) * 0.12 * gas,
               Math.sin(t * 0.7 + d * 1.3) * 0.4 * gas);
        sc.setScalar(Math.max(0.0001, (0.16 + 0.06 * Math.sin(t * 2 + d)) * Math.min(1, gas * 1.4)));
        dots.setMatrixAt(d, m4.compose(v3, q, sc));
        if (dotLetters) dotLetters.setMatrixAt(d, m4);
      }
      dots.instanceMatrix.needsUpdate = true;
      if (dotLetters) dotLetters.instanceMatrix.needsUpdate = true;
    }
    if (dotLetters) dotLetters.visible = dots.visible;
  }

  function resize() {
    var w = box.clientWidth, h = box.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();

  function frame(cx, cy, t) {
    STATES.forEach(function (st) { w[st] += ((st === target ? 1 : 0) - w[st]) * 0.06; });
    morph(t);
    pivot.rotation.y = -0.28 + cx * 1.5 + Math.sin(t * 0.5) * 0.08;
    pivot.rotation.x = 0.18 + cy * 1.2 + Math.cos(t * 0.4) * 0.05;
    pivot.rotation.z = -0.06 + Math.sin(t * 0.3) * 0.03;
    pivot.position.y = Math.sin(t * 0.8) * 0.04;
    renderer.render(scene, camera);
  }
  return { frame: frame, resize: resize, state: function (st) {
    st = st || 'solid';
    if (st.indexOf('brand:') === 0) { coinKey = st.slice(6); brandLogo(coinKey); target = 'vewoo'; return; }
    if (st === 'vewoo') coinKey = 'vewoo';
    target = STATES.indexOf(st) < 0 ? 'solid' : st;
  } };
}
