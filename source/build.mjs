import { readFileSync,writeFileSync } from 'node:fs';
import { branches,faq,links,about,training,benefits } from '../data.js';
import { icon as i } from './icons.mjs';
import { skyline } from './city.mjs';

const logo = '<a class="logo" href="#start" aria-label="Автошкола ТОП, на главную"><img alt="ТОП" width="1500" height="550" src="assets/brand/logo.png"></a>';
const ext = (href,body,cls='')=>`<a href="${href.replaceAll('&','&amp;')}" class="${cls}" target="_blank" rel="noopener noreferrer">${body}</a>`;
const phone=(num=links.phone)=>`<a class="phone" href="tel:${num.replace(/[^0-9+]/g,'')}">${i('phone')}${num}</a>`;
const nav = [['course','Обучение'],['about','Об автошколе'],['why','Преимущества'],['faq','Вопросы'],['contacts','Контакты']].map(([id,s])=>`<a href="#${id}">${s}</a>`).join('');
const signup=(label,cls='',props='')=>`<button type="button" class="btn ${cls==='white'?'':'primary'} ${cls}" data-sign ${props}>${label}${i('out')}</button>`;
const switcher=(name,caption,options)=>`<fieldset><legend>${caption}</legend><div class="switch">${options.map((s,j)=>`<label><input type="radio" name="${name}" value="${j}" ${j?'':'checked'}><span>${s}</span></label>`).join('')}</div></fieldset>`;
const facts=[['calendar','2,5–3 месяца','Обычный курс'],['bolt','6 недель','Ускоренный курс'],['card','0% переплаты','При рассрочке'],['map','4 филиала','В городе и крае']];
const sectionLabel = (text)=>`<span class="eyebrow">${text}</span>`;
const options = branches.map((b,n)=>`<option value="${n}">${b.name} · ${b.address}</option>`).join('');
const header=`<header><div class="wrap head">
 ${logo}<nav id="nav" aria-label="Главная навигация">${nav}<a class="legal-nav" href="${links.legal}" target="_blank" rel="noopener noreferrer">Документы ↗</a></nav>
 <div class="head-actions">${phone()}${signup('Записаться','small')}<button id="burger" aria-label="Меню" aria-controls="nav" aria-expanded="false">${i('menu')}${i('close')}</button></div>
</div></header>`;
const hero=`<section class="hero" aria-labelledby="title">
 <div class="stage">
   <div class="land" aria-hidden="true"><div class="sunlight"></div>${skyline()}<canvas id="drive"></canvas></div>
   <div class="wash"></div>
   <div class="wrap scene">
    <div class="copy">
     <a class="location" href="#contacts">${i('pin')} Красноярск и край</a>
     <h1 id="title">Автошкола <span class="logo hero-logo"><img src="assets/brand/logo.png" width="1500" height="550" alt="ТОП"></span></h1>
     <p>Обучение на категорию <b>B</b> в Красноярске.<br> Теория онлайн или в классе, вождение<br class="wide"> на механике или автомате.</p>
     <div class="actions">${signup('Записаться на обучение')}<a class="btn soft" href="#course">Подобрать курс${i('down')}</a></div>
    </div>
    <div class="vehicle" role="img" aria-label="Белая учебная LADA Granta с оклейкой автошколы ТОП">
      <div class="tracking-rig"><div class="carMotion">
       ${readFileSync('source/granta.svg','utf8')}
       <span class="rim" data-wheel="front" hidden><canvas width="180" height="180"></canvas></span>
       <span class="rim" data-wheel="rear" hidden><canvas width="160" height="160"></canvas></span>
      </div></div>
    </div>
    <div class="light-switch"><span class="car-caption">LADA Granta</span>
      <button id="drive-toggle" aria-label="Приостановить движение" title="Приостановить движение" hidden><svg class="ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path class="pause" d="M5 4h5v16H5zM14 4h5v16h-5z"/><path class="play" d="M6 3l15 9-15 9z"/></svg></button>
      <div class="modes" role="group" aria-label="Освещение на первом экране">
       <button aria-pressed="true" aria-label="День" data-light="day" title="День">${i('sun')}</button><button aria-pressed="false" aria-label="Ночь" data-light="night" title="Ночь">${i('moon')}</button>
      </div>
    </div>
   </div>
 </div>
 <ul class="wrap facts">${facts.map(([ic,v,t])=>`<li><span class="symbol">${i(ic)}</span><div><strong>${v}</strong><span>${t}</span></div></li>`).join('')}</ul>
</section>`;
const course=`<section class="wrap block" id="course">
 ${sectionLabel('Категория B')}
 <h2>Подберите курс</h2>
 <div class="course-grid">
  <form id="choose" aria-label="Настройки курса">
   ${switcher('gear','Коробка передач',['Механика','Автомат'])}
   ${switcher('theory','Теория',['В классе','Онлайн'])}
   ${switcher('tempo','Темп обучения',['Обычный','Ускоренный'])}
   <label class="field">Филиал<select name="branch">${options}</select></label>
   <p class="note">Стоимость зависит от выбранных условий. Уточните её в филиале, там же можно обсудить рассрочку без переплат.</p>
  </form>
  <aside class="summary">
    <div class="summary-top"><span>Ваш курс</span><span>Категория B</span></div>
    <div class="knob-box" aria-hidden="true"><div class="knob"><span class="knob-face">
      <svg viewBox="0 0 200 200" class="manual"><path d="M42 64V136M100 64V136M158 64V136M42 100H158" stroke="currentColor" stroke-width="6" fill="none" stroke-linecap="round"/>
      <g text-anchor="middle" fill="currentColor">${['1','3','5','2','4','R'].map((c,n)=>`<text x="${42+n%3*58}" y="${n>2?165:52}">${c}</text>`).join('')}</g></svg>
      <span class="automatic">P <em>R</em> N D</span>
    </span></div></div>
    <div aria-live="polite"><h3 id="transmission">LADA Granta · МКПП</h3><p id="course-description">Переключайте передачи вручную и учитесь работать со сцеплением.</p>
    <div class="course-output"><span id="duration">2,5–3 месяца</span><span id="theory">В классе</span></div></div>
    ${signup('Узнать стоимость курса','white','data-cost')}
  </aside>
 </div>
</section>`;
const school=`<section id="about" class="school"><div class="wrap block">
 ${sectionLabel('Об автошколе')}
 <div class="story"><h2>За руль<br> вместе с <span>ТОП</span></h2><div><p>${about[0][1]}</p><p>${about[1][1]}</p></div></div>
 <div class="tiles">${training.map(([name,desc],n)=>`<article class="tile" data-tilt><div class="art art-${n}">${readFileSync('source/art'+n+'.svg','utf8')}</div><h3>${name}</h3><p>${desc}</p></article>`).join('')}</div>
 <div class="under">${ext(links.legal,i('doc')+'Лицензия и документы'+i('out'))}${ext(links.gallery,'Галерея школы'+i('out'))}<button data-reviews>Отзывы в 2ГИС ${i('out')}</button></div>
 <p class="note">${about[2][1]}</p>
</div></section>
<section id="why" class="wrap block">
 ${sectionLabel('Преимущества')}<h2>Как устроено обучение</h2>
 <div class="benefits">${benefits.map(([t,d],n)=>`<article><div>${i(['compass','chat','calendar','card','book','gauge','car','pc'][n])}</div><h3>${t}</h3><p>${d}</p></article>`).join('')}</div>
</section>
<section id="practice" aria-label="Тренажёр реакции"></section>`;
const faqBlock=`<section id="faq" class="wrap block faq">
 <div>${sectionLabel('Вопрос-ответ')}<h2>Частые<br> вопросы</h2>${ext(links.vk,'Задать вопрос в ВК '+i('out'),'btn soft')}</div>
 <div class="questions">${faq.map(([q,a])=>`<details name="faq"><summary>${q}${i('plus')}</summary><p>${a}</p></details>`).join('')}</div>
</section>`;
const contacts=`<section id="contacts"><div class="wrap block">
 ${sectionLabel('Контакты')}<h2>Наши филиалы</h2>
 <div class="branches">${branches.map((b,n)=>`<article class="branch">
 <h3>${b.name}</h3>
 <button class="map-link" aria-label="Показать на карте, ${b.name}" title="Показать на карте" data-map="${n}">${i('map')}</button>
 ${ext(b.map,i('pin')+b.address+i('out'),'address')}
 <p>${i('clock')}${b.hours}</p>
 ${phone(b.phone)}
 <div class="actions">${signup('Записаться','small','data-branch="'+n+'"')}${ext(b.whatsapp,'WhatsApp '+i('out'))}</div>
 </article>`).join('')}</div>
</div></section>`;
const foot=`<section class="wrap end"><div>${sectionLabel('Автошкола ТОП')}<h2>Готовы за руль?</h2><p>Уточните стоимость курса и дату ближайшего набора.</p>${signup('Записаться на обучение','white')}</div><div class="end-art" aria-hidden="true">${readFileSync('source/steering.svg','utf8')}</div></section>
<footer><div class="wrap">
 <div class="links"><div>${logo}<p>Автошкола в Красноярске<br>и Красноярском крае</p></div>
 <div><strong>Автошкола</strong>${nav}<a href="#practice">Тренажёр реакции</a></div>
 <div><strong>Информация</strong>${ext(links.legal,'Правовая информация ↗')}${ext(links.privacy,'Политика конфиденциальности ↗')}${ext(links.gallery,'Галерея ↗')}${ext(links.reviews,'Отзывы ↗')}${ext(links.original,'Действующий сайт ↗')}</div>
 <div><strong>Связаться</strong>${phone()}<a href="mailto:${links.email}">${links.email}</a><span>Ежедневно, 09:00–18:00</span><div class="social">${ext(links.vk,'ВКонтакте')}${ext(links.telegram,'Telegram')}${ext(links.instagram,'Instagram')}</div></div></div>
 <div class="copyline"><span>© 2012–2025 Автошкола «ТОП»</span><span>Независимый вариант сайта · <a href="${links.original}">Официальный сайт школы ↗</a></span></div>
</div></footer>`;
const modal=`<dialog id="enroll" aria-labelledby="dialog-title">
 <button class="dismiss" aria-label="Закрыть">${i('close')}</button>
 ${sectionLabel('Автошкола ТОП')}<h2 id="dialog-title">Запись на обучение</h2>
 <form id="request" method="dialog">
  <label class="field">Филиал<select name="branch">${options}</select></label>
  <div class="compact">${switcher('gear','Коробка передач',['МКПП','АКПП'])}${switcher('theory','Теория',['В классе','Онлайн'])}</div>
  ${switcher('tempo','Темп обучения',['Обычный','Ускоренный'])}
  <div class="inputs"><label class="field">Имя<input name="student" autocomplete="given-name" maxlength="60" pattern=".*\\S.*" placeholder="Ваше имя" required></label>
  <label class="field">Телефон<input name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+7 (___) ___-__-__" maxlength="22" required></label></div>
  <label class="accept"><input type="checkbox" required><span>Согласен на обработку персональных данных в соответствии с ${ext(links.privacy,'политикой конфиденциальности')}</span></label>
  <button class="btn primary" type="submit">Подготовить заявку ${i('arrow')}</button>
  <p class="note">Заявка останется на устройстве, пока вы сами не откроете WhatsApp или не вставите текст в ВК.</p>
 </form>
 <div class="ready" hidden>
  <p>Проверьте текст и отправьте его администратору в мессенджере. Запись подтвердит школа.</p>
  <textarea id="draft" rows="8" readonly aria-label="Ваша заявка"></textarea>
  <button class="btn soft" id="clipboard">${i('copy')}<span>Скопировать текст</span></button>
  <div class="actions">${ext('https://vk.me/topautoschool','Открыть ВК '+i('out'),'btn primary')}${ext(links.whatsapp,'WhatsApp '+i('out'),'btn primary send-wa')}</div>
  <p class="note">Вставьте скопированный текст в ВК. В WhatsApp он подставится автоматически.</p>
  <button class="edit">${i('back')} Изменить данные</button>
  ${ext(links.original+'#popup:myform','Форма на сайте автошколы '+i('out'),'edit')}
 </div>
</dialog>`;
writeFileSync('index.html',`<!doctype html>
<html lang="ru">
<head>
 <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>Автошкола ТОП в Красноярске — обучение на категорию B</title>
 <meta name="description" content="Вождение на Ладе Гранте с МКПП или АКПП. Выбор формата обучения и филиала в Красноярске, Сосновоборске, Берёзовке и Зыково.">
 <meta name="robots" content="noindex, nofollow">
 <meta name="theme-color" content="#ffffff">
 <meta property="og:type" content="website">
 <meta property="og:locale" content="ru_RU">
 <meta property="og:title" content="Автошкола ТОП · Красноярск и край">
 <meta property="og:description" content="Выберите филиал, формат занятий и темп обучения на категорию B. Проверьте реакцию на светофоре.">
 <meta property="og:image" content="https://esqnight.github.io/top-autoschool/assets/granta.webp">
 <meta property="og:image:alt" content="Белая LADA Granta">
 <meta property="og:url" content="https://esqnight.github.io/top-autoschool/">
 <link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
 <link rel="preload" as="font" type="font/woff2" href="assets/fonts/onest-cyrillic.woff2" crossorigin>
 <link rel="preload" as="image" href="assets/granta.webp">
 <link rel="stylesheet" href="style.css?v=2"><link rel="stylesheet" href="lesson.css">
 <script defer src="assets/vendor/gsap.min.js"></script><script type="module" src="app.js?v=2"></script>
</head>
<body id="start">${header}<main>${hero}${course}${school}${faqBlock}${contacts}${foot.split('<footer>')[0]}</main><footer>${foot.split('<footer>')[1]}${modal}
<dialog id="viewer" aria-labelledby="viewer-title">
 <button class="dismiss" aria-label="Закрыть">${i('close')}</button>
 <h2 id="viewer-title"></h2>
 <a class="external" target="_blank" rel="noopener noreferrer"><span></span>${i('out')}</a>
</dialog>
<div class="mobile-nav" aria-label="Быстрые действия" role="navigation">
  <a href="#start">${i('compass')}В начало</a>
  <a href="tel:+73912094888">${i('phone')}Позвонить</a>
  <button data-sign>${i('calendar')}Записаться</button>
  <a href="#contacts">${i('pin')}Филиалы</a>
</div>
<noscript><p class="wrap">Чтобы записаться без формы, позвоните в филиал по телефону из раздела «Контакты».</p></noscript>
</body></html>`);
