import test from 'node:test';
import assert from 'node:assert/strict';
import { branches } from '../data.js';
import { describeCourse, prepareRequest, whatsAppIntent } from '../course.js';

const defaults = { gear: '0', theory: '0', tempo: '0', branch: '0' };
const contact = { student: 'Елена', phone: '+7 (900) 123-45-67', consent: true };
const course = describeCourse(defaults);

test('Сводка и заявка совпадают для всех вариантов курса и филиалов', () => {
  for (const [index, branch] of branches.entries()) {
    for (const gear of ['0', '1']) {
      for (const theory of ['0', '1']) {
        for (const tempo of ['0', '1']) {
          const selected = describeCourse({ gear, theory, tempo, branch: String(index) });
          assert.equal(selected.branch.whatsapp, branch.whatsapp);
          assert.equal(selected.automatic, gear === '1');
          assert.equal(selected.vehicle, gear === '1' ? 'LADA Granta · АКПП' : 'LADA Granta · МКПП');
          assert.match(selected.description, gear === '1' ? /Автомат/ : /сцеплением/);
          assert.equal(selected.theory, theory === '1' ? 'Онлайн' : 'В классе');
          assert.equal(selected.duration, tempo === '1' ? '6 недель' : '2,5–3 месяца');
          assert.equal(selected.tempo, tempo === '1' ? 'Ускоренный курс' : 'Обычный курс');
          const { text, errors } = prepareRequest(selected, contact);
          assert.deepEqual(errors, {});
          assert.ok(text.includes(branch.name + ', ' + branch.address));
          assert.ok(text.includes(selected.vehicle + ', теория ' + selected.theory.toLowerCase()));
          assert.ok(text.includes(selected.tempo + ', ' + selected.duration));
          assert.match(text, /записаться на обучение на категорию B/);
        }
      }
    }
  }
});

test('Запрос стоимости не выдаёт цену и не обещает запись', () => {
  const { text } = prepareRequest(course, contact, true);
  assert.match(text, /Сколько стоит обучение на категорию B\?/);
  assert.doesNotMatch(text, /запис|₽|руб|отправлен/i);
});

test('Номер приводится к формату +7, пробелы в имени убираются', () => {
  for (const phone of ['9001234567', '79001234567', '8 900 123 45 67', '+7 (900) 123‑45‑67']) {
    const { text } = prepareRequest(course, { ...contact, student: ' Анна-Мария   О’Нил ', phone });
    assert.ok(text.includes('Анна-Мария О’Нил'));
    assert.ok(text.includes('+79001234567'));
  }
});

test('Ошибочные поля блокируют подготовку сообщения без вывода контактов', () => {
  const cases = {
    student: ['', '   ', '123', '---', '<b>Анна</b>', 'Я'.repeat(61)],
    phone: ['', '123', '123456789012', '+79001234567abc', '8+9001234567', '+89001234567', '0000000000'],
    consent: [false, undefined],
  };
  for (const [field, values] of Object.entries(cases)) {
    for (const value of values) {
      const { errors, text } = prepareRequest(course, { ...contact, [field]: value });
      assert.deepEqual(Object.keys(errors), [field]);
      assert.equal(text, '');
    }
  }
});

test('Без выбранного филиала заявку нельзя адресовать другому филиалу', () => {
  const missing = describeCourse({ ...defaults, branch: '' });
  const { errors, text } = prepareRequest(missing, contact);
  assert.ok(errors.branch);
  assert.equal(text, '');
});

test('Редактирование заменяет имя, телефон и филиал в новом тексте', () => {
  const original = prepareRequest(course, contact);
  const other = describeCourse({ ...defaults, branch: '2' });
  const updated = prepareRequest(other, { ...contact, student: 'Мария', phone: '8001234567' });
  assert.notEqual(original.text, updated.text);
  assert.doesNotMatch(updated.text, /Елена|Красноярск|79001234567/);
  assert.match(updated.text, /Берёзовка/);
  assert.match(updated.text, /Мария/);
  assert.match(updated.text, /\+78001234567/);
});

test('WhatsApp получает текст выбранного филиала с сохранением переносов и знака +', () => {
  for (const [index, branch] of branches.entries()) {
    const selected = describeCourse({ ...defaults, branch: String(index) });
    const { text } = prepareRequest(selected, contact);
    const url = new URL(whatsAppIntent(selected.branch, text));
    assert.equal(url.origin + url.pathname, branch.whatsapp);
    assert.equal(url.searchParams.get('text'), text);
    assert.match(url.search, /%2B79001234567/);
    assert.match(url.search, /%0A/);
    assert.ok(!branch.whatsapp.includes('?'));
  }
});
