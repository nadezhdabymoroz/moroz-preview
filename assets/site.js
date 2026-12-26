(function () {
  var root = document.documentElement;
  // «Первый экран показан»: load, картинка из <link rel=preload as=image> (постер шоурила) загружена, браузер отчитался
  // о первой отрисовке (запись FCP появляется только после показа кадра) — и ещё пара кадров с запасом.
  // Отложенное (тизер, видео-подложки, обложки ленты, глобус) ждёт этого, а не load: на быстром канале load бывает
  // раньше первой отрисовки, и «отложенные» мегабайты снова спорили за канал с первым экраном. Страховка — 3 с
  var afterFirst = (function () {
    var q = [], fired = false;
    function fire() { if (fired) return; fired = true; q.splice(0).forEach(function (f) { try { f(); } catch (e) { setTimeout(function () { throw e; }); } }); }
    function painted() {
      try { return !performance.getEntriesByType || performance.getEntriesByType('paint').some(function (e) { return e.name === 'first-contentful-paint'; }); }
      catch (e) { return true; }
    }
    function arm() {
      var pre = document.querySelector('link[rel="preload"][as="image"]'), img = !pre || !window.Image, polls = 0;
      function check() {
        if (fired) return;
        if (img && painted()) { requestAnimationFrame(function () { requestAnimationFrame(function () { setTimeout(fire, 30); }); }); return; }
        if (++polls < 180) requestAnimationFrame(check);
      }
      if (!img) { var im = new Image(); im.onload = im.onerror = function () { img = true; check(); }; im.src = pre.href; }
      check();
      setTimeout(fire, 3000);
    }
    if (document.readyState === 'complete') arm(); else addEventListener('load', arm);
    return function (f) { if (fired) f(); else q.push(f); };
  })();
  // вызов — в ближайшем кадре, повторы до него склеиваются: обработчики resize/load/fonts.ready, которые читают размеры,
  // иначе заставляют браузер пересчитывать раскладку посреди загрузки (а resize приходит и во время неё)
  function inFrame(f) { var id = 0; return function () { if (!id) id = requestAnimationFrame(function () { id = 0; f(); }); }; }
  var DATA = window.MOROZ_PROJECTS || [];

  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  var T = {
    ru: {
      projects: 'Проекты', menu: 'Меню', pub1Title: 'Релиз проекта: ТПП РФ', vwTitle: 'AI-ассистент VEWOO', vwText: 'Расскажет о компании и\u00a0создаст персонализированную страницу предложения на\u00a0вашем сайте.', services: 'Услуги', publications: 'Публикации', discuss: 'Обсудить проект', contacts: 'Контакты', allProjects: 'Все проекты', social: 'Соцсети', studio: 'Студия', studioTitle: 'Мы всегда на передовой, поэтому чувствуем, куда движется рынок, и знаем, что такое круто', clientsTitle: 'Наши клиенты\nпо всему миру', talkTitle: 'Поговорите с VEWOO,', talkTitle2: 'он проконсультирует вас', talkAsk: 'Что вас интересует на сайте?', aboutStudio: 'Подробнее о студии', vewooAi: 'VEWOO AI', vewooRun: 'Запустить VEWOO', vewooHi: 'Привет, я VEWOO!', vewooGo: 'Поехали!', vewooHelp: 'Можно помочь вам?', vewooClick: 'Кликните на меня!', settings: 'Настройки',
      work: 'Работы', about: 'О студии', process: 'Процесс', careers: 'Вакансии',
      heroL1: 'Сайты, брендинг & продукты', heroEm: 'worldwide', heroL2: 'студия',
      worksTitle2: 'в незабываемую форму', stL1: 'Превращаем идеи', stL2: 'в незабываемую', stForm: 'форму',
      heroText: 'Часто существует разрыв между тем, насколько хороша компания, и тем, насколько хорошо она воспринимается. Мы помогаем убрать этот разрыв.',
      tagBrand: 'Брендинг', tagWeb: 'Сайты', tagProduct: 'Продукты', tagMotion: '3D и моушн', watchReel: 'Смотреть шоурил',
      showreel: 'Шоурил', soundOn: 'Звук вкл', soundOff: 'Звук выкл',
      like: 'Нравится', share: 'Поделиться', sound: 'Звук', openProject: 'Смотреть проект', more: 'Подробнее', awards: 'Регалии', shots: 'Кадры проекта', textPh: 'Здесь будет короткое описание проекта: задача, что сделали и какой получился результат.', awardPh: 'Название награды', sourcePh: 'Площадка · год',
      copied: 'Ссылка скопирована', copyLink: 'Скопировать ссылку', igHint: 'Ссылка скопирована — вставьте её в сообщение в Instagram', fullPage: 'На всю страницу', projectSite: 'Сайт проекта', anims: 'Анимации', description: 'Описание', close: 'Закрыть', next: 'Следующий проект',
      watch: 'Смотреть', drag: 'Тяни', year: 'Год', discipline: 'Направление', light: 'Светлая', dark: 'Тёмная', contact: 'Почта', client: 'Клиент', linksLabel: 'Ссылки', caseShots: 'Материалы сайта'
    },
    en: {
      projects: 'Projects', menu: 'Menu', pub1Title: 'Project release: TPP RF', vwTitle: 'AI assistant VEWOO', vwText: 'Tells about the company and builds a personalized proposal page on your site.', services: 'Services', publications: 'Publications', discuss: 'Discuss a project', contacts: 'Contacts', allProjects: 'All projects', social: 'Social', studio: 'Studio', studioTitle: 'We are always at the forefront, so we feel where the market is heading and know what cool is', clientsTitle: 'Our clients\nall over the world', talkTitle: 'Talk to VEWOO,', talkTitle2: 'it will advise you', talkAsk: 'What are you looking for on the site?', aboutStudio: 'More about the studio', vewooAi: 'VEWOO AI', vewooRun: 'Launch VEWOO', vewooHi: 'Hi, I’m VEWOO!', vewooGo: 'Go!', vewooHelp: 'Can I help you?', vewooClick: 'Click me!', settings: 'Settings',
      work: 'Work', about: 'About', process: 'Process', careers: 'Careers',
      heroL1: 'Websites, branding & products', heroEm: 'worldwide', heroL2: 'studio',
      worksTitle2: 'into unforgettable form', stL1: 'We turn ideas', stL2: 'into unforgettable', stForm: 'form',
      heroText: 'There is often a gap between how good a company is and how well it is perceived. We help close that gap.',
      tagBrand: 'Branding', tagWeb: 'Websites', tagProduct: 'Products', tagMotion: '3D & motion', watchReel: 'Watch showreel',
      showreel: 'Showreel', soundOn: 'Sound on', soundOff: 'Sound off',
      like: 'Like', share: 'Share', sound: 'Sound', openProject: 'View project', more: 'View details', awards: 'Recognition', shots: 'Project stills', textPh: 'A short project description goes here: the brief, what we made and the result.', awardPh: 'Award name', sourcePh: 'Platform · year',
      copied: 'Link copied', copyLink: 'Copy link', igHint: 'Link copied — paste it into an Instagram message', fullPage: 'Full page', projectSite: 'Project website', anims: 'Animations', description: 'Description', close: 'Close', next: 'Next project',
      watch: 'View', drag: 'Drag', year: 'Year', discipline: 'Discipline', light: 'Light', dark: 'Dark', contact: 'Email', client: 'Client', linksLabel: 'Links', caseShots: 'Website shots'
    }
  };
  var lang = 'ru';
  function t(k) { return (T[lang] && T[lang][k]) || T.en[k] || k; }
  function pick(o) { return !o ? '' : typeof o === 'string' ? o : (o[lang] || o.en || ''); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // Посимвольная разбивка ссылок — самая дорогая часть первой раскладки (около 4 объектов раскладки на символ).
  // До первой отрисовки разбиваем только то, что может оказаться на первом экране; ссылки в скрытых меню и панели,
  // в ленте работ, плеере и подвале — сразу после неё, порциями по ~10 мс (ширина текста от разбивки меняется < 2 px)
  var ROLL_LATER = '.menu, .ppanel, .ppreview, #works, .player, .studio-tr, .end, .foot, .foot-base, .reels';
  var rollQ = [], rollReady = false;
  afterFirst(function () {
    rollReady = true;
    (function chunk() {
      var t0 = performance.now();
      while (rollQ.length && performance.now() - t0 < 10) rollOne(rollQ.shift());
      if (rollQ.length) setTimeout(chunk, 0);
    })();
  });
  function roll(scope) {
    (scope || document).querySelectorAll('.link').forEach(function (el) {
      if (!rollReady && el.closest(ROLL_LATER)) { if (rollQ.indexOf(el) < 0) rollQ.push(el); }
      else rollOne(el);
    });
  }
  function rollOne(el) {
    {
      if (el.children.length && !el.querySelector('.roll')) return;
      var text = el.textContent;
      if (el.dataset.rolled === text && el.querySelector('.roll')) return;
      el.dataset.rolled = text;
      el.setAttribute('aria-label', text);
      if (el.classList.contains('next-name') || text.indexOf(' ') > -1) {
        var k = 0, n = Array.from(text).length;
        el.innerHTML = text.split(' ').map(function (w) {
          var out = '<span class="roll" aria-hidden="true" style="--n:' + n + '">' + Array.from(w).map(function (c) {
            return '<span class="ch" style="--k:' + (k++) + '" data-c="' + esc(c) + '">' + esc(c) + '</span>';
          }).join('') + '</span>';
          k++;
          return out;
        }).join(' ');
        return;
      }
      el.innerHTML = '<span class="roll" aria-hidden="true" style="--n:' + Array.from(text).length + '">' + Array.from(text).map(function (c, k) {
        var ch = c === ' ' ? '\u00a0' : esc(c);
        return '<span class="ch" style="--k:' + k + '" data-c="' + ch + '">' + ch + '</span>';
      }).join('') + '</span>';
    }
  }

  var ROLL_HOSTS = '.link, .ptab, .pub-card, .work-link, .works-all, .studio-more, .btn, .ct-vw, .sheet-item, .pd-link, .pinfo-link, .c-open';
  var rollStill = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rollWanted(r) {
    for (var el = r; el && el !== document; el = el.parentNode) {
      if (el.matches && el.matches(ROLL_HOSTS) && (el.matches(':hover') || el.matches(':focus-visible'))) return true;
    }
    return false;
  }
  function rollPlay(r, dir) {
    r.rollBusy = r.querySelectorAll('.ch').length;
    if (!r.rollBusy) return;
    r.rollAt = dir;
    r.classList.remove('is-up', 'is-down');
    r.classList.add(dir === 'up' ? 'is-up' : 'is-down');
    if (!r.rollBound) {
      r.rollBound = true;
      r.addEventListener('animationend', function (ev) {
        if (ev.target.parentNode !== r || --r.rollBusy > 0) return;
        r.rollBusy = 0;
        if (r.rollAt === 'down') { r.classList.remove('is-down'); r.rollAt = ''; }
        rollSync(r);
      });
    }
  }
  function rollSync(r) {
    if (rollStill || r.rollBusy) return;
    var want = rollWanted(r);
    if (want && r.rollAt !== 'up') rollPlay(r, 'up');
    else if (!want && r.rollAt === 'up') rollPlay(r, 'down');
  }
  function rollEvent(e) {
    for (var el = e.target; el && el.closest && (el = el.closest(ROLL_HOSTS)); el = el.parentNode) {
      var rolls = el.classList.contains('roll') ? [el] : el.querySelectorAll('.roll');
      Array.prototype.forEach.call(rolls, rollSync);
    }
  }
  ['mouseover', 'mouseout', 'focusin', 'focusout'].forEach(function (type) {
    document.addEventListener(type, function (e) { setTimeout(function () { rollEvent(e); }, 0); });
  });

  function applyLang() {
    root.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = t(el.dataset.i18n); });
    roll();
    document.querySelectorAll('[data-set-lang]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.setLang === lang); });
    document.dispatchEvent(new CustomEvent('moroz:lang'));
  }

  document.addEventListener('click', function (e) {
    var l = e.target.closest('[data-set-lang]');
    if (l) { lang = l.dataset.setLang; store.set('moroz-lang', lang); applyLang(); }
  });

  var BLOB_MODES = [
    { k: 2, w: 8.0, a: 0.40 }, { k: 3, w: 10.5, a: 0.35 }, { k: 4, w: 13.0, a: 0.25 }, { k: 5, w: 15.5, a: 0.15 },
    { k: 7, w: 19.0, a: 0.12 }, { k: 9, w: 23.0, a: 0.09 }, { k: 12, w: 27.0, a: 0.06 }
  ];
  function blobShape(POINTS) {
    var modes = BLOB_MODES;
    var cosT = new Float32Array(POINTS), sinT = new Float32Array(POINTS);
    var shape = modes.map(function () { return new Float32Array(POINTS); });
    for (var i = 0; i < POINTS; i++) {
      var th = (i / POINTS) * Math.PI * 2;
      cosT[i] = Math.cos(th); sinT[i] = Math.sin(th);
      for (var m = 0; m < modes.length; m++) shape[m][i] = modes[m].a * Math.cos(modes[m].k * th + m);
    }
    var px = new Float32Array(POINTS), py = new Float32Array(POINTS), phase = new Float32Array(modes.length);
    var draw = function (ctx, r, energy, t, base, mix) {
      var amp = energy * 0.08;
      mix = base && base.x ? mix || 0 : 0;
      for (var m = 0; m < modes.length; m++) phase[m] = amp * Math.sin(modes[m].w * t + m * 1.7);
      for (var i = 0; i < POINTS; i++) {
        var off = 0;
        for (var m2 = 0; m2 < modes.length; m2++) off += shape[m2][i] * phase[m2];
        var rr = Math.max(r, 0) * (1 + off);
        px[i] = cosT[i] * rr; py[i] = sinT[i] * rr;
        if (mix) {
          var d = off * base.amp;
          px[i] = (1 - mix) * px[i] + mix * (base.x[i] + base.nx[i] * d);
          py[i] = (1 - mix) * py[i] + mix * (base.y[i] + base.ny[i] * d);
        }
      }
      ctx.beginPath();
      var last = POINTS - 1;
      ctx.moveTo((px[last] + px[0]) / 2, (py[last] + py[0]) / 2);
      for (var j = 0; j < POINTS; j++) {
        var n = j === last ? 0 : j + 1;
        ctx.quadraticCurveTo(px[j], py[j], (px[j] + px[n]) / 2, (py[j] + py[n]) / 2);
      }
      ctx.fill();
    };
    draw.capsule = function (out, w, h) {
      if (!out.x) { out.x = new Float32Array(POINTS); out.y = new Float32Array(POINTS); out.nx = new Float32Array(POINTS); out.ny = new Float32Array(POINTS); }
      var a = Math.max(0, w - h), arc = Math.PI * h, L = 4 * a + 2 * arc;
      out.amp = h * 1.3;
      for (var i = 0; i < POINTS; i++) {
        var u = i / POINTS * L, cx, ang;
        if (u < arc / 2) { cx = a; ang = u / h; }
        else if ((u -= arc / 2) < 2 * a) { out.x[i] = a - u; out.y[i] = h; out.nx[i] = 0; out.ny[i] = 1; continue; }
        else if ((u -= 2 * a) < arc) { cx = -a; ang = Math.PI / 2 + u / h; }
        else if ((u -= arc) < 2 * a) { out.x[i] = -a + u; out.y[i] = -h; out.nx[i] = 0; out.ny[i] = -1; continue; }
        else { u -= 2 * a; cx = a; ang = 1.5 * Math.PI + u / h; }
        out.nx[i] = Math.cos(ang); out.ny[i] = Math.sin(ang);
        out.x[i] = cx + h * out.nx[i]; out.y[i] = h * out.ny[i];
      }
    };
    return draw;
  }

  var DOT = '<canvas class="pdot" aria-hidden="true"></canvas>';
  var hoverable = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var PHONE = '+7 778 098-77-23', TEL = '+77780987723', MAIL = 'hello@bymoroz.com', TG = 'https://t.me/ioannmoroz', WA = 'https://wa.me/77780987723';
  var SOCIAL = {
    awwwards: '#', behance: 'https://www.behance.net/bymoroz', dprofile: 'https://dprofile.ru/bymoroz',
    linkedin: '#', instagram: 'https://www.instagram.com/bymorozcom/', facebook: '#',
    telegram: TG, whatsapp: WA
  };


  function buildPanel() {
    var tab = document.createElement('button');
    tab.className = 'ptab'; tab.type = 'button';
    tab.setAttribute('aria-controls', 'ppanel'); tab.setAttribute('aria-expanded', 'false');
    tab.innerHTML = '<span data-i18n="projects"></span>';

    var panel = document.createElement('aside');
    panel.className = 'ppanel'; panel.id = 'ppanel';
    panel.setAttribute('data-lenis-prevent', '');
    panel.innerHTML =
      '<div class="pview"><ul class="plist"></ul></div>';

    var preview = document.createElement('a');
    preview.className = 'ppreview'; preview.href = 'projects/';
    preview.setAttribute('aria-hidden', 'true'); preview.tabIndex = -1;
    preview.dataset.cursor = 'view';
    preview.innerHTML = '<div class="ppreview-media"><span class="ph-title"></span><figcaption class="caption-row"></figcaption></div>';
    var media = preview.querySelector('.ppreview-media');
    var clips = {};
    DATA.forEach(function (p) {
      var v = document.createElement('video');
      v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
      v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
      // постер ставит preload(): иначе 17 полноразмерных обложек (~2,3 МБ) качались при каждой загрузке страницы,
      // ещё до первого экрана, хотя панель скрыта
      v.addEventListener('error', function () { v.dataset.missing = '1'; if (current === p.slug) media.classList.add('missing'); });
      media.appendChild(v);
      clips[p.slug] = v;
    });
    var loaded = false;
    // формат постеров — тот же, что браузер уже выбрал для <picture> на странице (avif/webp), иначе исходный jpg
    // (смотрим первую уже загруженную картинку: ленивые — например, рейл на /projects/ — ещё без currentSrc)
    function bestImg(src) {
      var ims = document.querySelectorAll('picture > img'), m = null;
      for (var i = 0; i < ims.length && !m; i++) m = (ims[i].currentSrc || '').match(/\.(avif|webp)(?=$|[?#])/);
      return m && /\.jpg$/.test(src) ? src.replace(/\.jpg$/, '.' + m[1]) : src;
    }
    function preload() {
      if (loaded) return;
      loaded = true;
      DATA.forEach(function (p) {
        var v = clips[p.slug], ps = p.previewPoster || p.poster;
        if (ps) v.poster = bestImg(ps);
        v.preload = 'auto'; v.src = p.preview || p.video; v.load();
      });
    }
    function preloadIdle() { setTimeout(function () { (window.requestIdleCallback || setTimeout)(preload, { timeout: 4000 }); }, 2500); }
    // заранее (в простое после загрузки) превью нужны только там, где их показывает наведение мыши;
    // на тач-устройствах панель грузит их при открытии (open() → preload())
    if (hoverable) {
      if (document.readyState === 'complete') preloadIdle();
      else addEventListener('load', preloadIdle);
    }
    tab.addEventListener('pointerenter', preload);
    function playClip(v) {
      v.muted = true;
      var pr = v.play();
      if (pr && pr.catch) pr.catch(function () {
        var retry = function () { removeEventListener('pointermove', retry); if (!v.paused) return; v.play().catch(function () {}); };
        addEventListener('pointermove', retry);
      });
    }
    function pauseAll() { DATA.forEach(function (p) { clips[p.slug].pause(); }); }

    var scrim = document.createElement('div');
    scrim.className = 'pscrim'; scrim.setAttribute('aria-hidden', 'true');
    document.body.append(scrim, preview, panel, tab);

    var ul = panel.querySelector('.plist'), view = panel.querySelector('.pview');
    var copies = 2;
    function renderList() {
      var items = function (copy) {
        return DATA.map(function (p, i) {
          return '<li style="--i:' + i + '"' + (copy ? ' aria-hidden="true"' : '') + '><a href="projects/#' + p.slug + '" data-slug="' + p.slug + '"' + (copy ? ' tabindex="-1"' : '') + '>' +
            '<span class="pname">' + esc(pick(p.title)) + DOT + '</span><span class="pmeta">' + esc(pick(p.category)) + '</span></a></li>';
        }).join('');
      };
      var html = items(false);
      for (var c = 1; c < copies; c++) html += items(true);
      ul.innerHTML = html;
    }
    function fitCopies() {
      var one = ul.scrollHeight / copies;
      if (!one) return;
      var need = Math.max(2, Math.ceil(view.clientHeight / one) + 1);
      if (need !== copies) { copies = need; renderList(); }
    }
    addEventListener('resize', function () { if (panel.classList.contains('open')) fitCopies(); });
    renderList();
    document.addEventListener('moroz:lang', function () { renderList(); hidePreview(); });

    var current = null;
    var phTitle = preview.querySelector('.ph-title'), cap = preview.querySelector('.caption-row');

    function show(slug) {
      if (slug === current) return;
      var p = DATA.find(function (x) { return x.slug === slug; });
      if (!p) return;
      var prev = current && clips[current];
      current = slug;
      clearTimeout(hideTimer);
      preview.href = 'projects/#' + slug;
      cap.innerHTML = '<div class="in"><span class="tt">' + esc(pick(p.title)) + '</span><span class="yr">' + esc(p.year || '') + '</span></div>';
      phTitle.textContent = pick(p.title);
      var v = clips[slug];
      media.classList.toggle('missing', !!v.dataset.missing);
      loader(media, v, false);
      if (!v._gasPanel) {
        v._gasPanel = true;
        v.addEventListener('loadeddata', function () { if (current === slug) setLoading(media, false); });
        v.addEventListener('canplay', function () { if (current === slug && v.paused) playClip(v); });
      }
      DATA.forEach(function (x) { clips[x.slug].style.zIndex = 0; });
      if (prev) prev.style.zIndex = 1;
      v.style.zIndex = 2;
      if (v.classList.contains('on')) {
        v.style.transition = 'none';
        v.classList.remove('on');
        void v.offsetWidth;
        v.style.transition = '';
      }
      if (!preview.classList.contains('show') || !prev) v.style.transition = 'none';
      v.classList.add('on');
      void v.offsetWidth;
      v.style.transition = '';
      playClip(v);
      preview.classList.add('show');
      clearTimeout(wipeTimer);
      wipeTimer = setTimeout(function () { closeAll(slug); }, 800);
    }
    var wipeTimer;
    function closeAll(keep) {
      DATA.forEach(function (p) {
        var c = clips[p.slug];
        if (p.slug === keep) return;
        if (!c.paused) c.pause();
        if (!c.classList.contains('on')) return;
        c.style.transition = 'none';
        c.classList.remove('on');
        void c.offsetWidth;
        c.style.transition = '';
      });
    }
    var hideTimer;
    function hideSoon() { clearTimeout(hideTimer); hideTimer = setTimeout(hidePreview, 220); }
    function hidePreview() {
      clearTimeout(hideTimer);
      preview.classList.remove('show');
      clearTimeout(wipeTimer);
      wipeTimer = setTimeout(function () { if (!current) closeAll(null); }, 550);
      current = null;
    }

    var T = null, J = null, M = 0, S = 0, raf = 0, last = 0;
    var BEND = 90;
    function bend() {
      var links = ul.querySelectorAll('a[data-slug]');
      if (J === null) { links.forEach(function (a) { a.style.transform = ''; }); return; }
      var box = view.getBoundingClientRect(), y = box.top + J, reach = 0.22 * panel.clientHeight;
      links.forEach(function (a) {
        var r = a.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - y);
        var k = (d < reach ? 1 - d / reach : 0) * M;
        a.style.transform = k ? 'translateX(' + (-BEND * k).toFixed(1) + 'px)' : '';
      });
    }
    function step(now) {
      var dt = last ? Math.min(now - last, 64) : 16;
      last = now;
      if (J === null) { raf = 0; last = 0; return; }
      if (T !== null) { var j = J + (T - J) * (1 - Math.exp(-dt / 80)); J = Math.abs(T - j) < 0.3 ? T : j; }
      var m = M + (S - M) * (1 - Math.exp(-dt / 150));
      M = Math.abs(S - m) < 0.005 ? S : m;
      if (M === 0) { J = null; T = null; }
      bend();
      if (J === null || ((T === null || J === T) && M === S)) { raf = 0; last = 0; }
      else raf = requestAnimationFrame(step);
    }
    function kick() { if (!raf) raf = requestAnimationFrame(step); }
    if (hoverable) {
      view.addEventListener('mousemove', function (e) {
        T = e.clientY - view.getBoundingClientRect().top; S = 1;
        if (J === null) { J = T; M = 0; }
        kick();
      }, { passive: true });
      view.addEventListener('mouseleave', function () { T = null; S = 0; kick(); });
    }

    var SPEED = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 24;
    var off = 0, speed = SPEED, onList = false, mRaf = 0, mLast = 0;
    function marquee(now) {
      var dt = mLast ? Math.min(now - mLast, 64) : 16;
      mLast = now;
      speed += ((onList ? 0 : SPEED) - speed) * (1 - Math.exp(-dt / 300));
      var h = ul.scrollHeight / copies;
      if (h) { off = ((off + speed * dt / 1000) % h + h) % h; ul.style.transform = 'translateY(' + (-off).toFixed(2) + 'px)'; }
      if (J !== null) bend();
      mRaf = requestAnimationFrame(marquee);
    }
    function startMarquee() { fitCopies(); if (!mRaf) { mLast = 0; mRaf = requestAnimationFrame(marquee); } }
    function stopMarquee() { cancelAnimationFrame(mRaf); mRaf = 0; }
    view.addEventListener('mouseenter', function () { onList = true; });
    view.addEventListener('mouseleave', function () { onList = false; });
    view.addEventListener('wheel', function (e) {
      e.preventDefault();
      var h = ul.scrollHeight / copies;
      off = ((off + e.deltaY) % h + h) % h;
    }, { passive: false });

    ul.addEventListener('mouseover', function (e) { var a = e.target.closest('a[data-slug]'); if (a) show(a.dataset.slug); });

    var DOT_CSS = 12, DOT_R = 3, dotCv = null, dotRaf = 0, dotClock = 0, dotLast = 0, drawDot = blobShape(48);
    var ddpr = Math.min(window.devicePixelRatio || 1, 2);
    function dotFrame(now) {
      dotRaf = 0;
      if (!dotCv || !panel.classList.contains('open')) return;
      var dt = dotLast ? Math.min(now - dotLast, 64) / 1000 : 0.016;
      dotLast = now; dotClock += dt * 1.8;
      var c = dotCv.getContext('2d');
      if (dotCv.width !== DOT_CSS * ddpr) { dotCv.width = dotCv.height = DOT_CSS * ddpr; }
      c.setTransform(ddpr, 0, 0, ddpr, DOT_CSS * ddpr / 2, DOT_CSS * ddpr / 2);
      c.clearRect(-DOT_CSS / 2, -DOT_CSS / 2, DOT_CSS, DOT_CSS);
      if (!dotCv._color) dotCv._color = getComputedStyle(dotCv).color;
      c.fillStyle = dotCv._color;
      drawDot(c, DOT_R, 2.2, dotClock);
      dotRaf = requestAnimationFrame(dotFrame);
    }
    ul.addEventListener('mouseover', function (e) {
      var a = e.target.closest('a[data-slug]'), cv = a && a.querySelector('.pdot');
      if (cv && cv !== dotCv) { dotCv = cv; dotLast = 0; }
      if (dotCv && !dotRaf) dotRaf = requestAnimationFrame(dotFrame);
    });
    ul.addEventListener('focusin', function (e) { var a = e.target.closest('a[data-slug]'); if (a) show(a.dataset.slug); });
    view.addEventListener('mouseleave', hideSoon);

    var timer;
    function label(on) {
      if (hoverable) return;
      var s = tab.firstChild;
      s.dataset.i18n = on ? 'close' : 'projects'; s.textContent = t(s.dataset.i18n);
    }
    function open() {
      if (root.classList.contains('menu-open')) return;
      clearTimeout(timer);
      if (!panel.classList.contains('open')) { preload(); startMarquee(); }
      panel.classList.add('open'); scrim.classList.add('show'); tab.setAttribute('aria-expanded', 'true');
      root.classList.add('ppanel-open');
      label(true);
    }
    function close() {
      clearTimeout(timer);
      label(false);
      panel.classList.remove('open'); scrim.classList.remove('show'); tab.setAttribute('aria-expanded', 'false');
      root.classList.remove('ppanel-open');
      hidePreview();
      pauseAll();
      stopMarquee();
    }
    function closeSoon() { clearTimeout(timer); timer = setTimeout(close, 250); }

    if (hoverable) {
      tab.addEventListener('mouseenter', open);
      [tab, panel, preview].forEach(function (el) {
        el.addEventListener('mouseenter', function () { clearTimeout(timer); });
        el.addEventListener('mouseleave', closeSoon);
      });
      preview.addEventListener('mouseenter', function () { clearTimeout(hideTimer); });
      preview.addEventListener('mouseleave', hideSoon);
    }
    tab.addEventListener('click', function () {
      if (hoverable) open();
      else panel.classList.contains('open') ? close() : open();
    });
    panel.addEventListener('focusin', open);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    document.addEventListener('click', function (e) {
      if (!panel.contains(e.target) && !tab.contains(e.target) && !preview.contains(e.target)) close();
    });
    document.addEventListener('moroz:close-projects', close);
  }

  function buildMenu() {
    var btn = document.createElement('button');
    btn.className = 'ptab mtab'; btn.type = 'button';
    btn.setAttribute('aria-controls', 'menu'); btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<span class="link" data-i18n="menu"></span><span class="ptab-ic" aria-hidden="true"><i></i><i></i></span>';

    var POLY = '<polygon stroke-width="14" stroke-linejoin="round" points="50,14 81.2,32 81.2,68 50,86 18.8,68 18.8,32"';
    var edges = '';
    for (var k = 8; k >= 1; k--) edges += '<svg class="mm-edge" style="--k:' + k + ';--c:hsl(214 9% ' + (70 - k * 4) + '%)" viewBox="0 0 100 100">' + POLY + '/></svg>';
    var STAR = '<svg viewBox="0 0 24 24"><path d="M12 0C13 8 16 11 24 12 16 13 13 16 12 24 11 16 8 13 0 12 8 11 11 8 12 0Z"/></svg>';
    var MARKHTML =
      '<span class="mm" role="img" aria-label="moroz®"><span class="mm-tilt"><span class="mm-float">' + edges +
      '<svg class="mm-face" viewBox="0 0 100 100" aria-hidden="true"><defs>' +
        '<linearGradient id="mmBase" gradientUnits="userSpaceOnUse" x1="20" y1="10" x2="80" y2="92"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#eef1f5"/><stop offset="1" stop-color="#c9d0da"/></linearGradient>' +
        '<radialGradient id="mmLight" gradientUnits="userSpaceOnUse" cx="38" cy="30" r="52"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="mmGlint" gradientUnits="userSpaceOnUse" x1="30" y1="0" x2="70" y2="100"><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".85"/><stop offset=".58" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
        '<clipPath id="mmClip">' + POLY + ' fill="#000" stroke="#000"/></clipPath>' +
      '</defs>' + POLY + ' fill="url(#mmBase)" stroke="url(#mmBase)"/>' + POLY + ' fill="url(#mmLight)" stroke="url(#mmLight)"/>' +
      '<g clip-path="url(#mmClip)"><rect class="mm-glint" x="-20" y="0" width="140" height="100" fill="url(#mmGlint)"/></g></svg>' +
      '<span class="mm-m" aria-hidden="true"><span>m<span class="r"><svg viewBox="-1 -1 22 22" aria-hidden="true"><circle cx="10" cy="10" r="8.6" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M7.8 14.2V5.9h2.9a2.35 2.35 0 0 1 0 4.7H7.8m3.2 0 2.4 3.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></svg></span></span></span>' +
      '<span class="mm-spark" style="--x:50%;--y:9%;--d:.4s">' + STAR + '</span>' +
      '<span class="mm-spark" style="--x:86%;--y:28%;--d:1.9s">' + STAR + '</span>' +
      '<span class="mm-spark" style="--x:16%;--y:72%;--d:3.1s">' + STAR + '</span>' +
      '</span></span></span>';
    var items = [['studio', 'studio/', 'heart'], ['projects', 'projects/', 'star'], ['contacts', 'contacts/', 'liquid'], ['vewooAi', 'https://vewoo.bymoroz.com', 'vewoo', true]];
    function ext(key, text) { return '<li><a class="link" href="' + SOCIAL[key] + '" target="_blank" rel="noopener" data-state="brand:' + text.toLowerCase() + '">' + text + '</a></li>'; }
    var menu = document.createElement('div');
    menu.className = 'menu'; menu.id = 'menu';
    menu.setAttribute('role', 'dialog'); menu.setAttribute('aria-modal', 'true'); menu.setAttribute('aria-label', 'Menu');
    menu.setAttribute('data-lenis-prevent', '');
    menu.innerHTML =
      '<div class="menu-mark">' + MARKHTML + '</div>' +
      '<ul class="menu-list">' + items.map(function (it, i) {
        return '<li><a href="' + it[1] + '"' + (it[3] ? ' target="_blank" rel="noopener"' : '') + ' style="--i:' + i + '" data-state="' + it[2] + '" data-i18n="' + it[0] + '"></a></li>';
      }).join('') + '</ul>' +
      '<div class="menu-foot">' +
        '<ul class="menu-col">' + ext('awwwards', 'Awwwards') + ext('behance', 'Behance') + ext('dprofile', 'Dprofile') + '</ul>' +
        '<ul class="menu-col">' + ext('linkedin', 'LinkedIn') + ext('instagram', 'Instagram') + ext('facebook', 'Facebook') + '</ul>' +
        '<ul class="menu-col">' + ext('telegram', 'Telegram') + ext('whatsapp', 'WhatsApp') +
          '<li><a class="link" href="tel:' + TEL + '" data-state="liquid">' + PHONE + '</a></li><li><a class="link" href="mailto:' + MAIL + '" data-state="liquid">' + MAIL + '</a></li></ul>' +
      '</div>';
    [].forEach.call(menu.querySelectorAll('.menu-foot li'), function (li, i) { li.style.setProperty('--i', i); });
    var mscrim = document.createElement('div');
    mscrim.className = 'mscrim'; mscrim.setAttribute('aria-hidden', 'true');
    document.body.append(mscrim, menu, btn);

    var tab = document.querySelector('.ptab:not(.mtab)');
    function place() { if (tab) btn.style.setProperty('--mtab-r', (innerWidth - tab.getBoundingClientRect().left + 28) + 'px'); }
    // в кадре, а не сразу: замер посреди сборки страницы заставлял браузер считать раскладку всей страницы лишний раз
    requestAnimationFrame(place);
    var placeSoon = inFrame(place);
    addEventListener('resize', placeSoon);
    // тоже в кадре: applyLang шлёт moroz:lang ещё во время выполнения скрипта — синхронный замер пересчитывал раскладку
    document.addEventListener('moroz:lang', placeSoon);
    if (document.fonts) document.fonts.ready.then(placeSoon);

    function open() {
      menu.classList.add('open'); root.classList.add('menu-open');
      btn.setAttribute('aria-expanded', 'true'); btn.firstChild.dataset.i18n = 'close'; btn.firstChild.textContent = t('close'); roll(btn);
      if (lenis) lenis.stop();
    }
    function close() {
      menu.classList.remove('open'); root.classList.remove('menu-open');
      btn.setAttribute('aria-expanded', 'false'); btn.firstChild.dataset.i18n = 'menu'; btn.firstChild.textContent = t('menu'); roll(btn);
      if (lenis) lenis.start();
    }
    btn.addEventListener('click', function () { menu.classList.contains('open') ? close() : open(); });
    btn.addEventListener('pointerenter', function () { document.dispatchEvent(new CustomEvent('moroz:close-projects')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('open')) close(); });
    menu.addEventListener('click', function (e) { var a = e.target.closest('a[href^="#"]'); if (a) close(); });
    document.addEventListener('click', function (e) {
      var path = e.composedPath ? e.composedPath() : [e.target];
      if (menu.classList.contains('open') && path.indexOf(menu) < 0 && path.indexOf(btn) < 0) close();
    });

    var mmBox = menu.querySelector('.mm'), tilt = menu.querySelector('.mm-tilt'), light = menu.querySelector('#mmLight');
    var tx = 0, ty = 0, cx = 0, cy = 0, spin = 0, gl = null, glTried = false, t0 = performance.now();
    if (hoverable) {
      document.addEventListener('mousemove', function (e) {
        if (!menu.classList.contains('open')) return;
        var m = mmBox.getBoundingClientRect(), p = menu.getBoundingClientRect();
        var clamp = function (v) { return Math.max(-0.35, Math.min(0.35, v)); };
        tx = clamp((e.clientX - (m.left + m.width / 2)) / p.width * 0.6);
        ty = clamp((e.clientY - (m.top + m.height / 2)) / p.height * 0.6);
      });
      document.addEventListener('mouseleave', function () { tx = ty = 0; });
    }
    function load3D() {
      if (glTried) return;
      glTried = true;
      var holder = document.createElement('span');
      holder.className = 'mm-gl'; holder.setAttribute('aria-hidden', 'true');
      mmBox.appendChild(holder);
      import(new URL('assets/mark3d.js?v=32', document.baseURI).href)
        .then(function (mod) {
        gl = mod.create(holder);
        gl.state(want);
        addEventListener('resize', gl.resize);
        requestAnimationFrame(function () { mmBox.classList.add('is-3d'); });
      }).catch(function (err) { console.warn('moroz: 3D-знак не загрузился', err); holder.remove(); mmBox.classList.add('no-3d'); });
    }
    // three.js и шрифт знака — около секунды работы главного потока. Раньше они грузились сами через 1,2 с после загрузки
    // страницы и подвешивали прокрутку; теперь — когда к меню тянутся (наведение, фокус, касание кнопки). Меню открыли
    // раньше — знак грузит open (MutationObserver ниже), до этого виден плоский знак
    function preload3D() { vtDone.then(function () { (window.requestIdleCallback || setTimeout)(load3D); }); }
    ['pointerenter', 'focus', 'touchstart'].forEach(function (ev) { btn.addEventListener(ev, preload3D, { once: true, passive: true }); });
    var list = menu.querySelector('.menu-list'), want = 'solid';
    function setState(st) { want = st; if (gl) gl.state(st); }
    list.addEventListener('mouseover', function (e) { var a = e.target.closest('[data-state]'); if (a) setState(a.dataset.state); });
    list.addEventListener('focusin', function (e) { var a = e.target.closest('[data-state]'); if (a) setState(a.dataset.state); });
    list.addEventListener('mouseleave', function () { setState('solid'); });
    list.addEventListener('focusout', function () { setState('solid'); });
    var foot = menu.querySelector('.menu-foot');
    foot.addEventListener('mouseover', function (e) { var a = e.target.closest('[data-state]'); setState(a ? a.dataset.state : 'solid'); });
    foot.addEventListener('focusin', function (e) { var a = e.target.closest('[data-state]'); setState(a ? a.dataset.state : 'solid'); });
    foot.addEventListener('mouseleave', function () { setState('solid'); });
    foot.addEventListener('focusout', function () { setState('solid'); });
    function spinFrame(now) {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      if (gl) gl.frame(cx, cy, (now - t0) / 1000);
      else {
        tilt.style.transform = 'rotateY(' + (cx * 50).toFixed(3) + 'deg) rotateX(' + (-cy * 50).toFixed(3) + 'deg)';
        light.setAttribute('cx', (38 - cx * 90).toFixed(2));
        light.setAttribute('cy', (30 - cy * 90).toFixed(2));
      }
      spin = menu.classList.contains('open') ? requestAnimationFrame(spinFrame) : 0;
    }
    new MutationObserver(function () {
      if (!menu.classList.contains('open')) return;
      load3D();
      if (!spin) spin = requestAnimationFrame(spinFrame);
    }).observe(menu, { attributes: true, attributeFilter: ['class'] });
  }

  function initGrid() {
    var g = document.createElement('div');
    g.className = 'grid12'; g.setAttribute('aria-hidden', 'true');
    g.innerHTML = new Array(13).join('<i></i>');
    document.body.appendChild(g);
    var on = false;
    function set(v) { on = v; g.classList.toggle('show', on); store.set('moroz-grid', on ? '1' : '0'); }
    set(on);
    document.addEventListener('keydown', function (e) {
      if ((e.key === 'g' || e.key === 'G' || e.key === 'п' || e.key === 'П') && !e.metaKey && !e.ctrlKey && !e.altKey
          && !/input|textarea|select/i.test(e.target.tagName)) set(!on);
    });
  }

  function initCursor(ev) {
    if (!hoverable) return;
    root.classList.add('has-cursor');
    var fx = document.createElement('div');
    fx.id = 'fx';
    fx.innerHTML = '<canvas id="trail"></canvas><canvas id="cursor"></canvas>';
    document.body.appendChild(fx);

    var cv = fx.querySelector('#cursor'), ctx = cv.getContext('2d');
    var SIZE = 440, POINTS = 64, R_IDLE = 4.5, R_HOVER = 16, R_VIEW = 44;
    var BLOB = '#dcdcdc';
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = cv.height = SIZE * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, SIZE * dpr / 2, SIZE * dpr / 2);
    ctx.fillStyle = BLOB;

    var mouse = ev ? { x: ev.clientX, y: ev.clientY } : { x: innerWidth / 2, y: innerHeight / 2 };
    var pos = { x: mouse.x, y: mouse.y };
    var r = R_IDLE, vr = 0, rTarget = R_IDLE;
    var IDLE_ENERGY = 3, IDLE_SPEED = 0.3;
    var energy = IDLE_ENERGY, energyTarget = IDLE_ENERGY;
    var label = 0, labelTarget = 0, speed = IDLE_SPEED, speedTarget = IDLE_SPEED, clock = 0, lastNow = 0;
    var PILL = 'a, button', NO_PILL = '.ptab:not(.mtab), [data-cursor], .menu-list a, .pub-card, .about-cta, .plist a, .vewoo, .work-link', PILL_MAX_W = 360, PILL_MAX_H = 60;
    var pillEl = null, pillTxt = null, pill = 0, vp = 0, pillBase = {};
    function pillTarget(el) {
      var a = el && el.closest ? el.closest(PILL) : null;
      if (!a || a.matches(NO_PILL) || !a.textContent.trim() || +getComputedStyle(a).opacity < 0.5) return null;
      var txt = a.querySelector('.link, .pname') || a, parts = [txt];
      [].forEach.call(a.querySelectorAll('.ptab-ic, svg'), function (ic) { if (!txt.contains(ic)) parts.push(ic); });
      pillTxt = parts;
      var b = pillRect();
      if (b.width > PILL_MAX_W || b.height > PILL_MAX_H) { pillTxt = null; return null; }
      return a;
    }
    function pillRect() {
      var l = Infinity, t = Infinity, r = -Infinity, btm = -Infinity;
      pillTxt.forEach(function (el) {
        var q = el.getBoundingClientRect();
        if (!q.width && !q.height) return;
        l = Math.min(l, q.left); t = Math.min(t, q.top); r = Math.max(r, q.right); btm = Math.max(btm, q.bottom);
      });
      return { left: l, top: t, width: r - l, height: btm - t };
    }
    var idle = false;
    var WAVE_DUR = 0.6, waveStart = -1, clickPending = false, waveSmall = false, clickSmall = false;

    var TRAIL = 14, TRAIL_COLOR = '#686868', trail = [], trailIdle = false;
    var tcv = fx.querySelector('#trail'), tctx = tcv.getContext('2d');
    for (var ti = 0; ti < TRAIL; ti++) trail.push({ x: mouse.x, y: mouse.y });

    function resizeTrail() {
      tcv.width = innerWidth * dpr; tcv.height = innerHeight * dpr;
      tcv.style.width = innerWidth + 'px'; tcv.style.height = innerHeight + 'px';
      tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      tctx.fillStyle = TRAIL_COLOR;
      trailIdle = false;
    }
    window.addEventListener('resize', resizeTrail);

    function drawWave(p, width) {
      var e = 1 - Math.pow(1 - p, 3);
      tctx.globalAlpha = 1 - p;
      tctx.beginPath();
      tctx.arc(pos.x, pos.y, width + e * (waveSmall ? 10 : 20), 0, Math.PI * 2);
      tctx.fill();
      tctx.globalAlpha = 1;
    }

    function drawTrail(width, wave) {
      var pts = [pos].concat(trail), n = pts.length, L = [], R = [];
      for (var i = 0; i < n; i++) {
        var a = pts[Math.max(i - 1, 0)], b = pts[Math.min(i + 1, n - 1)];
        var dx = a.x - b.x, dy = a.y - b.y, len = Math.hypot(dx, dy) || 1;
        var w = width * (1 - i / (n - 1));
        L.push([pts[i].x - dy / len * w, pts[i].y + dx / len * w]);
        R.push([pts[i].x + dy / len * w, pts[i].y - dx / len * w]);
      }
      var side = L.concat(R.reverse());
      tctx.clearRect(0, 0, innerWidth, innerHeight);
      if (wave >= 0) drawWave(wave, width);
      tctx.beginPath();
      tctx.moveTo(side[0][0], side[0][1]);
      for (var j = 1; j < side.length - 1; j++) {
        tctx.quadraticCurveTo(side[j][0], side[j][1], (side[j][0] + side[j + 1][0]) / 2, (side[j][1] + side[j + 1][1]) / 2);
      }
      tctx.closePath();
      tctx.fill();
      tctx.beginPath();
      tctx.arc(pos.x, pos.y, width, 0, Math.PI * 2);
      tctx.fill();
    }

    document.addEventListener('mousemove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; fx.style.opacity = 1; });
    document.addEventListener('mouseleave', function () { fx.style.opacity = 0; });

    var TARGETS = 'button, a, [data-cursor]';
    var labelKey = 'watch';
    function setMode(el) {
      var view = el && el.closest && el.closest('[data-cursor="view"]');
      var drag = !view && el && el.closest && el.closest('[data-cursor="drag"]');
      var hover = el && el.closest && el.closest(TARGETS);
      if (hover && hover.matches('.ptab:not(.mtab)')) hover = null;
      if (hover && hover.matches('.next-link')) hover = null;
      pillEl = null;
      if (pillEl) { rTarget = 8; energyTarget = 2; speedTarget = 1.5; labelTarget = 0; return; }
      rTarget = view ? R_VIEW : drag ? R_VIEW * 0.8 : hover ? R_HOVER : R_IDLE;
      energyTarget = view ? 2.2 : drag ? 1.6 : hover ? 1 : IDLE_ENERGY;
      speedTarget = view ? 1.8 : drag ? 1.3 : hover ? 1 : IDLE_SPEED;
      labelTarget = view || drag ? 1 : 0;
      if (view || drag) labelKey = view ? 'watch' : 'drag';
    }
    document.addEventListener('mouseover', function (e) { setMode(e.target); });
    document.addEventListener('mouseout', function (e) { if (!e.relatedTarget) setMode(null); });
    document.addEventListener('pointerdown', function (e) {
      clickPending = true;
      clickSmall = !e.target.closest(TARGETS);
    });

    var drawBlob = blobShape(POINTS);

    function draw() {
      ctx.clearRect(-SIZE / 2, -SIZE / 2, SIZE, SIZE);
      drawBlob(ctx, r, energy, clock, pillBase, Math.max(0, pill));
      if (label > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.globalAlpha = label;
        ctx.font = '600 11px "Inter", system-ui, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        if ('letterSpacing' in ctx) ctx.letterSpacing = '-0.5px';
        ctx.fillText(t_watch().toUpperCase(), 0, 1);
        ctx.restore();
      }
    }
    function t_watch() { return t(labelKey); }

    function frame(now) {
      var t = now / 1000;
      var dt = lastNow ? Math.min(now - lastNow, 64) / 1000 : 0.016;
      lastNow = now;
      speed += (speedTarget - speed) * 0.06;
      clock += dt * speed;
      vp += ((pillEl ? 1 : 0) - pill) * 0.018; vp *= 0.87; pill += vp;
      if (!pillEl && pill < 0.002 && Math.abs(vp) < 0.002) pill = vp = 0;
      var aim = mouse;
      if (pillEl) {
        var b = pillRect();
        var cx = b.left + b.width / 2, cy = b.top + b.height / 2;
        aim = { x: cx, y: cy };
        drawBlob.capsule(pillBase, b.width / 2 + 14, b.height / 2 + 7);
      }
      var follow = pillEl ? 0.12 : pill > 0.01 ? 0.25 : 0.5;
      pos.x += (aim.x - pos.x) * follow;
      pos.y += (aim.y - pos.y) * follow;
      cv.style.transform = 'translate3d(' + pos.x + 'px,' + pos.y + 'px,0)';

      if (clickPending) {
        clickPending = false; waveStart = t; waveSmall = clickSmall;
        vr -= r * (waveSmall ? 0.06 : 0.12);
      }
      var wave = -1;
      if (waveStart >= 0) {
        wave = (t - waveStart) / WAVE_DUR;
        if (wave >= 1) { waveStart = -1; wave = -1; }
      }

      vr += (rTarget - r) * 0.09;
      vr *= 0.82;
      r += vr;

      var lead = pos, spread = 0;
      for (var d = 0; d < TRAIL; d++) {
        var tr = trail[d];
        tr.x += (lead.x - tr.x) * 0.5;
        tr.y += (lead.y - tr.y) * 0.5;
        spread += Math.abs(tr.x - pos.x) + Math.abs(tr.y - pos.y);
        lead = tr;
      }
      var trailSettled = wave < 0 && spread < 0.5 && Math.abs(vr) < 0.01;
      if (!(trailSettled && trailIdle)) {
        drawTrail(Math.min(Math.max(r, 2), R_HOVER), wave);
        trailIdle = trailSettled;
      }
      energy += (energyTarget - energy) * 0.06;
      label += (labelTarget - label) * 0.15;
      if (label < 0.005) label = 0;

      var settled = Math.abs(vr) < 0.01 && Math.abs(r - rTarget) < 0.01 && energy < 0.002 && label === 0 && !pillEl && pill === 0;
      if (!(settled && idle)) { draw(t); idle = settled; }
      requestAnimationFrame(frame);
    }
    resizeTrail();
    if (ev) { void getComputedStyle(fx).opacity; fx.style.opacity = 1; setMode(ev.target); } // плавное появление, как раньше
    requestAnimationFrame(frame);
  }

  var stateNow = 'solid';
  var logoT0 = performance.now();

  var MARK = (function () {
    var P = 60, DOTS = 11;
    var R0 = 0.87, C = 0.17, SOLID = [];
    (function () {
      var V = [];
      for (var v = 0; v < 6; v++) { var a = -Math.PI / 2 + v * Math.PI / 3; V.push([Math.cos(a) * R0, Math.sin(a) * R0]); }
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
      for (var k = 0; k < P; k++) {
        var th = k / P * Math.PI * 2, lo = 0, hi = 2;
        for (var it = 0; it < 30; it++) { var mid = (lo + hi) / 2; if (dist(Math.cos(th) * mid, Math.sin(th) * mid) < C) lo = mid; else hi = mid; }
        SOLID.push(lo);
      }
    })();

    function shape(state, th, t, k) {
      if (state === 'solid') return SOLID[k];
      if (state === 'gel') {
        var j = Math.sin(t * 5.2), j2 = Math.sin(t * 7.9 + 1);
        return 1 + 0.2 * j * Math.cos(2 * th) + 0.06 * j2 * Math.cos(3 * th + 0.5);
      }
      if (state === 'liquid') {
        return 1 + 0.08 * Math.sin(3 * th - t * 2.4) + 0.06 * Math.sin(5 * th + t * 3.1)
               + 0.18 * Math.pow(Math.max(0, Math.sin(th)), 6) * (0.8 + 0.2 * Math.sin(t * 2));
      }
      return 0;
    }

    function draw(ctx, r, size, from, to, p, time, paint) {
      var h = size / 2;
      ctx.clearRect(-h, -h, size, size);
      var gas = (from === 'gas' ? 1 - p : 0) + (to === 'gas' ? p : 0);
      if (gas < 0.98) {
        var pts = [];
        for (var k = 0; k < P; k++) {
          var th = k / P * Math.PI * 2;
          var rr = r * ((1 - p) * shape(from, th, time, k) + p * shape(to, th, time, k));
          pts.push([Math.cos(th) * rr, Math.sin(th) * rr]);
        }
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.moveTo((pts[P - 1][0] + pts[0][0]) / 2, (pts[P - 1][1] + pts[0][1]) / 2);
        for (var j = 0; j < P; j++) {
          var n = pts[(j + 1) % P];
          ctx.quadraticCurveTo(pts[j][0], pts[j][1], (pts[j][0] + n[0]) / 2, (pts[j][1] + n[1]) / 2);
        }
        if (paint) paint(ctx); else ctx.fill();
      }
      if (gas > 0.02) {
        ctx.globalAlpha = Math.min(1, gas * 1.4);
        for (var q = 0; q < DOTS; q++) {
          var ang = q / DOTS * Math.PI * 2 + time * (0.25 + (q % 3) * 0.08) * (q % 2 ? 1 : -1);
          var dist = r * gas * (0.55 + 0.45 * Math.sin(time * 0.9 + q * 2.1)) * 1.15;
          var x = Math.cos(ang) * dist + Math.sin(time * 1.3 + q) * r * 0.12 * gas;
          var y = Math.sin(ang) * dist + Math.cos(time * 1.1 + q * 1.7) * r * 0.12 * gas;
          var dr = Math.max(0.6, r * (0.16 + 0.06 * Math.sin(time * 2 + q)));
          ctx.beginPath();
          ctx.arc(x, y, dr, 0, Math.PI * 2);
          if (paint) paint(ctx); else ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    }
    function canvas(cv, d) {
      var dpr = Math.min(window.devicePixelRatio || 1, 2), PAD = Math.max(10, Math.round(d * 0.45)), size = d + PAD * 2;
      cv.style.inset = -PAD + 'px';
      cv.style.width = cv.style.height = size + 'px';
      cv.width = cv.height = Math.round(size * dpr);
      var ctx = cv.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, size * dpr / 2, size * dpr / 2);
      return { cv: cv, ctx: ctx, r: d / 2, size: size };
    }
    function ease(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
    var HOLD = 5, MORPH = 0.9, STATES = ['solid', 'gel', 'liquid', 'gas'];
    function at(time) {
      time = Math.max(0, time);
      var cycle = time / HOLD, i = Math.floor(cycle) % STATES.length, local = (cycle % 1) * HOLD;
      return { from: STATES[i], to: STATES[(i + 1) % STATES.length], p: local < HOLD - MORPH ? 0 : ease((local - (HOLD - MORPH)) / MORPH), time: time };
    }
    return { draw: draw, canvas: canvas, ease: ease, at: at };
  })();

  function initLogos() {
    var marks = [].slice.call(document.querySelectorAll('.logo-mark canvas'));
    if (!marks.length) return;
    var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var items = [], colorTick = 0;

    function draw(time) {
      var s = MARK.at(time), now = s.p > 0 ? s.to : s.from;
      if (now !== stateNow) { stateNow = now; document.dispatchEvent(new CustomEvent('moroz:state', { detail: { state: now } })); }
      if (!(colorTick++ % 30)) items.forEach(function (it) { it.color = getComputedStyle(it.cv).color; });
      var frozen = s.from === 'solid' && s.p === 0;
      items.forEach(function (it) {
        if (frozen && it.ice === it.color) return;
        it.ice = frozen ? it.color : null;
        it.ctx.fillStyle = it.color;
        MARK.draw(it.ctx, it.r, it.size, s.from, s.to, s.p, s.time);
      });
    }
    // замер и первая отрисовка — в кадре (до его отрисовки), а не при исполнении скрипта: замер посреди сборки
    // страницы заставлял браузер считать раскладку всей страницы лишний раз
    requestAnimationFrame(function (now) {
      items = marks.map(function (cv) { return MARK.canvas(cv, cv.parentNode.getBoundingClientRect().width); });
      if (still) { draw(0.5); return; }
      (function loop(now) { draw((now - logoT0) / 1000); requestAnimationFrame(loop); })(now);
    });
  }

  function initPreloader() {
    var pre = document.getElementById('preloader');
    if (!pre || !root.classList.contains('is-loading')) { if (pre) pre.remove(); return; }
    logoT0 = Infinity;
    var markBox = pre.querySelector('.pre-mark'), numEl = pre.querySelector('.pre-num');
    var it = MARK.canvas(markBox.querySelector('canvas'), markBox.getBoundingClientRect().width);
    var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var STAGES = [[0.05, 0.97, 'gas', 'solid']];
    function stage(pr) {
      var from = 'gas', to = 'gas', p = 0;
      for (var i = 0; i < STAGES.length; i++) {
        var s = STAGES[i];
        if (pr >= s[1]) { from = to = s[3]; p = 0; }
        else if (pr >= s[0]) { from = s[2]; to = s[3]; p = 0.5 - 0.5 * Math.cos(Math.PI * (pr - s[0]) / (s[1] - s[0])); break; }
        else break;
      }
      return { from: from, to: to, p: p };
    }

    var tasks = 0, done = 0;
    function wait(promise) { tasks++; promise.then(function () { done++; }, function () { done++; }); }
    if (document.fonts) wait(document.fonts.ready);
    wait(new Promise(function (res) { document.readyState === 'complete' ? res() : addEventListener('load', res); }));
    function teaserReady() {
      var box = document.getElementById('showreel'), v = box && box.querySelector('video');
      return !v || box.classList.contains('missing') || v.readyState >= 3 || !!v.error;
    }

    var MIN = 1.9, MAX = 7, start = performance.now(), last = start, shown = 0, morph = 0, finished = false;
    function frame(now) {
      if (finished) return;
      var dt = Math.min(now - last, 64); last = now;
      var el = (now - start) / 1000;
      var target = el > MAX ? 1 : (done + (teaserReady() ? 1 : 0)) / (tasks + 1);
      target = Math.min(target, el / MIN);
      shown += (target - shown) * (1 - Math.exp(-dt / 260));
      if (target >= 1 && shown > 0.995) shown = 1;
      morph += (shown - morph) * (1 - Math.exp(-dt / 320));
      if (shown >= 1 && morph > 0.99) morph = 1;
      var st = stage(morph);
      it.ctx.fillStyle = getComputedStyle(it.cv).color;
      MARK.draw(it.ctx, it.r, it.size, st.from, st.to, st.p, el);
      numEl.textContent = String(Math.round(shown * 100)).padStart(3, '0');
      if (morph >= 1) { finished = true; setTimeout(showWord, 150); return; }
      requestAnimationFrame(frame);
    }

    var logo = pre.querySelector('.pre-logo'), word = pre.querySelector('.pre-word');
    var shift = 0;
    function kern() {
      var spans = [].slice.call(word.children).filter(function (sp) { return !sp.classList.contains('logo-r'); });
      spans.forEach(function (sp) { sp.style.marginLeft = ''; });
      var probe = document.createElement('span');
      probe.textContent = spans.map(function (sp) { return sp.textContent; }).join('');
      probe.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden;white-space:nowrap';
      word.appendChild(probe);
      var node = probe.firstChild, range = document.createRange(), base = probe.getBoundingClientRect().left;
      var want = spans.map(function (_, i) { range.setStart(node, i); range.setEnd(node, i + 1); return range.getBoundingClientRect().left - base; });
      var have = spans.map(function (sp) { return sp.offsetLeft; });
      probe.remove();
      for (var i = 1; i < spans.length; i++) {
        var d = (want[i] - want[i - 1]) - (have[i] - have[i - 1]);
        if (Math.abs(d) > 0.01) spans[i].style.marginLeft = d.toFixed(2) + 'px';
      }
    }
    function showWord() {
      kern();
      shift = (word.getBoundingClientRect().width + parseFloat(getComputedStyle(word).marginLeft)) / 2;
      logo.style.setProperty('--shift', shift.toFixed(2) + 'px');
      pre.classList.add('word');
      setTimeout(leave, still ? 200 : 1700);
    }
    function leave() {
      var target = document.querySelector('.head .logo, .rtop .logo, .pd-top .logo');
      var tMark = target && target.querySelector('.logo-mark');
      if (tMark && !still) {
        var L = logo.getBoundingClientRect(), m = markBox.getBoundingClientRect(), t = tMark.getBoundingClientRect();
        var sc = t.width / m.width;
        var dx = t.left - (L.left + shift) - sc * (m.left - L.left), dy = t.top - L.top - sc * (m.top - L.top);
        var FLY = 'translate 1.5s cubic-bezier(.6, .02, .2, 1)';
        var tw = target.querySelector('.logo-word'), tn = tw && tw.firstChild;
        if (tn && tn.nodeType === 3) {
          var rg = document.createRange();
          [].slice.call(word.children).filter(function (sp) { return !sp.classList.contains('logo-r'); }).forEach(function (sp, i) {
            rg.selectNodeContents(sp); var a = rg.getBoundingClientRect();
            rg.setStart(tn, i); rg.setEnd(tn, i + 1); var b = rg.getBoundingClientRect();
            var x = (b.left - t.left) / sc - (a.left - m.left), y = (b.top + b.height / 2 - t.top) / sc - (a.top + a.height / 2 - m.top);
            sp.style.transition = FLY;
            sp.style.translate = x.toFixed(2) + 'px ' + y.toFixed(2) + 'px';
          });
        }
        var pr = word.querySelector('.logo-r'), tr = target.querySelector('.logo-r');
        if (pr && tr) {
          var a = pr.getBoundingClientRect(), b = tr.getBoundingClientRect();
          var rx = (b.left - t.left) / sc - (a.left - m.left), ry = (b.top - t.top) / sc - (a.top - m.top);
          pr.style.transition = FLY;
          pr.style.translate = rx.toFixed(2) + 'px ' + ry.toFixed(2) + 'px';
        }
        target.style.opacity = '0';
        logo.style.transition = 'transform 1.5s cubic-bezier(.6, .02, .2, 1), opacity .35s ease';
        logo.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + sc + ')';
      }
      pre.classList.add('leaving');
      setTimeout(function () {
        if (target) {
          target.style.opacity = '';
          logo.style.opacity = '0';
        }
        root.classList.remove('is-loading');
        if (lenis) lenis.start();
        logoT0 = performance.now();
        setTimeout(function () { pre.remove(); }, target ? 400 : 50);
      }, still ? 300 : 1550);
    }
    requestAnimationFrame(frame);
  }

  var loaders = [], loadRaf = 0;
  function loadTick(now) {
    var any = false;
    loaders.forEach(function (it) {
      var box = it.el.parentNode;
      if (!box || !box.classList.contains('is-loading-media')) return;
      any = true;
      it.ctx.fillStyle = getComputedStyle(it.cv).color;
      MARK.draw(it.ctx, it.r, it.size, 'gas', 'gas', 0, now / 1000);
    });
    loadRaf = any ? requestAnimationFrame(loadTick) : 0;
  }
  function setLoading(box, on) {
    box.classList.toggle('is-loading-media', on);
    if (on && !loadRaf) loadRaf = requestAnimationFrame(loadTick);
  }
  function loader(box, media, watch) {
    var el = box.querySelector(':scope > .gas-loader');
    if (!el) {
      el = document.createElement('span');
      el.className = 'gas-loader'; el.setAttribute('aria-hidden', 'true');
      el.innerHTML = '<canvas></canvas>';
      box.appendChild(el);
      var it = MARK.canvas(el.querySelector('canvas'), 22);
      it.el = el;
      loaders.push(it);
    }
    var img = media.tagName === 'IMG';
    setLoading(box, img ? !(media.complete && media.naturalWidth) : media.readyState < 2);
    if (watch === false || media._gas) return;
    media._gas = true;
    var done = function () { setLoading(box, false); };
    if (img) { media.addEventListener('load', done); media.addEventListener('error', done); }
    else {
      media.addEventListener('loadeddata', done);
      media.addEventListener('playing', done);
      media.addEventListener('error', done);
      media.addEventListener('waiting', function () { setLoading(box, true); });
    }
  }

  var toastEl;
  function toast(text) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
    toastEl.textContent = text;
    toastEl.classList.add('show');
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(function () { toastEl.classList.remove('show'); }, 2600);
  }

  window.MOROZ = { afterFirst: afterFirst, nextBlock: nextBlock, t: t, pick: pick, esc: esc, store: store, toast: toast, roll: roll, loader: loader, setLoading: setLoading, lang: function () { return lang; }, state: function () { return stateNow; },
    clock: function () { return Math.max(0, (performance.now() - logoT0) / 1000); },
    mark: MARK };

  function nextBlock(box, sc, onDone) {
    var end = box.closest('.end'), stage = end.querySelector('.end-stage'), link = box.querySelector('.next-link'), num = box.querySelector('.next-num');
    var markBox = box.querySelector('.next-mark'), it = null, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var p = 0, armed = false, gone = false, raf = 0, near = false, dead = false, io = null, ro = null, scroller = sc || window;
    var RUN = 0.6;
    function place() {
      var cs = sc && getComputedStyle(sc), padT = sc ? parseFloat(cs.paddingTop) : 0;
      var viewH = sc ? sc.clientHeight - padT - parseFloat(cs.paddingBottom) : innerHeight, stageH = stage.offsetHeight;
      var natural = end.getBoundingClientRect().top - (sc ? sc.getBoundingClientRect().top + padT - sc.scrollTop : -scrollY);
      stage.style.top = Math.min(viewH - stageH, natural) + 'px';
      end.style.height = (stageH + RUN * (sc ? sc.clientHeight : innerHeight)) + 'px';
    }
    function setup() {
      drawn = null;
      it = MARK.canvas(markBox.querySelector('canvas'), markBox.getBoundingClientRect().width);
      it.ctx.fillStyle = '#0d0d0d'; it.ctx.strokeStyle = 'rgba(13, 13, 13, .2)'; it.ctx.lineWidth = 1;
    }
    function paint(c) {
      if (p >= 1) c.fill();
      else if (p > 0) { c.save(); c.clip(); c.fillRect(-it.size / 2, it.r * 1.05 * (1 - 2 * p), it.size, it.size); c.restore(); }
      c.stroke();
    }
    var drawn = null;
    function draw() {
      var s = MARK.at(still ? 0.5 : (performance.now() - logoT0) / 1000), key = s.from === 'solid' && s.p === 0 ? p : null;
      if (key !== null && key === drawn) return;
      drawn = key;
      MARK.draw(it.ctx, it.r, it.size, s.from, s.to, s.p, s.time, paint);
    }
    function update() {
      if (!it) return;
      var viewH = sc ? sc.clientHeight : innerHeight, pos = sc ? sc.scrollTop : scrollY;
      var top = end.getBoundingClientRect().top - (sc ? sc.getBoundingClientRect().top : 0) + pos;
      var from = Math.max(0, top + stage.offsetHeight - viewH), to = (sc ? sc.scrollHeight : document.documentElement.scrollHeight) - viewH;
      p = to > from ? Math.max(0, Math.min(1, (pos - from) / (to - from))) : 0;
      var pct = Math.round(p * 100) + '%';
      if (num.textContent !== pct) num.textContent = pct;
      if (still) draw();
      if (p < 0.9) armed = true;
      if (armed && !gone && p >= 0.995) { gone = true; if (onDone) onDone(); else link.click(); }
    }
    function frame() { if (dead) return; if (it) draw(); raf = near ? requestAnimationFrame(frame) : 0; }
    function resize() { if (!it) return; place(); setup(); update(); draw(); }
    // замеры — после первой отрисовки: синхронный place() при загрузке заставлял браузер считать раскладку
    // всей страницы посреди выполнения скрипта (~100 мс на телефоне), а сам блок — в самом низу страницы
    afterFirst(function () { requestAnimationFrame(function () { if (dead) return; place(); setup(); update(); draw(); }); });
    if (window.ResizeObserver) { ro = new ResizeObserver(function () { requestAnimationFrame(function () { if (!dead && it) { place(); update(); } }); }); ro.observe(stage); }
    scroller.addEventListener('scroll', update, { passive: true });
    addEventListener('resize', resize);
    if (!still) {
      if (window.IntersectionObserver) { io = new IntersectionObserver(function (es) { near = es[0].isIntersecting; if (near && !raf) raf = requestAnimationFrame(frame); }, sc ? { root: sc } : undefined); io.observe(box); }
      else { near = true; raf = requestAnimationFrame(frame); }
    }
    return {
      reset: function () { armed = gone = false; update(); },
      destroy: function () { dead = true; scroller.removeEventListener('scroll', update); removeEventListener('resize', resize); if (io) io.disconnect(); if (ro) ro.disconnect(); cancelAnimationFrame(raf); }
    };
  }
  function initNext() {
    var box = document.querySelector('section.next');
    if (!box || !box.closest('.end')) return;
    var nb = nextBlock(box);
    addEventListener('pageshow', function (e) { if (e.persisted) nb.reset(); });
    addEventListener('hashchange', function () { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); nb.reset(); });
  }
  function snapIcons() {
    var mq = null;
    function run() {
      var dpr = window.devicePixelRatio || 1, px = function (v) { return Math.max(1, Math.round(v * dpr)) / dpr + 'px'; };
      // переменные — на самих значках, а не на :root: запись в корень пересчитывала стили всей страницы
      [].forEach.call(document.querySelectorAll('.ptab-ic'), function (ic) {
        ic.style.setProperty('--ic-line', px(1.5));
        ic.style.setProperty('--ic-gap', px(2));
        ic.style.removeProperty('--ic-dx'); ic.style.removeProperty('--ic-dy');
        if (dpr === 2) return;
        var r = ic.getBoundingClientRect(), fx = r.left * dpr, fy = r.top * dpr;
        ic.style.setProperty('--ic-dx', ((Math.round(fx) - fx) / dpr).toFixed(3) + 'px');
        ic.style.setProperty('--ic-dy', ((Math.round(fy) - fy) / dpr).toFixed(3) + 'px');
      });
      if (mq) mq.removeEventListener('change', run);
      mq = matchMedia('(resolution: ' + dpr + 'dppx)'); mq.addEventListener('change', run);
    }
    requestAnimationFrame(function () { setTimeout(run); });
    var runSoon = inFrame(run);
    addEventListener('resize', runSoon);
    if (document.fonts) document.fonts.ready.then(runSoon);
  }
  function initSocial() {
    [].forEach.call(document.querySelectorAll('a[data-soc]'), function (a) { var href = SOCIAL[a.dataset.soc]; if (href) a.href = href; });
  }
  function initScrollReveal() {
    var els = document.querySelectorAll('.sr, .sr-lines');
    if (!els.length) return;
    if (!window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      [].forEach.call(els, function (el) { el.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    [].forEach.call(els, function (el) { io.observe(el); });
  }

  var VT = !!window.PageRevealEvent && location.protocol.indexOf('http') === 0;
  var vtDone = new Promise(function (res) {
    var t = setTimeout(res, 4000);
    addEventListener('pagereveal', function (e) {
      if (!e.viewTransition) { clearTimeout(t); res(); return; }
      e.viewTransition.finished.then(function () { clearTimeout(t); res(); }, function () { clearTimeout(t); res(); });
    });
    if (!window.PageRevealEvent) { clearTimeout(t); res(); }
  });
  vtDone.then(function () { root.classList.remove('is-waiting'); });
  var VT_ORDER = ['index', 'projects', 'project', 'studio', 'contacts', 'privacy', 'terms', 'cookies', 'consent', '404'];
  var VT_NAMES = { index: 'главная', projects: 'проекты', project: 'проект', studio: 'студия', contacts: 'контакты', privacy: 'политика конфиденциальности',
    terms: 'пользовательское соглашение', cookies: 'политика cookie', consent: 'согласие на обработку данных', '404': 'страница 404' };
  var VT_PASS = 4;
  function vtKey() {
    var own = root.getAttribute('data-page');
    if (own && VT_NAMES[own]) return own;
    var seg = location.pathname.split('/').filter(function (s) { return s && s !== 'index.html'; });
    if (seg[0] === 'projects' && seg.length > 1) return 'project';
    var f = (seg.pop() || 'index').replace(/\.html$/, ''); return VT_NAMES[f] ? f : 'index';
  }
  function vtPageCard(k) {
    if (k === 'index') return '<div class="vt-t vt-t--light"><b class="vt-h">Сайты, брендинг &amp; продукты<br><i>worldwide</i> студия</b><img class="vt-hero" src="media/vt/showreel-teaser.avif" alt="" decoding="sync"></div>';
    if (k === 'studio') return '<div class="vt-t vt-t--light"><b class="vt-h">Помогаем компаниям<br>выглядеть так же хорошо,<br>как они работают</b><img class="vt-hero vt-hero--wide" src="media/vt/showreel-teaser.avif" alt="" decoding="sync"></div>';
    if (k === 'contacts') return '<div class="vt-t vt-t--light"><b class="vt-h">Давайте обсудим<br>ваш проект</b><b class="vt-mail">hello@bymoroz.com</b></div>';
    return '';
  }
  function vtImg(p) { return 'media/vt/' + p.slug + '.avif'; }
  function vtProjCard(p) {
    return '<div class="vt-t vt-t--dark"><b class="vt-h vt-h--proj">' + esc(pick(p.title)) + '</b><img class="vt-reel" src="' + esc(vtImg(p)) + '" alt="" decoding="sync" data-fallback="' + esc(p.previewPoster || p.poster || '') + '"></div>';
  }
  if (VT) {
    try {
      if (sessionStorage.getItem('moroz-vt-from')) ['media/vt/showreel-teaser.avif'].concat(DATA.map(vtImg)).forEach(function (src) {
        var im = new Image(); im.src = src; if (im.decode) im.decode().catch(function () {});
      });
    } catch (err) {}
    addEventListener('pageswap', function (e) {
      if (e.viewTransition) { try { sessionStorage.setItem('moroz-vt-from', vtKey()); } catch (err) {} }
    });
    addEventListener('pagereveal', function (e) {
      var vt = e.viewTransition;
      if (!vt) return;
      var from = null, to = vtKey();
      try { from = sessionStorage.getItem('moroz-vt-from'); sessionStorage.removeItem('moroz-vt-from'); } catch (err) {}
      if (!from || !VT_NAMES[from] || from === to || matchMedia('(prefers-reduced-motion: reduce)').matches) { vt.skipTransition(); return; }
      var dir = VT_ORDER.indexOf(to) > VT_ORDER.indexOf(from) ? 1 : -1;
      var fill = ['index', 'studio', 'contacts'].filter(function (k) { return k !== from && k !== to; }).map(vtPageCard);
      DATA.forEach(function (p) { fill.push(vtProjCard(p)); });
      var spots = [];
      for (var y = -1; y <= 1; y++) for (var s = -2; s <= VT_PASS + 2; s++) if (y || (s !== 0 && s !== VT_PASS)) spots.push({ x: s * dir, y: y });
      var start = Math.floor(Math.random() * fill.length);
      var field = document.createElement('div');
      field.className = 'vt-field'; field.setAttribute('aria-hidden', 'true');
      // картинки перехода нет — постер проекта (раньше — onerror в разметке: строка из данных внутри обработчика)
      field.addEventListener('error', function (ev) { var im = ev.target, fb = im.getAttribute && im.getAttribute('data-fallback'); if (fb) { im.removeAttribute('data-fallback'); im.src = fb; } }, true);
      field.innerHTML = spots.map(function (s, n) {
        return '<div class="vt-tile vt-tile--mini" style="view-transition-name: vt-c' + n + '"><div class="vt-mini">' + fill[(start + n) % fill.length] + '</div></div>';
      }).join('') + '<div class="vt-route" style="view-transition-name: vt-route">' + VT_NAMES[from] + ' → ' + VT_NAMES[to] + '</div>';
      document.body.appendChild(field);
      root.classList.add('vt-run');
      vt.ready.then(function () { vtCarousel(dir, spots); });
      vt.finished.finally(function () { field.remove(); root.classList.remove('vt-run'); });
    });
  }

  var VT_DUR = 2110, VT_Z = 0.46, VT_GAP = 108, VT_MINI = 0.5, VT_PARALLAX = 0.75;
  function bezier(x1, y1, x2, y2) {
    var cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    var X = function (u) { return ((ax * u + bx) * u + cx) * u; }, DX = function (u) { return (3 * ax * u + 2 * bx) * u + cx; };
    return function (x) {
      if (x <= 0) return 0; if (x >= 1) return 1;
      var u = x;
      for (var i = 0; i < 8; i++) { var d = DX(u); if (Math.abs(d) < 1e-6) break; u -= (X(u) - x) / d; }
      u = Math.max(0, Math.min(1, u));
      return ((ay * u + by) * u + cy) * u;
    };
  }
  var VT_OUT = bezier(.62, 0, .28, 1), VT_PAN = bezier(.58, 0, .12, 1), VT_IN = bezier(.38, 0, .05, 1);
  function vtCarousel(dir, spots) {
    var seg = function (f, t, a, b) { return f(Math.max(0, Math.min(1, (t - a) / (b - a)))); };
    var items = [{ pe: '::view-transition-old(root)', x: 0, y: 0, m: 1 }, { pe: '::view-transition-new(root)', x: VT_PASS * dir, y: 0, m: 1 }];
    spots.forEach(function (s, n) { items.push({ pe: '::view-transition-new(vt-c' + n + ')', x: s.x, y: s.y, m: VT_MINI }); });
    var N = 120, frames = items.map(function () { return []; });
    for (var i = 0; i <= N; i++) {
      var t = i / N;
      var far = seg(VT_OUT, t, 0, 0.3081) - seg(VT_IN, t, 0.7346, 1);
      var pan = seg(VT_PAN, t, 0.0853, 0.8436) * VT_PASS * dir;
      var z = 1 - (1 - VT_Z) * far;
      items.forEach(function (it, n) {
        var px = it.y ? pan * VT_PARALLAX : pan;
        var d = Math.min(1, Math.hypot(it.x - px, it.y)), k = 1 - 0.06 * d * far;
        var f = {
          offset: t,
          transform: 'scale(' + (z * k / it.m).toFixed(4) + ') translate(' + ((it.x - px) * VT_GAP * it.m / k).toFixed(3) + 'vw, ' + (it.y * VT_GAP * it.m / k).toFixed(3) + 'vh)',
          opacity: (1 - 0.3 * d * far).toFixed(3)
        };
        if (n < 2) f.borderRadius = (26 * far).toFixed(1) + 'px';
        frames[n].push(f);
      });
    }
    items.forEach(function (it, n) {
      try { root.animate(frames[n], { duration: VT_DUR, easing: 'linear', fill: 'both', pseudoElement: it.pe }); } catch (err) {}
    });
  }

  function initTransitions() {
    if (root.classList.contains('is-entering')) {
      requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.remove('is-entering'); }); });
    }
    if (VT) return;
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank') return;
      var url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.protocol.indexOf('http') !== 0) return;
      if (url.pathname === location.pathname) return;
      e.preventDefault();
      try { sessionStorage.setItem('moroz-nav', '1'); } catch (err) {}
      root.classList.add('is-leaving');
      setTimeout(function () { location.href = url.href; }, 450);
    });
    addEventListener('pageshow', function (e) { if (e.persisted) root.classList.remove('is-leaving', 'is-entering'); });
  }

  var lenis = null;
  if (window.Lenis && !document.body.classList.contains('reels-page') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    vtDone.then(function () { requestAnimationFrame(function () { setTimeout(function () {
      lenis = new window.Lenis({ lerp: 0.088, smoothWheel: true });
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
      if (root.classList.contains('is-loading') || root.classList.contains('menu-open')) lenis.stop();
    }); }); });
  }

  (function initLegalToc() {
    var toc = document.querySelector('.legal-toc');
    if (!toc) return;
    var items = [].map.call(toc.querySelectorAll('li'), function (li) {
      var a = li.querySelector('a'), sec = a.hash && document.getElementById(a.hash.slice(1));
      a.addEventListener('click', function (e) {
        if (!sec) return;
        e.preventDefault();
        var off = -parseFloat(getComputedStyle(sec).scrollMarginTop || 0);
        if (lenis) lenis.scrollTo(sec, { offset: off, duration: 1.6, easing: function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; } });
        else sec.scrollIntoView({ behavior: 'smooth' });
      });
      return { li: li, sec: sec };
    });
    function update() {
      var line = innerHeight * .35, cur = items[0];
      items.forEach(function (it) { if (it.sec && it.sec.getBoundingClientRect().top <= line) cur = it; });
      items.forEach(function (it) { it.li.classList.toggle('is-on', it === cur); });
    }
    addEventListener('scroll', update, { passive: true });
    // первый замер — после первой отрисовки: синхронный замер всех разделов при старте был холодной раскладкой
    // всей длинной страницы внутри site.js; до него подсвечен первый пункт (страница открывается сверху)
    if (items[0]) items[0].li.classList.add('is-on');
    afterFirst(update);
  })();

  buildPanel();
  buildMenu();
  initSocial();
  initTransitions();
  initPreloader();
  initLogos();
  // Курсор (два canvas и вечный rAF-цикл) создаём по первому движению мыши: до него он всё равно невидим,
  // а загрузка страницы не тратит на него ни кадра.
  if (hoverable) document.addEventListener('mousemove', function firstMove(e) {
    document.removeEventListener('mousemove', firstMove, true);
    initCursor(e);
  }, true);
  initGrid();
  initScrollReveal();
  initNext();
  snapIcons();
  // VEWOO в карточке «AI-ассистент VEWOO» (сфера, облачко, «Поехали!» при наведении), сфера под «Запустить VEWOO» и
  // большой VEWOO — всё рисует сцена сайта в службе ассистента (её widget.js, загрузка — ниже). Здесь, на сайте, —
  // только неподвижная копия карточки: разметка в index.html и стили в site.css
  (function () {
    var sec = document.querySelector('.talk');
    if (!sec) return;
    var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var bgv = sec.querySelector('.talk-bg video');
    if (bgv && !still && window.IntersectionObserver) new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) bgv.play().catch(function () {}); else bgv.pause();
    }).observe(sec);
    if (bgv && window.IntersectionObserver) new IntersectionObserver(function (es, io) {
      if (es[0].isIntersecting) { bgv.preload = 'auto'; io.disconnect(); }
    }, { rootMargin: '150% 0px' }).observe(sec);
    else if (bgv) bgv.preload = 'auto';
    var bgBox = sec.querySelector('.talk-bg'), bgIn = bgBox && bgBox.querySelector('.talk-bg__in'), grow = 0, lastE = -1;
    function growBg() {
      grow = 0;
      var top = sec.getBoundingClientRect().top, q = 1 - top / innerHeight;
      var k = Math.max(0, Math.min(1, (q - 0.15) / 0.85));
      k = k * k * (3 - 2 * k);
      // пока секция целиком ниже экрана, карточка в покое (во весь размер): её никто не видит, а проверки
      // контраста (axe/Lighthouse) видят подвал на тёмном фоне, как его и увидит пользователь
      var e = top >= innerHeight ? 0 : Math.round((1 - k) * 1e4) / 1e4;
      if (e === lastE) return;
      lastE = e;
      var sx = 1 - 0.36 * e, sy = 1 - 0.28 * e, r = 24 * e;
      bgBox.style.transform = e ? 'scale(' + sx.toFixed(5) + ',' + sy.toFixed(5) + ')' : '';
      bgBox.style.borderRadius = e ? (r / sx).toFixed(3) + 'px / ' + (r / sy).toFixed(3) + 'px' : '';
      if (bgIn) bgIn.style.transform = e ? 'scale(' + (1 / sx).toFixed(5) + ',' + (1 / sy).toFixed(5) + ')' : '';
    }
    if (bgBox) {
      addEventListener('scroll', function () { if (!grow) grow = requestAnimationFrame(growBg); }, { passive: true });
      addEventListener('resize', function () { if (!grow) grow = requestAnimationFrame(growBg); });
      // начальный замер — после первой отрисовки (секция внизу; восстановленную прокрутку подхватит обработчик scroll)
      afterFirst(function () { if (!grow) grow = requestAnimationFrame(growBg); });
    }
    if (!window.IntersectionObserver) { sec.classList.add('is-on', 'is-titled'); return; }
    new IntersectionObserver(function (es) {
      var r = es[0].intersectionRatio;
      if (r >= 0.97) sec.classList.add('is-on', 'is-titled');
      else if (r < 0.94) sec.classList.remove('is-on');
    }, { threshold: [0, 0.94, 0.97] }).observe(sec);
  })();
  (function () {
    var vids = [].filter.call(document.querySelectorAll('video[autoplay]'), function (v) { return !v.closest('.reels, .ppreview, .talk-bg, .pinfo'); });
    if (!vids.length) return;
    // Фоновые ролики с data-lazy-src (карточка VEWOO на главной) получают адрес, когда первый экран отрисован
    // (afterFirst): до этого виден постер, а мегабайты видео не спорят за канал с первым экраном
    var loaded = false;
    function arm(v) {
      if (v.dataset.lazySrc && !v.getAttribute('src')) { if (!loaded) return; v.src = v.dataset.lazySrc; }
      if (v.paused) v.play().catch(function () {});
    }
    if (!window.IntersectionObserver) {
      afterFirst(function () { loaded = true; vids.forEach(arm); });
      return;
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        v.__seen = e.isIntersecting;
        if (e.isIntersecting) arm(v);
        else if (!v.paused) v.pause();
      });
    }, { rootMargin: '100px 0px' });
    vids.forEach(function (v) { io.observe(v); });
    afterFirst(function () { loaded = true; vids.forEach(function (v) { if (v.__seen) arm(v); }); });
  })();
  (function () {
    var logo = document.querySelector('.head .logo');
    if (!logo || !document.querySelector('.screen1')) return;
    // пишем, только если значение изменилось: каждая запись в :root — пересчёт стилей всей страницы
    var gap = '';
    function sync() { var v = logo.getBoundingClientRect().top.toFixed(1) + 'px'; if (v !== gap) { gap = v; root.style.setProperty('--top-gap', v); } }
    requestAnimationFrame(sync);
    var syncSoon = inFrame(sync);
    addEventListener('resize', syncSoon);
    if (document.fonts) document.fonts.ready.then(syncSoon);
  })();
  // VEWOO: скрипт ассистента (около 630 КБ) подключается не на старте, а с первым действием посетителя — движение мыши,
  // касание, колесо, клавиша, прокрутка страницы — или через 9 с после загрузки. На старте его разбор занимал главный
  // поток почти на полсекунды и тормозил первый экран. Адрес с ?… или #… (презентация, страница предложения) — сразу.
  // Нажали «Запустить VEWOO», пока скрипт не пришёл, — разговор начнётся, как только он загрузится
  (function () {
    var SRC = 'https://va.bymoroz.com/moroz/widget.js', INPUT = ['pointerdown', 'pointermove', 'keydown', 'touchstart', 'wheel'];
    if (document.querySelector('script[src*="/widget.js"]')) return;
    var added = false, wantStart = false;
    function add() {
      if (added) return;
      added = true;
      INPUT.forEach(function (ev) { removeEventListener(ev, add, true); });
      removeEventListener('scroll', add);
      var s = document.createElement('script');
      s.src = SRC; s.async = true;
      s.onload = function () {
        if (!wantStart) return;
        var tries = 0;
        (function go() {
          if (window.__VA__ && typeof window.__VA__.start === 'function') { try { window.__VA__.start(); } catch (e) {} }
          else if (tries++ < 60) setTimeout(go, 100);
        })();
      };
      document.body.appendChild(s);
    }
    if (location.search || location.hash) { add(); return; }
    INPUT.forEach(function (ev) { addEventListener(ev, add, { capture: true, passive: true }); });
    addEventListener('scroll', add, { passive: true });
    document.addEventListener('click', function (e) {
      if (window.__VA__ || !e.target.closest || !e.target.closest('.vewoo-label, [data-va-open]')) return;
      wantStart = true;
      add();
    }, true);
    function later() { setTimeout(add, 9000); }
    if (document.readyState === 'complete') later(); else addEventListener('load', later);
  })();
  applyLang();
})();
