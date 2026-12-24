import { branches, links } from './data.js';
import { initCourse } from './course.js';
import { initLesson } from './lesson.js';
import { initRoad } from './road.js';

const one = selector => document.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const stage = one('.stage');

function navigation() {
  const button = one('#burger'), nav = one('#nav');
  const menu = open => {
    nav.classList.toggle('open', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Закрыть меню' : 'Меню');
  };
  button.addEventListener('click', () => menu(!nav.classList.contains('open')));
  document.addEventListener('click', e => {
    if (!button.contains(e.target) && nav.classList.contains('open')) menu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      menu(false);
      button.focus();
    }
  });
  document.addEventListener('focusin', e => {
    if (!e.target.closest('header')) menu(false);
  });
  matchMedia('(max-width:1080px)').addEventListener('change', () => menu(false));
  const bottom = one('.mobile-nav');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      bottom.classList.toggle('visible', !entry.isIntersecting && entry.boundingClientRect.top < 0);
    }).observe(one('.copy .actions'));
  }
}

function lighting() {
  const buttons = stage.querySelectorAll('button[data-light]');
  for (const button of buttons) {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      for (const option of buttons) option.setAttribute('aria-pressed', String(option === button));
      stage.classList.toggle('night', button.dataset.light === 'night');
      if (!reduced.matches && window.gsap) {
        window.gsap.fromTo('.sunlight', {scale:1.28}, {scale:1, duration:.85, ease:'power2.out',overwrite:true});
        window.gsap.fromTo('.car-caption', {y:5, opacity:.4}, {y:0, opacity:1,duration:.4,overwrite:true});
      }
    });
  }
}

function motion() {
  const gsap = window.gsap;
  if (!gsap) return;
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    if (scrollY < stage.offsetHeight) {
      gsap.from('.carMotion', {xPercent:13, duration:1.18, ease:'power3.out', clearProps:'transform'});
      gsap.from('.copy > *', {y:17,opacity:.65,duration:.7,stagger:.07,ease:'power3.out',clearProps:'transform,opacity'});
      gsap.from('.top svg', {x:-28,delay:.18,duration:.85,ease:'expo.out'});
    }
    const knob = one('.knob-box');
    const animate = () => gsap.fromTo(knob, {y:3,scale:.94}, {y:0,scale:1,duration:.45,ease:'back.out(1.6)',overwrite:true});
    const options = one('#choose');
    options.addEventListener('change',animate);
    return () => options.removeEventListener('change',animate);
  });
  mm.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', () => {
    const land = one('.land'), body = one('.carMotion');
    const move = (x,y) => {
      gsap.to(land, {xPercent: -.65*x, yPercent: -.55*y, duration:.95,overwrite:'auto',ease:'power2.out'});
      gsap.to(body, {rotationY:-x*2.7,rotationX:y*1.6, x:x*7, y:y*2, duration:.85, overwrite:'auto',ease:'power2.out'});
    };
    const position = e => {
      const r = stage.getBoundingClientRect();
      move((e.clientX-r.left)/r.width*2-1, (e.clientY-r.top)/r.height*2-1);
    };
    const reset = () => move(0,0);
    stage.addEventListener('pointermove',position);
    stage.addEventListener('pointerleave',reset);
    const tiles = document.querySelectorAll('[data-tilt]');
    const tilt = e => {
      const r = e.currentTarget.getBoundingClientRect();
      const rx = (.5 - (e.clientY-r.top)/r.height)*7;
      const ry = ((e.clientX-r.left)/r.width-.5)*8;
      e.currentTarget.style.transform = 'perspective(950px) translateY(-4px) rotateX('+rx+'deg) rotateY('+ry+'deg)';
    };
    const flatten = e => e.currentTarget.style.removeProperty('transform');
    for (const tile of tiles) {
      tile.addEventListener('pointermove',tilt);
      tile.addEventListener('pointerleave',flatten);
    }
    return () => {
      stage.removeEventListener('pointermove',position);
      stage.removeEventListener('pointerleave',reset);
      gsap.killTweensOf([body,land]);
      for (const el of [body,land,...tiles]) el.style.removeProperty('transform');
      for (const tile of tiles) {
        tile.removeEventListener('pointermove',tilt);
        tile.removeEventListener('pointerleave',flatten);
      }
    };
  });
}

// External embeds stay unloaded until the visitor asks for one.
function viewer() {
  const dialog = one('#viewer');
  const link = dialog.querySelector('a');
  const open = ({title, href, label, reviews, url}) => {
    const frame = document.createElement('iframe');
    frame.title = title;
    frame.referrerPolicy = 'no-referrer';
    dialog.classList.toggle('reviews', !!reviews);
    one('#viewer-title').textContent = title;
    link.href = href;
    link.querySelector('span').textContent = label;
    if (reviews) {
      frame.setAttribute('sandbox','allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms');
      frame.srcdoc = `<!doctype html><html lang="ru"><head>
      <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
      <style>body{margin:0;color:#48526e;font:16px sans-serif}p{padding:18px}</style>
      <link rel="stylesheet" href="https://disk.2gis.com/widget-constructor/assets/defaults.css" crossorigin="anonymous">
      <script>window.__size__='big';window.__theme__='light';window.__branchId__='';window.__orgId__='70000001091415209';</script>
      <script type="module" src="https://disk.2gis.com/widget-constructor/assets/iframe.js" crossorigin="anonymous"></script>
      </head><body><div id="iframe"><p>Загружаем отзывы 2ГИС… Если виджет недоступен, воспользуйтесь ссылкой выше.</p></div></body></html>`;
    } else {
      frame.src = url;
    }
    dialog.append(frame);
    dialog.showModal();
  };
  one('[data-reviews]').addEventListener('click', () => open({
    reviews:true, title:'Отзывы учеников', href:links.reviews, label:'Открыть на сайте школы'
  }));
  document.querySelectorAll('[data-map]').forEach(button => button.addEventListener('click', () => {
    const branch = branches[button.dataset.map];
    const point = [branch.lng,branch.lat].join(',');
    const target = new URL('https://yandex.ru/map-widget/v1/');
    target.search = new URLSearchParams({ll:point,pt:point+',pm2rdm',z:'17',l:'map'});
    open({title:branch.name,href:branch.map,label:branch.address+' · Яндекс Карты',url:target.href});
  }));
  dialog.querySelector('.dismiss').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => dialog.querySelector('iframe')?.remove());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
}

initCourse();
navigation();
lighting();
viewer();
motion();
if ('ResizeObserver' in window && 'IntersectionObserver' in window) initRoad();
initLesson();
