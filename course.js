import { branches } from './data.js';

export function describeCourse({ gear, theory, tempo, branch }) {
  const automatic = gear === '1';
  const fast = tempo === '1';
  return {
    branch: branches[branch],
    automatic,
    vehicle: automatic ? 'LADA Granta · АКПП' : 'LADA Granta · МКПП',
    description: automatic
      ? 'Автомат сам переключает передачи. Сосредоточьтесь на дороге и манёврах.'
      : 'Переключайте передачи вручную и учитесь работать со сцеплением.',
    theory: theory === '1' ? 'Онлайн' : 'В классе',
    tempo: fast ? 'Ускоренный курс' : 'Обычный курс',
    duration: fast ? '6 недель' : '2,5–3 месяца',
  };
}

export function prepareRequest(course, { student, phone, consent }, cost = false) {
  const name = student.trim().replace(/\s+/gu, ' ');
  const number = phone.replace(/[\s().‐‑–-]/gu, '');
  const match = /^(?:\+?7|8)?([1-9]\d{9})$/.exec(number);
  const errors = {};
  if (!/^\p{L}[\p{L}\p{M} ’'‐‑-]*$/u.test(name) || name.length > 60) {
    errors.student = 'Укажите имя буквами. Можно использовать пробел и дефис.';
  }
  if (!match) errors.phone = 'Введите номер из 10 цифр или добавьте в начале +7 или 8.';
  if (!consent) errors.consent = 'Подтвердите согласие на обработку данных.';
  if (!course.branch) errors.branch = 'Выберите филиал.';
  if (Object.keys(errors).length) return { errors, text: '' };

  const greeting = cost
    ? 'Здравствуйте! Сколько стоит обучение на категорию B?'
    : 'Здравствуйте! Хочу записаться на обучение на категорию B.';
  const text = [
    greeting,
    `Филиал — ${course.branch.name}, ${course.branch.address}.`,
    `${course.vehicle}, теория ${course.theory.toLowerCase()}.`,
    `${course.tempo}, ${course.duration}.`,
    `Меня зовут ${name}. Мой телефон +7${match[1]}.`,
  ].join('\n');
  return { errors, text };
}

export function whatsAppIntent(branch, text) {
  const url = new URL(branch.whatsapp);
  url.searchParams.set('text', text);
  return url.href;
}

const options = ['gear', 'theory', 'tempo', 'branch'];

function copyOptions(source, target) {
  for (const key of options) target.elements[key].value = source.elements[key].value;
}

function readCourse(form) {
  return describeCourse(Object.fromEntries(options.map(key => [key, form.elements[key].value])));
}

export function initCourse() {
  const chooser = document.querySelector('#choose');
  const summary = document.querySelector('.summary');
  const dialog = document.querySelector('#enroll');
  const title = dialog.querySelector('#dialog-title');
  const request = dialog.querySelector('#request');
  const ready = dialog.querySelector('.ready');
  const draft = dialog.querySelector('#draft');
  const whatsapp = dialog.querySelector('.send-wa');
  const copy = dialog.querySelector('#clipboard');
  const copyLabel = copy.querySelector('span');
  const fields = {
    branch: request.elements.branch,
    student: request.elements.student,
    phone: request.elements.phone,
    consent: request.querySelector('input[type="checkbox"]'),
  };
  let cost = false;
  let recipient;

  function renderSummary() {
    const course = readCourse(chooser);
    summary.classList.toggle('is-auto', course.automatic);
    summary.querySelector('#transmission').textContent = course.vehicle;
    summary.querySelector('#course-description').textContent = course.description;
    summary.querySelector('#duration').textContent = course.duration;
    summary.querySelector('#theory').textContent = course.theory;
  }

  function showStep(text = '') {
    const preview = Boolean(text);
    request.hidden = preview;
    ready.hidden = !preview;
    title.textContent = preview ? 'Проверьте заявку' : cost ? 'Узнать стоимость' : 'Запись на обучение';
    draft.value = text;
    if (!preview) recipient = null;
    copyLabel.textContent = 'Скопировать текст';
    dialog.scrollTop = 0;
    if (dialog.open) title.focus({ preventScroll: true });
  }

  chooser.addEventListener('change', renderSummary);
  renderSummary();

  title.tabIndex = -1;
  copyLabel.setAttribute('aria-live', 'polite');
  for (const button of document.querySelectorAll('[data-sign], [data-cost], [data-branch]')) {
    button.addEventListener('click', () => {
      cost = button.hasAttribute('data-cost');
      if (button.hasAttribute('data-branch')) chooser.elements.branch.value = button.dataset.branch;
      copyOptions(chooser, request);
      showStep();
      dialog.showModal();
      dialog.scrollTop = 0;
    });
  }

  dialog.querySelector('.dismiss').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const { left, top, right, bottom } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
      dialog.close();
    }
  });
  dialog.addEventListener('close', () => {
    request.reset();
    for (const field of Object.values(fields)) field.setCustomValidity('');
    showStep();
  });
  dialog.querySelector('.edit').addEventListener('click', () => showStep());

  request.addEventListener('change', event => {
    if (!options.includes(event.target.name)) return;
    copyOptions(request, chooser);
    renderSummary();
  });
  request.noValidate = true;
  request.addEventListener('input', event => event.target.setCustomValidity(''));
  request.addEventListener('submit', event => {
    event.preventDefault();
    const course = readCourse(request);
    const { text, errors } = prepareRequest(course, {
      student: fields.student.value,
      phone: fields.phone.value,
      consent: fields.consent.checked,
    }, cost);
    for (const [key, field] of Object.entries(fields)) field.setCustomValidity(errors[key] || '');
    if (!request.reportValidity() || !text) return;
    recipient = course.branch;
    whatsapp.href = recipient.whatsapp;
    showStep(text);
  });

  copy.addEventListener('click', async () => {
    const text = draft.value;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      if (draft.value === text) copyLabel.textContent = 'Текст скопирован';
    } catch {
      if (draft.value !== text) return;
      draft.focus();
      draft.select();
      copyLabel.textContent = 'Скопируйте вручную';
    }
  });

  // Keep contact details out of the link until the visitor opens WhatsApp.
  whatsapp.addEventListener('click', event => {
    event.preventDefault();
    if (!event.isTrusted || !dialog.open || ready.hidden || !recipient || !draft.value) return;
    window.open(whatsAppIntent(recipient, draft.value), '_blank', 'noopener,noreferrer');
  });
}
