"use strict";

const main = document.querySelector('#content');
const navigation = document.querySelector('#system-navigation');
let currentPage = 0;

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function link(text, href, className) {
  const anchor = element('a', text, className);
  anchor.href = href;
  return anchor;
}

async function request(url, method = 'GET', data) {
  const options = { method };
  if (data !== undefined) {
    options.headers = { 'Content-Type': 'application/json' };
    options.body = JSON.stringify(data);
  }

  let response;
  try {
    response = await fetch(url, options);
  } catch {
    throw new Error('サーバーに接続できません。起動状態を確認してから、もう一度お試しください。');
  }
  if (response.status === 204) return;
  const result = await response.json();
  if (!response.ok) throw new Error(result.errors.join('\n'));
  return result;
}

function displayValue(value) {
  if (typeof value === 'number') return value.toLocaleString('ja-JP');
  return value || '—';
}

function details(system, record) {
  const fieldList = element('dl', undefined, 'fields');
  for (const field of system.fields) {
    fieldList.append(element('dt', field.label), element('dd', displayValue(record[field.key])));
  }
  return fieldList;
}

function renderList(system, records, base) {
  if (!records.length) return element('p', '記録がありません。新規登録から追加できます。', 'empty');

  const table = element('table');
  const labels = Object.fromEntries(system.fields.map((field) => [field.key, field.label]));
  const header = table.createTHead().insertRow();
  for (const key of [...system.columns, 'detail']) {
    const heading = element('th', labels[key] ?? '操作');
    heading.scope = 'col';
    header.append(heading);
  }
  const body = table.createTBody();
  for (const record of records) {
    const row = body.insertRow();
    for (const key of system.columns) row.insertCell().textContent = displayValue(record[key]);
    const detailLink = link('詳細', `${base}/${record.id}`, 'detail-link');
    const name = record.title ?? record.exercise ?? record.item;
    detailLink.setAttribute('aria-label', `${name}の詳細`);
    row.insertCell().append(detailLink);
  }
  const scroll = element('div', undefined, 'table-wrap');
  scroll.append(table);
  return scroll;
}

function fieldInput(field, value) {
  let input;
  if (field.type === 'select') {
    input = element('select');
    for (const choice of field.options) input.append(new Option(choice, choice));
  } else if (field.type === 'textarea') {
    input = element('textarea');
    input.rows = 4;
  } else {
    input = element('input');
    input.type = field.type;
  }
  input.id = field.key;
  input.name = field.key;
  input.required = !field.optional;
  if (field.type === 'text' || field.type === 'textarea') input.maxLength = field.max;
  if (field.type === 'number') {
    input.min = field.min;
    input.max = field.max;
    input.step = field.step;
  }
  if (field.type === 'date') {
    input.min = '0001-01-01';
    input.max = '9999-12-31';
  }
  input.value = value ?? field.options?.[0] ?? '';
  return input;
}

function renderForm(system, record, backTo, api) {
  const form = element('form', undefined, 'form');
  for (const field of system.fields) {
    const group = element('div', undefined, 'form-row');
    const label = element('label', field.label + (field.optional ? '（任意）' : ''));
    label.htmlFor = field.key;
    group.append(label, fieldInput(field, record?.[field.key]));
    form.append(group);
  }
  const controls = element('div', undefined, 'actions');
  const submit = element('button', record ? '更新する' : '登録する', 'button primary');
  submit.type = 'submit';
  const error = element('p', undefined, 'message');
  error.setAttribute('role', 'alert');
  controls.append(submit, link('キャンセル', backTo, 'button'));
  form.append(error, controls);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    submit.disabled = true;
    error.textContent = '';
    const data = {};
    for (const field of system.fields) {
      const input = form.elements.namedItem(field.key);
      data[field.key] = field.type === 'number' ? input.valueAsNumber : input.value;
    }
    try {
      await request(api, record ? 'PUT' : 'POST', data);
      if (form.isConnected) navigate(backTo);
    } catch (failure) {
      error.textContent = failure.message;
      submit.disabled = false;
    }
  });
  return form;
}

function renderDelete(system, record, base, api) {
  const confirmation = element('div');
  const controls = element('div', undefined, 'actions');
  const button = element('button', '削除する', 'button danger');
  const error = element('p', undefined, 'message');
  error.setAttribute('role', 'alert');
  controls.append(button, link('キャンセル', `${base}/${record.id}`, 'button'));
  confirmation.append(element('p', `この${system.item}を削除しますか？`), details(system, record), error, controls);
  button.addEventListener('click', async () => {
    button.disabled = true;
    error.textContent = '';
    try {
      await request(api, 'DELETE');
      if (confirmation.isConnected) navigate(base);
    } catch (failure) {
      error.textContent = failure.message;
      button.disabled = false;
    }
  });
  return confirmation;
}

async function render() {
  const page = ++currentPage;
  const [resource, id, action] = location.pathname.split('/').filter(Boolean);
  const system = systems[resource];
  const base = `/${resource}`;
  const isList = !id;
  const isNew = id === 'new';
  const title = isList ? '一覧' : isNew ? '新規登録' : action === 'edit' ? '編集' : action === 'delete' ? '削除の確認' : '詳細';
  document.title = `${title} | ${system.name}`;
  navigation.replaceChildren(...Object.entries(systems).map(([key, other]) => {
    const entry = link(other.shortName, `/${key}`);
    if (key === resource) entry.setAttribute('aria-current', 'true');
    return entry;
  }));

  const heading = element('div', undefined, 'heading');
  heading.append(element('h1', system.name));
  if (!isList) heading.append(link('一覧へ戻る', base, 'back-link'));
  const card = element('section', undefined, 'card');
  const bar = element('div', undefined, 'section-heading');
  bar.append(element('h2', title));
  if (isList) bar.append(link('新規登録', `${base}/new`, 'button primary'));
  card.append(bar);
  main.replaceChildren(heading, card);

  const api = `/api${base}`;
  if (isNew) {
    card.append(renderForm(system, null, base, api));
    return;
  }

  try {
    const data = await request(isList ? api : `${api}/${encodeURIComponent(id)}`);
    if (page !== currentPage) return;
    if (isList) {
      card.append(renderList(system, data, base));
    } else if (action === 'edit') {
      card.append(renderForm(system, data, `${base}/${id}`, `${api}/${id}`));
    } else if (action === 'delete') {
      card.append(renderDelete(system, data, base, `${api}/${id}`));
    } else {
      const controls = element('div', undefined, 'actions');
      controls.append(link('編集', `${base}/${id}/edit`, 'button primary'), link('削除', `${base}/${id}/delete`, 'button danger-link'));
      card.append(details(system, data), controls);
    }
  } catch (failure) {
    if (page === currentPage) card.append(element('p', failure.message, 'message'));
  }
}

function navigate(path) {
  if (location.pathname !== path) history.pushState(null, '', path);
  window.scrollTo(0, 0);
  render();
}

document.addEventListener('click', (event) => {
  const anchor = event.target.closest('a');
  if (!anchor || anchor.origin !== location.origin || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  navigate(anchor.pathname);
});
window.addEventListener('popstate', render);
render();
