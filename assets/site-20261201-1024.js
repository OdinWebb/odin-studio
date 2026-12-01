(() => {
  const $ = (s, root=document) => root.querySelector(s);

  const $$ = (s, root=document) => [...root.querySelectorAll(s)];

  const asyncFontSheet = document.getElementById("odinFonts");
  if (asyncFontSheet) asyncFontSheet.media = "all";

  // Load project artwork only when a card approaches the viewport.
  const previewSources = {
    "preview-noir": "assets/portfolio-noir.webp",
    "preview-forma": "assets/portfolio-forma.webp",
    "preview-atelier": "assets/portfolio-atelier.webp",
    "preview-nexus": "assets/portfolio-nexus.webp",
    "preview-sobr": "https://sobrdetailing.ru/images/uploads/7eef104c8e4b49d872eec8786043b7d2.jpeg"
  };
  const previewOverlays = {
    "preview-noir": "linear-gradient(90deg,rgba(0,0,0,.72),rgba(0,0,0,.08))",
    "preview-forma": "linear-gradient(90deg,rgba(0,0,0,.72),rgba(0,0,0,.05))",
    "preview-atelier": "linear-gradient(90deg,rgba(0,0,0,.52),rgba(0,0,0,.03))",
    "preview-nexus": "linear-gradient(90deg,rgba(0,0,0,.78),rgba(0,0,0,.04))",
    "preview-sobr": "linear-gradient(90deg,rgba(5,8,12,.94),rgba(5,8,12,.40))"
  };
  const loadProjectPreview = element => {
    const key = Object.keys(previewSources).find(name => element.classList.contains(name));
    if (!key || element.dataset.previewLoaded === "true") return;
    element.style.setProperty("background-image", previewOverlays[key] + ', url("' + previewSources[key] + '")', "important");
    element.dataset.previewLoaded = "true";
  };
  const projectPreviewElements = $$(".projects-grid .browser-content");
  if ("IntersectionObserver" in window) {
    const previewObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        loadProjectPreview(entry.target);
        previewObserver.unobserve(entry.target);
      }
    }), { rootMargin: "280px 0px" });
    projectPreviewElements.forEach(element => previewObserver.observe(element));
  } else {
    projectPreviewElements.forEach(loadProjectPreview);
  }


  // Ответы FAQ объявлены до обработчика кликов.
  const answers={
    services:'Мы разрабатываем сайты для бизнеса: посадочные страницы, сайты компаний, интернет-магазины и корпоративные сайты.',
    portfolio:'В портфолио представлены четыре демонстрационные концепции: ресторан NOIR, компания FORMA, магазин ATELIER 09 и IT-компания NEXUS.',
    process:'Работа проходит по этапам: знакомство с задачей, концепция и дизайн, разработка, проверка и запуск.',
    price:'Стоимость зависит от типа сайта, объёма страниц и нужного функционала. Напишите нам в Telegram — обсудим задачу и подготовим оценку.',
    contact:'Расскажите о проекте в Telegram: @Odinnstudio. Мы обсудим задачу и дальнейшие шаги: https://t.me/Odinnstudio'
  };
  // Делегирование событий: кнопка помощника работает независимо от остального кода страницы.
  document.addEventListener('click', event => {
    const launchButton = event.target.closest('#assistantLaunch');
    const closeButton = event.target.closest('#assistantClose');
    const questionButton = event.target.closest('#assistantOptions button[data-answer]');
    const panel = document.getElementById('assistantPanel');
    const launcher = document.getElementById('assistantLaunch');
    if (launchButton && panel) {
      const isOpen = panel.classList.toggle('open');
      panel.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
      launcher?.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      return;
    }
    if (closeButton && panel) {
      panel.classList.remove('open');
      panel.setAttribute('aria-hidden', 'true');
      launcher?.setAttribute('aria-expanded', 'false');
      launcher?.focus();
      return;
    }
    if (questionButton) {
      const messages = document.getElementById('assistantMessages');
      if (!messages) return;
      const question = document.createElement('div');
      question.className = 'message user';
      question.textContent = questionButton.textContent.trim();
      const answer = document.createElement('div');
      answer.className = 'message';
      answer.textContent = answers[questionButton.dataset.answer] || 'Напишите нам в Telegram: @Odinnstudio';
      messages.append(question, answer);
      messages.scrollTop = messages.scrollHeight;
    }
  });
  const intro = $('#intro');
  const finishIntro = () => {
    if (!intro || intro.classList.contains('leaving')) return;
    intro.classList.add('leaving');
    document.body.classList.remove('intro-active');
    document.body.classList.add('site-entered');
    document.querySelector('.hero-title')?.classList.add('entered');
    setTimeout(() => { intro.style.display='none'; }, 220);
  };
  const introTimer = setTimeout(finishIntro, 2000);
  $('#skipIntro')?.addEventListener('click', () => { clearTimeout(introTimer); finishIntro(); });
  // Reveal sections progressively without leaving content hidden if IntersectionObserver is unavailable.
  const revealItems = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('in'); observer.unobserve(entry.target); }
    }), {threshold:.12, rootMargin:'0px 0px -35px 0px'});
    revealItems.forEach(el => observer.observe(el));
  } else revealItems.forEach(el => el.classList.add('in'));
  setTimeout(() => revealItems.filter(el => el.getBoundingClientRect().top < innerHeight).forEach(el => el.classList.add('in')), 100);

  const menu=$('#menuToggle'), nav=$('#nav');
  menu?.addEventListener('click',()=>{const opened=nav?.classList.toggle('open')||false;menu.setAttribute('aria-expanded',String(opened));menu.setAttribute('aria-label',opened?'Закрыть меню':'Открыть меню');});
  $$('#nav a').forEach(a=>a.addEventListener('click',()=>{nav?.classList.remove('open');menu?.setAttribute('aria-expanded','false');menu?.setAttribute('aria-label','Открыть меню');}));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav?.classList.contains('open')){nav.classList.remove('open');menu?.setAttribute('aria-expanded','false');menu?.setAttribute('aria-label','Открыть меню');}});
  const progress=$('#pageProgress');
  const updateProgress=()=>{if(progress){const max=document.documentElement.scrollHeight-innerHeight;progress.style.width=(max>0?scrollY/max*100:0)+'%';}};
  addEventListener('scroll',updateProgress,{passive:true}); updateProgress();

  const demoTemplates = {
    noir: {
      title:'NOIR — РЕСТОРАН',
      html:`<div class="demo-page" style="--demo-bg:#17130f;--demo-fg:#f2e9dc;background:#17130f;color:#f2e9dc"><div class="demo-nav"><strong style="font:italic 25px Georgia,serif">NOIR</strong><div class="demo-nav-links"><a href="#demo-menu">МЕНЮ</a><a href="#demo-story">О РЕСТОРАНЕ</a><a href="#demo-visit">ПОСЕЩЕНИЕ</a></div><span class="demo-kicker">МОСКВА · 2026</span></div><div class="demo-hero"><div><div class="demo-kicker">ГАСТРОНОМИЯ · ВИНО · АТМОСФЕРА</div><h1 class="demo-title" style="font:clamp(58px,8vw,108px)/.8 Georgia,serif;letter-spacing:-.07em">Вкус<br>тишины.</h1><p class="demo-copy">Авторская кухня, сезонные продукты и вечера, которые хочется продлить. Пространство для неспешных разговоров и новых впечатлений.</p><button class="demo-cta" data-scroll="#demo-menu">Открыть меню ↗</button></div><div class="demo-visual noir-visual" role="img" aria-label="Авторская подача блюда в ресторане"></div></div><section class="demo-block" id="demo-story"><div class="demo-kicker">01 / ФИЛОСОФИЯ</div><h2 style="font:clamp(33px,5vw,58px)/.95 Georgia,serif">Вечер, собранный<br>из деталей.</h2><p>В NOIR мы ценим не только вкус, но и настроение: свет свечей, точность подачи, музыку и внимание к каждому гостю. Эта концепция показывает, как сайт может передать атмосферу места ещё до первого визита.</p></section><section class="demo-block" id="demo-menu"><div class="demo-kicker">02 / ИЗ МЕНЮ</div><h2 style="font:clamp(32px,4vw,48px) Georgia,serif">Сезонные акценты</h2><div class="demo-tiles"><div class="demo-tile"><span>ГОРЯЧЕЕ / 01</span><b>Томлёная говядина</b><span>Крем из корня сельдерея · 1 850 ₽</span></div><div class="demo-tile"><span>ЗАКУСКА / 02</span><b>Тартар с трюфелем</b><span>Печёный хлеб · 1 250 ₽</span></div><div class="demo-tile"><span>ДЕСЕРТ / 03</span><b>Шоколад и соль</b><span>Какао · карамель · 780 ₽</span></div></div></section><section class="demo-block" id="demo-visit"><div class="demo-kicker">03 / ВАШ ВЕЧЕР</div><h2 style="font:clamp(32px,4vw,48px) Georgia,serif">Столик ждёт.</h2><p>В демонстрационной версии кнопка показывает пример сценария бронирования. В реальном проекте её можно связать с календарём или системой резервирования.</p><button class="demo-cta" data-contact>Обсудить похожий сайт ↗</button></section><section class="demo-block" id="demo-experience"><div class="demo-kicker">04 / АТМОСФЕРА</div><h2 style="font:clamp(32px,4vw,48px) Georgia,serif">Вечер, который запомнится.</h2><div class="demo-extra-grid"><article class="demo-extra-card"><small>01 / КУХНЯ</small><b>Сезонное меню</b><p>Подача авторских блюд, состав и рекомендации шефа.</p></article><article class="demo-extra-card"><small>02 / СОБЫТИЯ</small><b>Частные ужины</b><p>Страница для мероприятий, дегустаций и специальных вечеров.</p></article><article class="demo-extra-card"><small>03 / ВПЕЧАТЛЕНИЕ</small><b>Галерея интерьера</b><p>Фотографии пространства, посадки и деталей сервиса.</p></article></div><div class="demo-proof"><span>МЕНЮ И БЛЮДА</span><span>БРОНИРОВАНИЕ</span><span>КАРТА И КОНТАКТЫ</span></div></section><section class="demo-block" id="demo-booking"><div class="demo-kicker">05 / БРОНИРОВАНИЕ</div><h2 style="font:clamp(30px,4vw,44px) Georgia,serif">Запланируйте свой вечер.</h2><p>Интерактивный пример формы бронирования. В коммерческом проекте её можно подключить к почте, CRM или системе резервирования.</p><form class="demo-form" data-demo-form><input required placeholder="Ваше имя"><input required type="tel" placeholder="Телефон"><select aria-label="Количество гостей"><option>2 гостя</option><option>3–4 гостя</option><option>5–6 гостей</option></select><input type="date" aria-label="Дата визита"><button class="demo-cta" type="submit">Запросить столик ↗</button></form><div class="demo-cart-status" aria-live="polite"></div><p class="demo-note">Демонстрационная форма не отправляет реальные бронирования.</p></section><div class="demo-footer"><span>NOIR · РЕСТОРАН</span><span>ДЕМОНСТРАЦИОННАЯ КОНЦЕПЦИЯ ODIN STUDIO</span></div></div>`
    },
    forma: {
      title:'FORMA — САЙТ КОМПАНИИ',
      html:`<div class="demo-page" style="--demo-bg:#e8e6df;--demo-fg:#171715;background:#e8e6df;color:#171715"><div class="demo-nav"><strong style="letter-spacing:.18em">FORMA</strong><div class="demo-nav-links"><a href="#demo-projects">ПРОЕКТЫ</a><a href="#demo-method">ПОДХОД</a><a href="#demo-about">БЮРО</a></div><span class="demo-kicker">РЕМОНТ И ОТДЕЛКА / 2026</span></div><div class="demo-hero"><div><div class="demo-kicker">РЕМОНТ · ДИЗАЙН · РЕАЛИЗАЦИЯ</div><h1 class="demo-title" style="font:clamp(53px,7vw,94px)/.82 Georgia,serif;font-weight:400">Пространство<br>под ключ.</h1><p class="demo-copy">Проектируем архитектуру и интерьеры, в которых эстетика встречается с функциональностью. Каждая линия начинается с образа жизни человека.</p><button class="demo-cta" data-scroll="#demo-projects">Смотреть проекты ↗</button></div><div class="demo-visual forma-visual"><svg viewBox="0 0 600 430" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="formaWall" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f5f4ef"/><stop offset=".55" stop-color="#94938c"/><stop offset="1" stop-color="#33332f"/></linearGradient></defs><rect width="600" height="430" fill="#ccc9c1"/><path d="M0 280 L220 90 L600 180 L360 430Z" fill="#77766f"/><path d="M220 90 L220 0 L600 92 L600 180Z" fill="url(#formaWall)"/><path d="M0 280 L0 205 L220 0 L220 90Z" fill="#e5e2d9"/><path d="M360 430 L360 315 L600 180 L600 300Z" fill="#3a3b38"/><g stroke="#373833" stroke-width="5" opacity=".85"><path d="M45 245L245 55M100 270L300 70M160 300L360 85M220 330L420 100M280 360L480 118"/><path d="M270 25L270 390M350 42L350 400M430 58L430 360M510 72L510 325"/></g><g stroke="#faf9f5" stroke-width="2" opacity=".65"><path d="M225 55L590 145M225 100L590 190M225 145L590 235"/></g><path d="M0 360L600 360" stroke="#fff" stroke-width="2" opacity=".4"/></svg></div></div><section class="demo-block" id="demo-method"><div class="demo-kicker">01 / УСЛУГИ</div><h2 style="font:clamp(33px,5vw,58px) Georgia,serif;font-weight:400">Ремонт начинается<br>с доверия.</h2><p>Сайт компании услуг должен быстро объяснять, какие задачи она решает, показывать примеры работ, раскрывать этапы и помогать клиенту оставить заявку.</p></section><section class="demo-block" id="demo-projects"><div class="demo-kicker">02 / ПРИМЕРЫ РАБОТ</div><h2 style="font:clamp(32px,4vw,48px) Georgia,serif">Что мы можем сделать</h2><div class="demo-tiles"><div class="demo-tile"><span>ЧАСТНЫЙ ДОМ / 240 М²</span><b>Ремонт квартиры</b><span>МОСКОВСКАЯ ОБЛАСТЬ</span></div><div class="demo-tile"><span>ОБЩЕСТВЕННОЕ ПРОСТРАНСТВО</span><b>Отделка офиса</b><span>САНКТ-ПЕТЕРБУРГ</span></div><div class="demo-tile"><span>ИНТЕРЬЕР / 86 М²</span><b>Дизайн интерьера</b><span>КАЗАНЬ</span></div></div></section><section class="demo-block" id="demo-about"><div class="demo-kicker">03 / О КОМПАНИИ</div><h2 style="font:clamp(32px,4vw,48px) Georgia,serif">Порядок на каждом этапе.</h2><p>Демонстрационная концепция сайта компании по ремонту и отделке. Услуги, объекты и цифры условные; реальные данные добавляются после согласования с заказчиком.</p><button class="demo-cta" data-contact>Обсудить похожий сайт ↗</button></section><section class="demo-block" id="demo-steps"><div class="demo-kicker">04 / ПРОЦЕСС</div><h2 style="font:clamp(32px,4vw,48px) Georgia,serif">Понятно — от первой встречи до ключей.</h2><div class="demo-extra-grid"><article class="demo-extra-card"><small>ЭТАП 01</small><b>Знакомство</b><p>Обсуждение задачи, объекта, сроков и ожиданий.</p></article><article class="demo-extra-card"><small>ЭТАП 02</small><b>Смета и план</b><p>Состав работ, материалы, график и прозрачный бюджет.</p></article><article class="demo-extra-card"><small>ЭТАП 03</small><b>Реализация</b><p>Контроль этапов, согласование деталей и сдача объекта.</p></article></div></section><section class="demo-block" id="demo-benefits"><div class="demo-kicker">05 / ПРЕИМУЩЕСТВА</div><h2 style="font:clamp(32px,4vw,48px) Georgia,serif">Сайт, который снимает вопросы.</h2><div class="demo-proof"><span>ПОНЯТНЫЕ УСЛУГИ</span><span>ПОРТФОЛИО ОБЪЕКТОВ</span><span>ЭТАПЫ И СРОКИ</span><span>ЗАЯВКА НА РАСЧЁТ</span></div><p>Такой сайт подходит ремонтным, строительным, монтажным и другим компаниям, которым важно показать опыт и получать обращения.</p><button class="demo-cta" data-contact>Заказать похожий сайт ↗</button></section><div class="demo-footer"><span>FORMA / РЕМОНТ И ОТДЕЛКА</span><span>КОНЦЕПЦИЯ ODIN STUDIO</span></div></div>`
    },
    atelier: {
      title:'ATELIER 09 — ИНТЕРНЕТ-МАГАЗИН',
      html:`<div class="demo-page" style="--demo-bg:#e9e6df;--demo-fg:#181817;background:#e9e6df;color:#181817"><div class="demo-nav"><strong style="letter-spacing:.18em">ATELIER 09</strong><div class="demo-nav-links"><a href="#demo-collection">КОЛЛЕКЦИЯ</a><a href="#demo-story">О БРЕНДЕ</a><a href="#demo-details">ДЕТАЛИ</a></div><span class="demo-kicker">НОВАЯ ФОРМА</span></div><div class="demo-hero"><div><div class="demo-kicker">ОСЕНЬ / ЗИМА · 2026</div><h1 class="demo-title" style="font:clamp(57px,8vw,100px)/.8 Georgia,serif;font-weight:400">Тихая<br>сила.</h1><p class="demo-copy">Одежда, в которой точность кроя встречается со свободой движения. Вещи вне спешки и мимолётных тенденций.</p><button class="demo-cta" data-scroll="#demo-collection">Открыть коллекцию ↗</button></div><div class="demo-visual atelier-visual"><div class="atelier-object"></div><div style="position:absolute;bottom:18px;left:18px;font:8px 'DM Mono',monospace;letter-spacing:.15em">ФОРМА № 09 / 001</div></div></div><section class="demo-block" id="demo-story"><div class="demo-kicker">01 / ФИЛОСОФИЯ</div><h2 style="font:clamp(34px,5vw,60px) Georgia,serif;font-weight:400">Меньше шума.<br>Больше смысла.</h2><p>В основе ATELIER 09 — чистая форма, тактильные материалы и внимательное отношение к деталям. Визуальная система соединяет редакционную подачу и удобный интернет-магазин.</p></section><section class="demo-block" id="demo-collection"><div class="demo-kicker">02 / КОЛЛЕКЦИЯ</div><h2 style="font:clamp(32px,4vw,48px) Georgia,serif;font-weight:400">Выберите настроение</h2><div class="demo-tabs"><button class="demo-tab active" data-filter="all">Всё</button><button class="demo-tab" data-filter="outer">Верхняя одежда</button><button class="demo-tab" data-filter="basic">База</button></div><div class="demo-products"><div class="demo-product" data-category="outer"><div class="demo-product-art" style="background:linear-gradient(115deg,#555,#d8d5ce 32%,#232323 33%,#aaa 70%,#333)"></div><b>Пальто «Контур»</b><span>Концепция изделия · 28 900 ₽</span><button type="button" data-product>Подробнее</button></div><div class="demo-product" data-category="basic"><div class="demo-product-art" style="background:linear-gradient(135deg,#242424,#b5b1aa 45%,#eee 46%,#555)"></div><b>Рубашка «Линия»</b><span>Концепция изделия · 9 800 ₽</span><button type="button" data-product>Подробнее</button></div><div class="demo-product" data-category="outer"><div class="demo-product-art" style="background:linear-gradient(90deg,#181818,#aaa 30%,#e8e5de 31%,#454545 75%,#1b1b1b)"></div><b>Жакет «Ритм»</b><span>Концепция изделия · 21 500 ₽</span><button type="button" data-product>Подробнее</button></div></div></section><section class="demo-block" id="demo-details"><div class="demo-kicker">03 / ДЕТАЛИ</div><h2 style="font:clamp(32px,4vw,48px) Georgia,serif;font-weight:400">Продумано до шва.</h2><p>Это пример структуры и визуального направления интернет-магазина. Товары и цены демонстрационные; реальный каталог заполняется материалами заказчика.</p><button class="demo-cta" data-contact>Обсудить похожий сайт ↗</button></section><section class="demo-block" id="demo-shopping"><div class="demo-kicker">04 / ПОКУПКА</div><h2 style="font:clamp(32px,4vw,48px) Georgia,serif">Продуманный путь к заказу.</h2><div class="demo-extra-grid"><article class="demo-extra-card"><small>КАТАЛОГ</small><b>Удобный выбор</b><p>Категории, фильтры, сортировка и поиск товаров.</p></article><article class="demo-extra-card"><small>КАРТОЧКА ТОВАРА</small><b>Все детали</b><p>Размеры, варианты, описание, фотографии и наличие.</p></article><article class="demo-extra-card"><small>КОРЗИНА</small><b>Оформление</b><p>Состав заказа, контактные данные и выбор доставки.</p></article></div><div class="demo-cart-status" id="demoCart" aria-live="polite">В корзине пока нет товаров.</div><button class="demo-outline" type="button" data-cart-reset>Очистить корзину</button><p class="demo-note">Демонстрационная корзина работает локально и не принимает реальные платежи.</p></section><section class="demo-block" id="demo-shop-faq"><div class="demo-kicker">05 / ВОПРОСЫ</div><h2 style="font:clamp(30px,4vw,44px) Georgia,serif">Покупать должно быть просто.</h2><div class="demo-faq"><details><summary>Можно ли подключить оплату?</summary><p>Да. В реальном интернет-магазине можно интегрировать подходящий платёжный сервис после выбора страны и юридической схемы.</p></details><details><summary>Можно ли управлять товарами самостоятельно?</summary><p>Да. Для проекта можно предусмотреть CMS или административную панель каталога.</p></details><details><summary>Будет ли сайт удобен на телефоне?</summary><p>Каталог, карточки товаров и оформление заказа проектируются с приоритетом мобильного интерфейса.</p></details></div></section><div class="demo-footer"><span>ATELIER 09 / КОНЦЕПТ МАГАЗИНА</span><span>КОНЦЕПЦИЯ ODIN STUDIO</span></div></div>`
    },
    nexus: {
      title:'NEXUS — КОРПОРАТИВНЫЙ САЙТ',
      html:`<div class="demo-page" style="--demo-bg:#0d1418;--demo-fg:#f0f3f4;background:#0d1418;color:#f0f3f4"><div class="demo-nav"><strong style="letter-spacing:.16em">NEXUS</strong><div class="demo-nav-links"><a href="#demo-platform">ПЛАТФОРМА</a><a href="#demo-features">ВОЗМОЖНОСТИ</a><a href="#demo-team">КОМАНДА</a></div><span class="demo-kicker">ТЕХНОЛОГИИ ДЛЯ БИЗНЕСА</span></div><div class="demo-hero"><div><div class="demo-kicker">ДАННЫЕ · СИСТЕМЫ · РЕШЕНИЯ</div><h1 class="demo-title" style="font-size:clamp(54px,7vw,90px)">Сложное<br>становится<br>понятным.</h1><p class="demo-copy">Единая среда для процессов, данных и команд. Помогаем видеть главное и принимать решения увереннее.</p><button class="demo-cta" data-scroll="#demo-platform">Изучить платформу ↗</button></div><div class="demo-visual nexus-visual"><div class="nexus-ui"><div class="demo-kicker" style="margin-bottom:15px">ПАНЕЛЬ ПОКАЗАТЕЛЕЙ / ПРИМЕР</div><div class="nexus-metrics"><div><b>+28%</b><span>РОСТ</span></div><div><b>94,8</b><span>ИНДЕКС</span></div><div><b>1,2к</b><span>ЗАДАЧ</span></div></div><div class="nexus-graph"><svg viewBox="0 0 400 160" preserveAspectRatio="none"><defs><linearGradient id="nexusFill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#c6d3d8" stop-opacity=".35"/><stop offset="1" stop-color="#c6d3d8" stop-opacity="0"/></linearGradient></defs><path d="M0 135 C45 128 55 95 92 110 S148 125 180 78 S245 88 277 56 S340 62 400 12 L400 160 L0 160Z" fill="url(#nexusFill)"/><path d="M0 135 C45 128 55 95 92 110 S148 125 180 78 S245 88 277 56 S340 62 400 12" stroke="#e1e9ec" stroke-width="3" fill="none"/></svg></div></div></div></div><section class="demo-block" id="demo-platform" style="border-color:rgba(255,255,255,.15)"><div class="demo-kicker">01 / ПЛАТФОРМА</div><h2>Одна картина —<br>все важные процессы.</h2><p>Концепция корпоративной страницы для технологического продукта: сложные возможности объясняются просто, а интерфейс помогает быстро увидеть ценность решения.</p></section><section class="demo-block" id="demo-features" style="border-color:rgba(255,255,255,.15)"><div class="demo-kicker">02 / ВОЗМОЖНОСТИ</div><div class="demo-tiles"><div class="demo-tile"><span>01 / АНАЛИТИКА</span><b>Видеть картину целиком</b><span>Данные и ключевые показатели</span></div><div class="demo-tile"><span>02 / АВТОМАТИЗАЦИЯ</span><b>Убирать лишние шаги</b><span>Повторяемые процессы и задачи</span></div><div class="demo-tile"><span>03 / КОМАНДА</span><b>Работать согласованно</b><span>Общая среда для решений</span></div></div></section><section class="demo-block" id="demo-team" style="border-color:rgba(255,255,255,.15)"><div class="demo-kicker">03 / СЛЕДУЮЩИЙ ШАГ</div><h2>Давайте обсудим задачу.</h2><p>Все показатели и сценарии в этом макете демонстрационные. Реальный сайт должен опираться на продукт, данные и процессы заказчика.</p><button class="demo-cta" data-contact>Обсудить похожий сайт ↗</button></section><section class="demo-block" id="demo-usecases" style="border-color:rgba(255,255,255,.15)"><div class="demo-kicker">04 / СЦЕНАРИИ</div><h2>Покажите ценность продукта.</h2><div class="demo-extra-grid"><article class="demo-extra-card"><small>01 / ПРОДУКТ</small><b>Что вы создаёте</b><p>Ключевая функция продукта и понятное объяснение пользы.</p></article><article class="demo-extra-card"><small>02 / РЕШЕНИЕ</small><b>Как это работает</b><p>Сценарии использования, преимущества и интеграции.</p></article><article class="demo-extra-card"><small>03 / ДОВЕРИЕ</small><b>Почему вам верят</b><p>Команда, ответы на вопросы, документация и контакты.</p></article></div></section><section class="demo-block" id="demo-faq" style="border-color:rgba(255,255,255,.15)"><div class="demo-kicker">05 / ЧАСТЫЕ ВОПРОСЫ</div><h2>Всё важное — без лишнего шума.</h2><div class="demo-faq"><details><summary>Можно ли показать интерфейс продукта?</summary><p>Да. В сайт можно встроить интерактивный прототип, скриншоты или демонстрационный кабинет.</p></details><details><summary>Можно ли подключить заявку на демонстрацию?</summary><p>Да. Форму можно связать с CRM, почтой или серверным API.</p></details><details><summary>Подойдёт ли структура для B2B?</summary><p>Да. Структура ориентирована на сложные продукты, корпоративные услуги и сбор деловых обращений.</p></details></div><button class="demo-cta" data-contact>Обсудить корпоративный сайт ↗</button></section><div class="demo-footer"><span>NEXUS / ЦИФРОВАЯ ПЛАТФОРМА</span><span>КОНЦЕПЦИЯ ODIN STUDIO</span></div></div>`
    }
    detailing: {
      title:'ODIN DETAILING — ДЕТЕЙЛИНГ-СТУДИЯ',
      html:`<div class="demo-page" style="background:#101214;color:#f3f3f1"><div class="demo-nav"><strong style="letter-spacing:.12em">ODIN DETAILING</strong><div class="demo-nav-links"><a href="#det-services">УСЛУГИ</a><a href="#det-work">РАБОТЫ</a><a href="#det-contact">КОНТАКТЫ</a></div><span class="demo-kicker">AUTO CARE / CONCEPT</span></div><div class="demo-hero"><div><div class="demo-kicker">УХОД · ЗАЩИТА · ДЕТАЛИ</div><h1 class="demo-title" style="font-size:clamp(48px,7vw,92px);letter-spacing:-.06em">Чистота<br>в каждой<br>детали.</h1><p class="demo-copy">Демонстрационная концепция сайта детейлинг-студии. Услуги по уходу за автомобилем, защите кузова и эстетике салона.</p><button class="demo-cta" data-scroll="#det-services">Изучить услуги ↗</button></div><div class="demo-visual" style="background:radial-gradient(ellipse at 50% 42%,#687078 0,#242a30 38%,#111417 72%);min-height:320px;border:1px solid #41484e"><div style="height:100%;display:grid;place-items:center;font-size:clamp(35px,6vw,72px);font-weight:800;letter-spacing:-.08em;color:#d8dadd;text-shadow:0 10px 35px #000">OD / DETAIL</div></div></div><section class="demo-block" id="det-services"><div class="demo-kicker">01 / НАПРАВЛЕНИЯ</div><h2>Уход, который<br>видно в деталях.</h2><div class="demo-tiles"><div class="demo-tile"><span>01 / КУЗОВ</span><b>Деликатная полировка</b><span>Демонстрационный пункт услуги</span></div><div class="demo-tile"><span>02 / ЗАЩИТА</span><b>Защитные покрытия</b><span>Керамика и защитные решения</span></div><div class="demo-tile"><span>03 / САЛОН</span><b>Детейлинг интерьера</b><span>Уход за материалами салона</span></div></div></section><section class="demo-block" id="det-work"><div class="demo-kicker">02 / ПОРТФОЛИО</div><h2>Результат —<br>внимание к мелочам.</h2><p>Здесь размещается галерея фотографий автомобилей и выполненных работ. Изображения и кейсы добавляются после согласования с владельцем проекта.</p><div class="demo-proof"><span>ПОЛИРОВКА</span><span>ЗАЩИТА КУЗОВА</span><span>УХОД ЗА САЛОНОМ</span></div></section><section class="demo-block" id="det-contact"><div class="demo-kicker">03 / ЗАПИСЬ</div><h2>Обсудим ваш автомобиль.</h2><p>Название компании, адрес, контакты и расписание добавляются при адаптации концепции под конкретного заказчика.</p><button class="demo-cta" data-contact>Обсудить похожий сайт ↗</button></section><div class="demo-footer"><span>ODIN DETAILING / CONCEPT</span><span>DESIGN & DEVELOPMENT BY ODIN STUDIO</span></div></div>`
    },
    nails: {
      title:'ODIN NAILS — NAIL STUDIO',
      html:`<div class="demo-page" style="background:#f3ece7;color:#28201e"><div class="demo-nav"><strong style="font:italic 25px Georgia,serif;letter-spacing:.04em">ODIN NAILS</strong><div class="demo-nav-links"><a href="#nail-services">УСЛУГИ</a><a href="#nail-gallery">РАБОТЫ</a><a href="#nail-contact">ЗАПИСЬ</a></div><span class="demo-kicker" style="color:#80645c">NAIL STUDIO / CONCEPT</span></div><div class="demo-hero"><div><div class="demo-kicker" style="color:#80645c">ЭСТЕТИКА · УХОД · ФОРМА</div><h1 class="demo-title" style="font:clamp(54px,8vw,100px)/.88 Georgia,serif;letter-spacing:-.06em">Твой<br>ритуал<br>красоты.</h1><p class="demo-copy">Демонстрационная концепция nail-студии с акцентом на аккуратный сервис, выразительные работы и удобную запись.</p><button class="demo-cta" style="background:#302321;color:#fff" data-scroll="#nail-services">Выбрать услугу ↗</button></div><div class="demo-visual" style="background:radial-gradient(ellipse at 60% 35%,#e7cfc6 0,#b68f84 42%,#604943 100%);min-height:320px;display:grid;place-items:center"><div style="width:58%;height:68%;border-radius:48% 48% 20% 20%;border:1px solid rgba(255,255,255,.55);background:linear-gradient(145deg,rgba(255,255,255,.55),rgba(80,45,40,.16));box-shadow:0 25px 70px rgba(55,30,25,.3);transform:rotate(-8deg)"></div></div></div><section class="demo-block" id="nail-services" style="border-color:#d8c8c0"><div class="demo-kicker" style="color:#80645c">01 / УСЛУГИ</div><h2 style="font:clamp(34px,5vw,58px) Georgia,serif">Время для себя.</h2><div class="demo-tiles"><div class="demo-tile" style="background:#e9ddd6;color:#28201e"><span>01 / NAILS</span><b>Маникюр</b><span>Классический и комбинированный уход</span></div><div class="demo-tile" style="background:#e9ddd6;color:#28201e"><span>02 / PEDICURE</span><b>Педикюр</b><span>Уход и аккуратное покрытие</span></div><div class="demo-tile" style="background:#e9ddd6;color:#28201e"><span>03 / DESIGN</span><b>Дизайн ногтей</b><span>Цвет, фактура и индивидуальные детали</span></div></div></section><section class="demo-block" id="nail-gallery" style="border-color:#d8c8c0"><div class="demo-kicker" style="color:#80645c">02 / ГАЛЕРЕЯ</div><h2 style="font:clamp(34px,5vw,58px) Georgia,serif">Идеи в деталях.</h2><p>Визуальная галерея работ — место для фотографий маникюра, палитр и примеров дизайна. Реальные фотографии добавляются после согласования с заказчиком.</p><div class="demo-proof"><span>МИНИМАЛИЗМ</span><span>АКЦЕНТНЫЙ ДИЗАЙН</span><span>УХОД</span></div></section><section class="demo-block" id="nail-contact" style="border-color:#d8c8c0"><div class="demo-kicker" style="color:#80645c">03 / ЗАПИСЬ</div><h2 style="font:clamp(34px,5vw,58px) Georgia,serif">Твоя следующая запись.</h2><p>Название, адрес, контакты и расписание будут заменены на данные будущего владельца сайта при передаче проекта.</p><button class="demo-cta" style="background:#302321;color:#fff" data-contact>Обсудить похожий сайт ↗</button></section><div class="demo-footer"><span>ODIN NAILS / CONCEPT</span><span>DESIGN & DEVELOPMENT BY ODIN STUDIO</span></div></div>`
    },
  };
  const modal=$('#projectModal'), demo=$('#demoSite'), modalTitle=$('#modalTitle');
  let lastProjectTrigger=null;
  const deviceToolbar = `<div class="project-toolbar"><div class="project-toolbar-label">ПРОСМОТР КОНЦЕПЦИИ</div><div class="project-toolbar-group"><button class="project-tool active" type="button" data-device="desktop">КОМПЬЮТЕР</button><button class="project-tool" type="button" data-device="mobile">ТЕЛЕФОН</button></div></div>`;
  function openProject(key){
    const project=demoTemplates[key]; if(!project||!modal||!demo)return;
    modalTitle.textContent=project.title+' · ДЕМО-ПРОСМОТР';
    demo.innerHTML=deviceToolbar+`<div class="demo-device-stage"><div class="demo-device desktop" id="demoDevice">${project.html}</div></div>`;
    modal.classList.add('open');modal.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';
    const device=$('#demoDevice',demo);
    device.querySelectorAll('[data-scroll]').forEach(button=>button.addEventListener('click',()=>{const target=device.querySelector(button.dataset.scroll);target?.scrollIntoView({behavior:'smooth',block:'start'})}));
    device.querySelectorAll('[data-contact]').forEach(button=>button.addEventListener('click',()=>{closeProject();$('#contact')?.scrollIntoView({behavior:'smooth'})}));
    device.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{device.querySelectorAll('[data-filter]').forEach(b=>b.classList.toggle('active',b===button));device.querySelectorAll('[data-category]').forEach(item=>{item.style.display=button.dataset.filter==='all'||item.dataset.category===button.dataset.filter?'flex':'none'})}));
    let demoCartCount=0;
    device.querySelectorAll('[data-product]').forEach(button=>button.addEventListener('click',()=>{demoCartCount++;button.textContent='ДОБАВЛЕНО ✓';button.disabled=true;const cart=device.querySelector('#demoCart');if(cart)cart.textContent='В корзине: '+demoCartCount+' '+(demoCartCount===1?'товар':demoCartCount<5?'товара':'товаров')+' (демо)'}));
    device.querySelectorAll('[data-cart-reset]').forEach(button=>button.addEventListener('click',()=>{demoCartCount=0;device.querySelectorAll('[data-product]').forEach(b=>{b.disabled=false;b.textContent='В корзину'});const cart=device.querySelector('#demoCart');if(cart)cart.textContent='В корзине пока нет товаров.'}));
    device.querySelectorAll('[data-demo-form]').forEach(form=>form.addEventListener('submit',e=>{e.preventDefault();const status=form.parentElement.querySelector('.demo-cart-status');if(status)status.textContent='Демо-заявка заполнена. В реальном проекте форма подключается к системе бронирования.';form.reset()}));
    $('#modalClose')?.focus();
  }
  function closeProject(){modal?.classList.remove('open');modal?.setAttribute('aria-hidden','true');document.body.style.overflow='';lastProjectTrigger?.focus();}
  Array.from(document.querySelectorAll('.project-card:not([data-external])')).forEach(card=>{const activate=()=>{lastProjectTrigger=card;openProject(card.dataset.project)};card.addEventListener('click',activate);card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();activate();}})});
  $('#modalClose')?.addEventListener('click',closeProject);
  modal?.addEventListener('click',e=>{if(e.target===modal)closeProject()});
  document.addEventListener('keydown',e=>{
    if(!modal?.classList.contains('open'))return;
    if(e.key==='Escape'){closeProject();return;}
    if(e.key==='Tab'){
      const focusable=[...modal.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(el=>el.getClientRects().length);
      if(!focusable.length)return;
      const first=focusable[0],last=focusable[focusable.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
    }
  });
  demo?.addEventListener('click',e=>{const button=e.target.closest('[data-device]');if(!button)return;$$('[data-device]',demo).forEach(b=>b.classList.toggle('active',b===button));const frame=$('#demoDevice',demo);if(frame){frame.classList.toggle('mobile',button.dataset.device==='mobile');frame.classList.toggle('desktop',button.dataset.device==='desktop');frame.scrollTop=0;}});

  // Privacy notice: no analytics/marketing trackers are loaded. Only remember that this notice was dismissed.
  const cookieNotice=$('#cookieNotice');
  try { if(cookieNotice && localStorage.getItem('odin-cookie-notice-v1')!=='dismissed') cookieNotice.hidden=false; } catch (_) { if(cookieNotice) cookieNotice.hidden=false; }
  $('#cookieDismiss')?.addEventListener('click',()=>{ if(cookieNotice) cookieNotice.hidden=true; try{localStorage.setItem('odin-cookie-notice-v1','dismissed');}catch(_){} });

  // Форма открывает личный Telegram ODIN STUDIO с подготовленным текстом заявки.
  $('#leadForm')?.addEventListener('submit',e=>{
    e.preventDefault();
    const form=e.currentTarget;
    if(!form.reportValidity())return;
    const data=new FormData(form);
    const name=String(data.get('name')||'').trim();
    const contact=String(data.get('contact')||'').trim();
    const type=String(data.get('type')||'').trim();
    const brief=String(data.get('brief')||'').trim();
    const consent=data.get('privacyConsent')==='yes';
    if(!name||!contact||!type||!consent)return;
    const message=[
      'Новая заявка с сайта ODIN STUDIO',
      '',
      'Имя: '+name,
      'Контакт для связи: '+contact,
      'Тип сайта: '+type,
      'Задача: '+(brief||'Не указана')
    ].join('\n');
    const status=$('#formStatus');
    const submit=form.querySelector('button[type="submit"]');
    const telegramUrl='https://t.me/Odinnstudio?text='+encodeURIComponent(message);
    if(status)status.textContent='Открываем личный Telegram @Odinnstudio. Проверьте текст заявки и нажмите «Отправить» в Telegram.';
    if(submit)submit.disabled=true;
    const opened=window.open(telegramUrl,'_blank','noopener,noreferrer');
    if(!opened)window.location.href=telegramUrl;
    form.reset();
    if(submit)submit.disabled=false;
  });
  // Простые сценарные ответы помощника — без API и внешнего ИИ.



})();
