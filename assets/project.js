(function () {
  var M = window.MOROZ, DATA = window.MOROZ_PROJECTS || [], CASES = window.MOROZ_CASES || {};
  var main = document.getElementById('pd'), nx = document.querySelector('section.next');
  var slug = main.dataset.slug;
  if (!slug) {
    var s = location.hash.slice(1), known = DATA.some(function (p) { return p.slug === s; });
    location.replace('projects/' + (known ? s : DATA[0].slug) + '/');
    return;
  }
  var ARROW = '<svg class="works-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>';

  function paras(text) {
    return M.pick(text).split(/\n\s*\n/).map(function (t) { return t.trim(); }).filter(Boolean);
  }
  function link(href, label) {
    return '<a class="pd-link" href="' + M.esc(href) + '" target="_blank" rel="noopener"><span class="link">' + M.esc(label) + '</span>' + ARROW + '</a>';
  }
  function vimeoSrc(b) {
    return 'https://player.vimeo.com/video/' + b.vimeo + '?' + (b.hash ? 'h=' + b.hash + '&' : '') + 'background=1&autoplay=1&loop=1&muted=1&autopause=0&dnt=1';
  }
  // <img> sits inside <picture style="display:contents">, so the site.css rules `.cm > img` and
  // `.cm--video > img` no longer match it; the same declarations are inlined here.
  var PIC = window.MOROZ_PIC, FULL = '100vw';
  var ST_IMG = ' style="display:block;width:100%;height:auto"';
  var ST_POSTER = ' style="display:block;position:absolute;inset:0;width:100%;height:100%;border:0;object-fit:cover"';
  function pic(src, w, attrs, st) {
    return PIC ? PIC(src, w, FULL, attrs + st) : '<img src="' + src + '"' + attrs + '>';
  }
  function block(b, n, title) {
    if (b.img) return '<figure class="cm" style="aspect-ratio:' + b.w + ' / ' + b.h + '">' + pic(b.img, b.fw || b.w,' width="' + b.w + '" height="' + b.h + '" alt="' + M.esc(title) + ' — кадр ' + n + '" loading="lazy" decoding="async"', ST_IMG) + '</figure>';
    if (b.vimeo || b.embed) return '<figure class="cm cm--video" style="aspect-ratio:' + b.w + ' / ' + b.h + '">' +
      (b.poster ? pic(b.poster, b.pw || (PIC && PIC.POSTER_W), ' alt="" loading="lazy" decoding="async"', ST_POSTER) : '') +
      '<iframe data-src="' + M.esc(b.vimeo ? vimeoSrc(b) : b.embed) + '" title="' + M.esc(title) + ' — видео ' + n + '" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" referrerpolicy="strict-origin-when-cross-origin" tabindex="-1"' + (b.vimeo ? ' aria-hidden="true"' : '') + '></iframe></figure>';
    if (b.text) return '<div class="cm cm--text">' + b.text.map(function (t) { return '<p>' + M.esc(t) + '</p>'; }).join('') + '</div>';
    return '';
  }

  function render() {
    var i = DATA.findIndex(function (p) { return p.slug === slug; });
    if (i < 0) i = 0;
    var p = DATA[i], next = DATA[(i + 1) % DATA.length], c = CASES[p.slug], title = M.pick(p.title);
    document.title = 'MOROZ · ' + title;

    var meta = [
      p.client && [M.t('client'), M.esc(p.client)],
      p.year && [M.t('year'), p.year],
      p.services && p.services.length && [M.t('services'), p.services.map(M.esc).join('<br>')],
      p.awards && p.awards.length && [M.t('awards'), p.awards.map(function (a) { return M.esc([a.source, a.name].filter(Boolean).join(' · ')); }).join('<br>')]
    ].filter(Boolean);
    var links = [p.url && link(p.url, M.t('projectSite')), p.behance && link(p.behance, 'Behance'), p.dprofile && link(p.dprofile, 'Dprofile')].filter(Boolean);
    var blocks = c ? c.blocks.map(function (b, k) { return block(b, k + 1, title); }).join('') :
      [1, 2, 3].map(function (n) { return '<figure class="cm">' + pic('media/frames/' + p.slug + '-' + n + '.jpg', 0, ' width="1080" height="1920" alt="' + M.esc(title) + ' — кадр ' + n + '" loading="lazy" decoding="async"', ST_IMG) + '</figure>'; }).join('');

    main.innerHTML =
      '<article class="pd">' +
        '<div class="pd-head">' +
          '<h1 class="pd-title"><span class="ln"><span class="in" style="--d:.1">' + M.esc(title) + '</span></span></h1>' +
          '<dl class="pd-meta reveal" style="--d:.2">' + meta.map(function (m) { return '<div><dt>' + m[0] + '</dt><dd>' + m[1] + '</dd></div>'; }).join('') + '</dl>' +
        '</div>' +
        (p.text ? '<div class="pd-text reveal" style="--d:.3">' + paras(p.text).map(function (t) { return '<p>' + M.esc(t) + '</p>'; }).join('') + '</div>' : '') +
        (links.length ? '<nav class="pd-links reveal" style="--d:.35" aria-label="Ссылки на проект">' + links.join('') + '</nav>' : '') +
        (c || p.frames !== false ? '<section class="pd-case' + (c ? '' : ' pd-case--frames') + ' sr" aria-label="Кейс"' + (c ? ' style="--cbg:' + c.bg + ';--cgap:' + c.gap + 'px"' : '') + '>' + blocks + '</section>' : '') +
      '</article>';
    if (nx) {
      nx.querySelector('.next-link').href = 'projects/' + next.slug + '/';
      nx.querySelector('.next-name').textContent = M.pick(next.title);
      M.roll(nx);
    }

    M.roll(main);
    var sr = main.querySelector('.pd-case.sr');
    if (sr && window.IntersectionObserver) new IntersectionObserver(function (es, io) { if (es[0].isIntersecting) { sr.classList.add('is-in'); io.disconnect(); } }, { rootMargin: '0px 0px -10% 0px' }).observe(sr);
    else if (sr) sr.classList.add('is-in');
    initVideos();
    scrollTo(0, 0);
  }

  var near = null, seen = null;
  function vimeo(fr, method, value) {
    try { fr.contentWindow.postMessage(JSON.stringify(value === undefined ? { method: method } : { method: method, value: value }), 'https://player.vimeo.com'); } catch (e) {}
  }
  function initVideos() {
    if (near) near.disconnect();
    if (seen) seen.disconnect();
    var figs = [].slice.call(main.querySelectorAll('.cm--video'));
    function wake(fig) {
      var fr = fig.querySelector('iframe');
      if (!fr || !fr.dataset.src) return;
      fr.addEventListener('load', function () { setTimeout(function () { fig.classList.add('is-on'); }, 4000); });
      fr.src = fr.dataset.src; fr.removeAttribute('data-src');
    }
    if (!window.IntersectionObserver) { figs.forEach(wake); return; }
    near = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { wake(e.target); near.unobserve(e.target); } }); }, { rootMargin: '60% 0px' });
    seen = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var fr = e.target.querySelector('iframe[src*="player.vimeo.com"]');
        if (fr) vimeo(fr, e.isIntersecting ? 'play' : 'pause');
      });
    });
    figs.forEach(function (f) { near.observe(f); seen.observe(f); });
  }
  addEventListener('message', function (e) {
    if (e.origin !== 'https://player.vimeo.com') return;
    var d = e.data;
    if (typeof d === 'string') { try { d = JSON.parse(d); } catch (err) { return; } }
    if (!d || !d.event) return;
    var fr = [].filter.call(main.querySelectorAll('.cm--video iframe'), function (f) { return f.contentWindow === e.source; })[0];
    if (!fr) return;
    if (d.event === 'ready') { vimeo(fr, 'addEventListener', 'play'); vimeo(fr, 'addEventListener', 'timeupdate'); }
    else if (d.event === 'play' || d.event === 'timeupdate') fr.parentNode.classList.add('is-on');
  });

  render();
  document.addEventListener('moroz:lang', render);
})();
