
window.MOROZ_SHOWREEL = {
  teaser: 'media/HShowreel2026ShortHD.mp4',
  teaserHevc: 'media/HShowreel2026ShortHD-hevc.mp4',
  teaserFHD: 'media/HShowreel2026ShortFHD.mp4',          // 1080p: для больших и ретина-экранов (выбор — в index.html)
  teaserFHDHevc: 'media/HShowreel2026ShortFHD-hevc.mp4',
  teaserPoster: 'media/HShowreel2026ShortHD-poster.jpg', // кадр со знаком (1,2 с): ролик стартует с него же
  teaserFrom: 1.2,
  hevc: 'media/showreel-hevc.mp4',
  video: 'media/showreel.mp4',
  poster: 'media/showreel.jpg'
};

// <picture> markup for a media JPG: AVIF + WebP sources (name.avif/.webp, plus name-800/-1400 width
// variants that exist only when the JPG is wider; covers also have -400 for small tiles), JPG <img> as fallback.
// src: JPG path; w: the JPG's real pixel width (0 = no width descriptors); sizes: sizes attribute;
// img: the rest of the <img> attributes (leading space); lazy: emit data-srcset / data-src instead.
window.MOROZ_PIC = (function () {
  var VARS = [800, 1400], COVER_VARS = [400, 800, 1400];
  function srcset(src, w, ext) {
    var s = src.replace(/\.jpe?g$/i, '');
    if (!w) return s + '.' + ext;
    return (/^media\/covers\//.test(src) ? COVER_VARS : VARS).filter(function (v) { return v < w; }).map(function (v) { return s + '-' + v + '.' + ext + ' ' + v + 'w'; })
      .concat(s + '.' + ext + ' ' + w + 'w').join(', ');
  }
  function pic(src, w, sizes, img, lazy) {
    var s = lazy ? 'data-src' : 'src';
    if (!src || !/^media\/.+\.jpe?g$/i.test(src)) return '<img ' + s + '="' + (src || '') + '"' + img + '>';
    var a = lazy ? 'data-srcset' : 'srcset', sz = w && sizes ? ' sizes="' + sizes + '"' : '';
    return '<picture style="display:contents">' +
      '<source type="image/avif" ' + a + '="' + srcset(src, w, 'avif') + '"' + sz + '>' +
      '<source type="image/webp" ' + a + '="' + srcset(src, w, 'webp') + '"' + sz + '>' +
      '<img ' + s + '="' + src + '"' + img + '></picture>';
  }
  pic.srcset = srcset;
  pic.COVER_W = 1080;   // media/covers/*.jpg
  pic.POSTER_W = 1280;  // media/cases/*/NN-poster.jpg
  return pic;
})();

window.MOROZ_PROJECTS = [
  {
    slug: 'ags',
    colors: ['#354167', '#67718d', '#20273e'],
    title: 'AGS',
    year: null,
    category: null,
    client: 'Abylai Global Solutions',
    services: ['UI дизайн', 'UX дизайн'],
    text: { ru: 'Abylai Global Solutions (AGS) — инвестиционная компания, лицензированная в МФЦА: брокерское обслуживание, управление активами и инвестиционные фонды. Мы разработали дизайн сайта со строгой сеткой, сдержанной тёмно-синей палитрой и объёмной графикой. Сложные финансовые продукты — структура портфеля, доходность стратегий, купонные выплаты — читаются легко, а кнопка «Стать клиентом» всегда под рукой.' },
    url: null,
    behance: null,
    dprofile: null,
    awards: null,
    video: 'media/projects/ags.mp4',
    poster: 'media/covers/ags.jpg',
    preview: 'media/previews/ags.mp4',
    previewPoster: 'media/covers/ags.jpg'
  },
  {
    slug: 'aurora',
    colors: ['#389cb9', '#8b6739', '#4a5929'],
    title: 'Aurora Group',
    year: 2026,
    category: null,
    client: 'Aurora Group',
    services: ['UI дизайн', 'UX дизайн', 'UI анимация'],
    text: { ru: 'Aurora Group — Казахстанская группа компаний в сфере геологоразведки и недропользования. Ушли от типичной для отрасли тяжёлой корпоративной подачи в сторону чистого структурного дизайна: сдержанно, технологично, на уровне международной компании.' },
    url: 'https://aurora.kz/',
    behance: 'https://www.behance.net/gallery/252260451/AURORA-Corporate-website',
    dprofile: 'https://dprofile.ru/case/186587/aurora-korporativnyi-sait',
    awards: null,
    video: 'media/projects/aurora.mp4',
    poster: 'media/covers/aurora.jpg',
    preview: 'media/previews/aurora.mp4',
    previewPoster: 'media/covers/aurora.jpg'
  },
  {
    slug: 'bissengali-crane',
    colors: ['#0c1836', '#e4b439', '#102149'],
    title: 'Bissengali Crane',
    year: null,
    category: null,
    client: 'Bissengali Crane',
    services: ['UI дизайн', 'UX дизайн', 'Брендинг'],
    text: { ru: 'Bissengali Crane — компания, которая 20 лет выполняет грузоподъёмные и такелажные работы, обслуживает технику и обучает персонал. Мы разработали фирменный стиль — монограмму «B» и контрастную жёлто-синюю палитру — и сайт, где услуги и техника показаны через инженерные чертежи и 3D-модели кранов.' },
    url: 'https://bnkran.kz/',
    behance: 'https://www.behance.net/gallery/229812519/Bissengali-Crane-Web-Branding',
    dprofile: null,
    awards: null,
    video: 'media/projects/bissengali-crane.mp4',
    poster: 'media/covers/bissengali-crane.jpg',
    preview: 'media/previews/bissengali-crane.mp4',
    previewPoster: 'media/covers/bissengali-crane.jpg'
  },
  {
    slug: 'cig',
    colors: ['#143439', '#4e676a', '#0c1f22'],
    title: 'CIG',
    year: null,
    category: null,
    client: 'Community of Independent Geoscientists',
    services: ['UI дизайн', 'UX дизайн'],
    text: { ru: 'Community of Independent Geoscientists (CIG) — сообщество независимых специалистов наук о Земле и признанная профессиональная организация (RPO) при KAZRC, которая участвует в развитии подходов к подготовке и проверке публичных отчётов. Мы разработали дизайн сайта, который собирает жизнь сообщества в одном месте: мероприятия, новости, экспертов исполнительного комитета, проверку отчётов по стандарту KAZRC и понятный путь вступления — от заявки до договора. Глубокие бирюзовые тона и объёмные формы фирменного знака делают его технологичным и узнаваемым.' },
    url: null,
    behance: null,
    dprofile: null,
    awards: null,
    video: 'media/projects/cig.mp4',
    poster: 'media/covers/cig.jpg',
    preview: 'media/previews/cig.mp4',
    previewPoster: 'media/covers/cig.jpg'
  },
  {
    slug: 'haller-lomax',
    colors: ['#5078b5', '#c16731', '#6ca2f4'],
    title: 'Haller Lomax',
    year: null,
    category: null,
    client: 'Haller Lomax',
    services: ['UI дизайн', 'UX дизайн'],
    text: { ru: 'Haller Lomax — юридическая фирма, которая консультирует бизнес и опирается на глубокое знание Казахстана: экологическое право, строительство и другие практики. Мы разработали дизайн англоязычного сайта в строгой редакционной эстетике: антиква, сдержанная монохромная палитра и выразительная фотография подчёркивают экспертизу фирмы, а практики, награды и медиаресурсы собраны в ясную структуру.' },
    url: null,
    behance: null,
    dprofile: null,
    awards: null,
    video: 'media/projects/haller-lomax.mp4',
    poster: 'media/covers/haller-lomax.jpg',
    preview: 'media/previews/haller-lomax.mp4',
    previewPoster: 'media/covers/haller-lomax.jpg'
  },
  {
    slug: 'mergers',
    colors: ['#0b152c', '#484f61', '#070c1a'],
    title: 'Mergers',
    year: null,
    category: null,
    client: 'MergersCorp',
    services: ['UI дизайн', 'UX дизайн'],
    text: { ru: 'MergersCorp — американская инвестиционно-банковская компания, которая специализируется на сделках M&A и корпоративном консалтинге для компаний по всему миру. Мы разработали дизайн англоязычного сайта в глубоком синем цвете с образом земного шара: услуги, отрасли, завершённые сделки и команда собраны в строгую, солидную структуру с понятными призывами оставить заявку на консультацию или бесплатную оценку бизнеса.' },
    url: null,
    behance: null,
    dprofile: null,
    awards: null,
    video: 'media/projects/mergers.mp4',
    poster: 'media/covers/mergers.jpg',
    preview: 'media/previews/mergers.mp4',
    previewPoster: 'media/covers/mergers.jpg'
  },
  {
    slug: 'mytona',
    colors: ['#c4543e', '#90b936', '#ff7254'],
    title: 'Mytona',
    year: 2025,
    category: null,
    client: 'MYTONA',
    services: ['Брендинг', 'Фирменный стиль', 'Логотипы'],
    text: { ru: 'Символ бренда, лист и кубы, отражает его суть: лист символизирует рост и жизнь, а кубы — это фундамент, на котором строятся творческие миры Mytona. Сегодня Mytona объединяет более 600 профессионалов и сотни миллионов игроков.' },
    url: 'https://www.mytona.com/',
    behance: 'https://www.behance.net/gallery/240972059/MYTONA-Branding',
    dprofile: 'https://dprofile.ru/case/162319/mytona-branding',
    awards: null,
    video: 'media/projects/mytona.mp4',
    poster: 'media/covers/mytona.jpg',
    preview: 'media/previews/mytona.mp4',
    previewPoster: 'media/covers/mytona.jpg'
  },
  {
    slug: 'onay-ipoteka',
    colors: ['#0da069', '#12d98d', '#08603f'],
    title: 'Onay Ipoteka',
    year: 2025,
    category: null,
    client: 'OnayIpoteka',
    services: ['UI дизайн', 'UX дизайн', 'Брендинг'],
    text: { ru: 'OnayIpoteka — первая в Казахстане цифровая платформа, которая объединяет всех участников ипотечных сделок: агентов по недвижимости, банки, девелоперов и оценочные компании в одном удобном, прозрачном и технологически продвинутом решении. Мы не только упростили процесс, но и создали новую экосистему.' },
    url: 'https://onayipoteka.kz/',
    behance: 'https://www.behance.net/gallery/233559331/OnayIpoteka-website-branding',
    dprofile: 'https://dprofile.ru/case/143979/onayipoteka-web-uiux',
    awards: null,
    video: 'media/projects/onay-ipoteka.mp4',
    poster: 'media/covers/onay-ipoteka.jpg',
    preview: 'media/previews/onay-ipoteka.mp4',
    previewPoster: 'media/covers/onay-ipoteka.jpg'
  },
  {
    slug: 'pin-code',
    frames: false,
    colors: ['#fdd3ae', '#bee3fd', '#aceadb'],
    title: 'PinCode',
    year: null,
    category: null,
    client: 'PinCode',
    services: ['UI дизайн', 'UX дизайн'],
    text: { ru: 'PinCode — сервис тестов, который помогает раскрыть потенциал: от IQ- и EQ-тестов до диагностики талантов ребёнка и профориентации для бизнеса. Мы разработали дизайн англоязычного сайта на контрасте графита и белого: чёрно-белые иллюстрации в технике гравюры, карточки тестов и яркие цветные акценты превращают знакомство с тестами в увлекательное путешествие.' },
    url: null,
    behance: null,
    dprofile: null,
    awards: null,
    video: 'media/projects/pin-code.mp4',
    poster: 'media/covers/pin-code.jpg',
    preview: 'media/previews/pin-code.mp4',
    previewPoster: 'media/covers/pin-code.jpg'
  },
  {
    slug: 'qc',
    colors: ['#107470', '#69432d', '#169d97'],
    title: 'Quantum Capital',
    year: 2025,
    category: null,
    client: 'Quantum Capital',
    services: ['UI дизайн', 'UX дизайн', 'Фирменный стиль'],
    text: { ru: 'Мы сделали редизайн и разработали веб-сайт для крупной международной инвестиционной компании Quantum Capital. Она специализируется на доверительном управлении активами состоятельных клиентов, под управлением которых находится более 35 миллиардов долларов, а активы акционеров составляют более 1,5 миллиардов долларов.' },
    url: 'https://qc.kz/',
    behance: 'https://www.behance.net/gallery/230313863/Quantum-Capital-UIUX',
    dprofile: 'https://dprofile.ru/case/136177/quantum-capital-uiux',
    awards: [{ name: 'Рекомендовано · UI', source: 'Dprofile', year: 2025 }],
    video: 'media/projects/qc.mp4',
    poster: 'media/covers/qc.jpg',
    preview: 'media/previews/qc.mp4',
    previewPoster: 'media/covers/qc.jpg'
  },
  {
    slug: 'sensors',
    colors: ['#50c3d0', '#6cffff', '#30757d'],
    title: 'Sensors',
    year: 2026,
    category: null,
    client: 'Sensors',
    services: ['UI дизайн', '3D визуализация'],
    text: { ru: 'Sensors — технологическая компания в сфере инженерных решений и оборудования. Мы обновили сайт, создав современный дизайн в голубых и лазурных оттенках, подчёркивающих технологичность бренда.\n\n' +
      'На главном экране реализована 3D-анимация логотипа, а ключевые решения компании представлены через 3D-анимации с иконками. Сайт выполнен полностью под задачи заказчика с фокусом на услуги и оборудование.' },
    url: 'https://sensors.kz/',
    behance: 'https://www.behance.net/gallery/243436831/Sensors',
    dprofile: 'https://dprofile.ru/case/167400/sensors',
    awards: [{ name: 'Рекомендовано · UI', source: 'Dprofile', year: 2026 }],
    video: 'media/projects/sensors.mp4',
    poster: 'media/covers/sensors.jpg',
    preview: 'media/previews/sensors.mp4',
    previewPoster: 'media/covers/sensors.jpg'
  },
  {
    slug: 'sitek',
    colors: ['#3451cc', '#476dff', '#1f307a'],
    title: 'Sitek',
    year: 2025,
    category: null,
    client: 'SITEK',
    services: ['UI дизайн', 'UX дизайн', 'Логотипы'],
    text: { ru: 'SITEK — крупная инженерная компания, работающая в нефтегазовой, нефтехимической и горнодобывающей отраслях. Компания специализируется на промышленном электрооборудовании и КИПиА, катодной защите, системах HVAC, химической очистке, гидростатических и гидравлических тестированиях, а также пусконаладочных и сервисных работах.\n\n' +
      'Задача нашего агентства — обновить сайт и брендинг компании. Мы разработали новую структуру веб-сайта, упростили навигацию, создали новый логотип и визуальную систему, а затем на её основе разработали дизайн обновлённого сайта.' },
    url: null,
    behance: 'https://www.behance.net/gallery/240049453/SITEK',
    dprofile: 'https://dprofile.ru/case/160585/sitek',
    awards: [{ name: 'Рекомендовано · UI', source: 'Dprofile', year: 2025 }],
    video: 'media/projects/sitek.mp4',
    poster: 'media/covers/sitek.jpg',
    preview: 'media/previews/sitek.mp4',
    previewPoster: 'media/covers/sitek.jpg'
  },
  {
    slug: 'stron',
    colors: ['#774c35', '#2763c2', '#a06648'],
    title: 'Stron',
    year: 2025,
    category: null,
    client: 'Stron Holding Engineering',
    services: ['UI дизайн', 'UX дизайн', 'Брендинг'],
    text: { ru: 'Stron — с 2005 года оказывает полный цикл промышленного инжиниринга в Казахстане. Разработали новый фирменный стиль, переработали логотип и создали корпоративный сайт в обновленном стиле компании. Современный, понятный и с акцентом на нишу клиента.' },
    url: 'https://stron.kz/',
    behance: 'https://www.behance.net/gallery/234709359/STRON-HOLDING-ENGINEERING-Web-Design-Branding',
    dprofile: 'https://dprofile.ru/case/147196/stron-holding-engineering-web-design-branding',
    awards: null,
    video: 'media/projects/stron.mp4',
    poster: 'media/covers/stron.jpg',
    preview: 'media/previews/stron.mp4',
    previewPoster: 'media/covers/stron.jpg'
  },
  {
    slug: 'tpp',
    colors: ['#2d569c', '#3d75d3', '#1b345d'],
    title: 'ТПП РФ',
    year: 2026,
    category: null,
    client: 'ТПП Курской области',
    services: ['UI дизайн', 'UX дизайн', 'UI анимация'],
    text: { ru: 'Торгово-промышленная палата Курской области — организация, которая объединяет предпринимателей региона и представляет их интересы.\n\n' +
      'Мы разработали многостраничный корпоративный портал и продумали навигацию для большого объема информации.\n\n' +
      'В основе визуальной системы лежит идея картотеки, потому что работа в палате связана с систематизацией и хранением документов.\n\n' +
      'Главная метафора — папка, где все разложено по своим местам. Внутренняя идея развивается через четкую сетку и структурированную подачу контента в таблицах и карточках.' },
    url: null,
    behance: 'https://www.behance.net/gallery/250252329/KCCI',
    dprofile: 'https://dprofile.ru/case/182378/kcci',
    awards: [{ name: 'Рекомендовано · UI', source: 'Dprofile', year: 2026 }],
    video: 'media/projects/tpp.mp4',
    poster: 'media/covers/tpp.jpg',
    preview: 'media/previews/tpp.mp4',
    previewPoster: 'media/covers/tpp.jpg'
  },
  {
    slug: 'tarlan',
    colors: ['#187955', '#20a474', '#0e4933'],
    title: 'Tarlan Trading Academy',
    year: 2025,
    category: null,
    client: 'Tarlan Trading Academy',
    services: ['UI дизайн', 'UX дизайн', 'UI анимация'],
    text: { ru: 'Tarlan Trading Academy — первая официальная криптоакадемия в Казахстане. Мы разработали яркий, энергичный интерфейс с фирменной 3D-графикой и динамичными композициями, создающими ощущение глубины и движения.\n\n' +
      'Полный редизайн включал современный визуальный стиль, анимации и метафоры, отсылающие к миру криптотрейдинга. Результат — выразительный и технологичный сайт, который вызывает доверие и интерес.' },
    url: 'https://tarlangroup.kz/',
    behance: 'https://www.behance.net/gallery/228893831/Tarlan-Trading-Academy',
    dprofile: 'https://dprofile.ru/case/132901/tarlan-trading-academy',
    awards: [{ name: 'Рекомендовано · UI', source: 'Dprofile', year: 2025 }],
    video: 'media/projects/tarlan.mp4',
    poster: 'media/covers/tarlan.jpg',
    preview: 'media/previews/tarlan.mp4',
    previewPoster: 'media/covers/tarlan.jpg'
  },
  {
    slug: 'titan',
    colors: ['#0e1e3b', '#132950', '#081223'],
    title: 'Торгово-промышленная группа «Титан»',
    year: null,
    category: null,
    client: 'ТПГ «Титан»',
    services: ['UI дизайн', 'UX дизайн'],
    text: { ru: 'Торгово-промышленная группа «Титан» представляет кабину обеспыливания TITAN AIRLOCK — оборудование для быстрой очистки персонала от пыли на горнодобывающих и промышленных предприятиях. Мы разработали дизайн сайта, где продукт раскрывается через 3D-визуализацию: устройство кабины, автоматический обдув, управление и безопасность показаны наглядно, а отраслевые решения и команда компании дополняют картину.' },
    url: null,
    behance: null,
    dprofile: null,
    awards: null,
    video: 'media/projects/titan.mp4',
    poster: 'media/covers/titan.jpg',
    preview: 'media/previews/titan.mp4',
    previewPoster: 'media/covers/titan.jpg'
  },
  {
    slug: 'vewoo',
    colors: ['#2d2365', '#3d3088', '#1b153c'],
    title: 'VEWOO AI',
    year: 2026,
    category: null,
    client: 'VEWOO AI',
    services: ['UI дизайн', 'Брендинг', 'Логотипы'],
    text: { ru: 'Vewoo — голосовой ассистент, созданный для работы на сайтах. Он помогает пользователю быстро найти нужную информацию, рассказать о продуктах компании и мягко довести до первого контакта с менеджером.' },
    url: 'https://vewoo.bymoroz.com/',
    behance: 'https://www.behance.net/gallery/249738201/VEWOO-AI-brand-identity-web',
    dprofile: 'https://dprofile.ru/case/181285/vewoo-ai',
    awards: [{ name: 'Рекомендовано · UI', source: 'Dprofile', year: 2026 }],
    video: 'media/projects/vewoo.mp4',
    poster: 'media/covers/vewoo.jpg',
    preview: 'media/previews/vewoo.mp4',
    previewPoster: 'media/covers/vewoo.jpg'
  }
];
