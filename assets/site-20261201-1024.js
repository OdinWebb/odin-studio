(() => {
  const $ = (s, root=document) => root.querySelector(s);

  const $$ = (s, root=document) => [...root.querySelectorAll(s)];

  const asyncFontSheet = document.getElementById("odinFonts");
  if (asyncFontSheet) asyncFontSheet.media = "all";

  // Load project artwork only when a card approaches the viewport.
  const previewSources = {
    };
  const previewOverlays = {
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
    portfolio:'В портфолио представлены три проекта ODIN STUDIO: два сайта в автомобильной тематике и сайт nail-студии ODIN NAILS.',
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
    detailing: {
      title:'ODIN DETAILING — ПРОЕКТ 01',
      html:`<div class="demo-page" style="background:#101417;color:#f3f3f1"><div class="demo-nav"><strong style="letter-spacing:.12em">ODIN DETAILING</strong><div class="demo-nav-links"><a href="#det1-services">ПРОЕКТ</a><a href="#det1-approach">ПОДХОД</a><a href="#det1-contact">ОБСУДИТЬ</a></div><span class="demo-kicker">AUTO DETAILING / 01</span></div><div class="demo-hero"><div><div class="demo-kicker">АВТО · ДИЗАЙН · ДЕТАЛИ</div><h1 class="demo-title" style="font-size:clamp(48px,7vw,92px);letter-spacing:-.06em">ODIN<br>DETAILING.</h1><p class="demo-copy">Демонстрационный просмотр сайта в автомобильной тематике. Здесь показана визуальная подача проекта ODIN STUDIO.</p><button class="demo-cta" data-scroll="#det1-services">Смотреть проект ↗</button></div><div class="demo-visual" style="background:radial-gradient(ellipse at 50% 42%,#687782 0,#29333b 38%,#111417 72%);min-height:320px;border:1px solid #41484e;display:grid;place-items:center"><div style="font-size:clamp(35px,6vw,72px);font-weight:800;letter-spacing:-.08em;color:#d8dadd">OD / 01</div></div></div><section class="demo-block" id="det1-services"><div class="demo-kicker">01 / ПРОЕКТ</div><h2>Автомобильная тематика<br>в цифровом формате.</h2><p>Страница демонстрирует структуру и визуальное направление сайта для автодетейлинга без публикации исходного бренда и контактных данных.</p></section><section class="demo-block" id="det1-approach"><div class="demo-kicker">02 / ПОДХОД</div><h2>Дизайн с вниманием к деталям.</h2><div class="demo-proof"><span>ВИЗУАЛЬНАЯ СИСТЕМА</span><span>СТРУКТУРА САЙТА</span><span>АДАПТИВНАЯ ПОДАЧА</span></div><p>Конкретные услуги, цены, фотографии и адреса не добавляются без подтверждённых материалов проекта.</p></section><section class="demo-block" id="det1-contact"><div class="demo-kicker">03 / СЛЕДУЮЩИЙ ШАГ</div><h2>Нужен сайт для вашего бизнеса?</h2><p>Обсудим задачу и подберём визуальное направление под ваш проект.</p><button class="demo-cta" data-contact>Обсудить сайт с ODIN STUDIO ↗</button></section><div class="demo-footer"><span>ODIN DETAILING / 01</span><span>DESIGN & DEVELOPMENT BY ODIN STUDIO</span></div></div>`
    },
    detailing2: {
      title:'ODIN DETAILING — ПРОЕКТ 02',
      html:`<div class="demo-page" style="background:#141617;color:#f2f1ed"><div class="demo-nav"><strong style="letter-spacing:.12em">ODIN DETAILING</strong><div class="demo-nav-links"><a href="#det2-concept">КОНЦЕПЦИЯ</a><a href="#det2-details">ДЕТАЛИ</a><a href="#det2-contact">СВЯЗЬ</a></div><span class="demo-kicker">AUTO CARE / 02</span></div><div class="demo-hero"><div><div class="demo-kicker">ФОРМА · ФАКТУРА · ХАРАКТЕР</div><h1 class="demo-title" style="font-size:clamp(48px,7vw,92px);letter-spacing:-.06em">AUTO<br>DETAIL.</h1><p class="demo-copy">Второй демонстрационный проект в тематике автодетейлинга с самостоятельной визуальной подачей.</p><button class="demo-cta" data-scroll="#det2-concept">Изучить концепцию ↗</button></div><div class="demo-visual" style="background:radial-gradient(ellipse at 58% 38%,#9a9b98 0,#454b4d 35%,#141719 76%);min-height:320px;border:1px solid #555b5d;display:grid;place-items:center"><div style="font-size:clamp(35px,6vw,72px);font-weight:800;letter-spacing:-.08em;color:#e3e3df">OD / 02</div></div></div><section class="demo-block" id="det2-concept"><div class="demo-kicker">01 / КОНЦЕПЦИЯ</div><h2>Вторая история<br>в мире автодетейлинга.</h2><p>Демонстрационный макет показывает альтернативный подход к оформлению сайта автомобильной тематики.</p></section><section class="demo-block" id="det2-details"><div class="demo-kicker">02 / ДЕТАЛИ</div><h2>Сдержанный визуальный язык.</h2><div class="demo-proof"><span>ТИПОГРАФИКА</span><span>КОМПОЗИЦИЯ</span><span>АДАПТИВНОСТЬ</span></div><p>Фактические услуги, цены, адреса и фотографии здесь не указываются без подтверждённых данных.</p></section><section class="demo-block" id="det2-contact"><div class="demo-kicker">03 / ОБСУДИТЬ</div><h2>Создадим сайт с характером.</h2><button class="demo-cta" data-contact>Связаться с ODIN STUDIO ↗</button></section><div class="demo-footer"><span>ODIN DETAILING / 02</span><span>DESIGN & DEVELOPMENT BY ODIN STUDIO</span></div></div>`
    },
    nails: {
      title:'ODIN NAILS — NAIL STUDIO',
      html:`<div class="demo-page" style="background:#f3ece7;color:#28201e"><div class="demo-nav"><strong style="font:italic 25px Georgia,serif;letter-spacing:.04em">ODIN NAILS</strong><div class="demo-nav-links"><a href="#nail-services">УСЛУГИ</a><a href="#nail-gallery">РАБОТЫ</a><a href="#nail-contact">ОБСУДИТЬ</a></div><span class="demo-kicker" style="color:#80645c">NAIL STUDIO</span></div><div class="demo-hero"><div><div class="demo-kicker" style="color:#80645c">ЭСТЕТИКА · УХОД · ФОРМА</div><h1 class="demo-title" style="font:clamp(54px,8vw,100px)/.88 Georgia,serif;letter-spacing:-.06em">ODIN<br>NAILS.</h1><p class="demo-copy">Демонстрационный просмотр сайта студии маникюра с акцентом на эстетичную подачу и понятную структуру.</p><button class="demo-cta" style="background:#302321;color:#fff" data-scroll="#nail-services">Смотреть проект ↗</button></div><div class="demo-visual" style="background:radial-gradient(ellipse at 60% 35%,#e7cfc6 0,#b68f84 42%,#604943 100%);min-height:320px;display:grid;place-items:center"><div style="width:58%;height:68%;border-radius:48% 48% 20% 20%;border:1px solid rgba(255,255,255,.55);background:linear-gradient(145deg,rgba(255,255,255,.55),rgba(80,45,40,.16));box-shadow:0 25px 70px rgba(55,30,25,.3);transform:rotate(-8deg)"></div></div></div><section class="demo-block" id="nail-services" style="border-color:#d8c8c0"><div class="demo-kicker" style="color:#80645c">01 / СТРУКТУРА</div><h2 style="font:clamp(34px,5vw,58px) Georgia,serif">Время для себя.</h2><p>Демонстрационная структура сайта nail-студии. Состав услуг, цены, расписание и реальные фотографии добавляются только по подтверждённым материалам.</p></section><section class="demo-block" id="nail-gallery" style="border-color:#d8c8c0"><div class="demo-kicker" style="color:#80645c">02 / ВИЗУАЛЬНАЯ ПОДАЧА</div><h2 style="font:clamp(34px,5vw,58px) Georgia,serif">Идеи в деталях.</h2><div class="demo-proof"><span>МИНИМАЛИЗМ</span><span>ТИПОГРАФИКА</span><span>ГАЛЕРЕЯ</span></div></section><section class="demo-block" id="nail-contact" style="border-color:#d8c8c0"><div class="demo-kicker" style="color:#80645c">03 / СВЯЗЬ</div><h2 style="font:clamp(34px,5vw,58px) Georgia,serif">Сайт для вашей студии.</h2><button class="demo-cta" style="background:#302321;color:#fff" data-contact>Обсудить проект ↗</button></section><div class="demo-footer"><span>ODIN NAILS / CONCEPT</span><span>DESIGN & DEVELOPMENT BY ODIN STUDIO</span></div></div>`
    }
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
  // External portfolio projects open their real, separately hosted website.
  Array.from(document.querySelectorAll('.project-card[data-external-url]')).forEach(card=>{
    const openLiveSite=()=>window.open(card.dataset.externalUrl,'_blank','noopener,noreferrer');
    card.addEventListener('click',openLiveSite);
    card.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();openLiveSite();}});
  });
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
