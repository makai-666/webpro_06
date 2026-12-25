"use strict";

const express = require('express');
const path = require('node:path');
const systems = require('./systems');
const app = express();
const port = process.env.PORT || 8081;

app.enable('case sensitive routing');
app.use('/api', express.json({ limit: '16kb' }));
app.get('/', (req, res) => res.redirect('/assignments'));
for (const file of ['systems.js', 'client.js', 'style.css']) {
  app.get(`/assets/${file}`, (req, res) => res.sendFile(path.join(__dirname, file)));
}

function hasValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

function validate(fields, body) {
  const record = {};
  const errors = [];
  for (const { key, label, type, optional, min, max, step, options } of fields) {
    const input = body?.[key];
    const value = typeof input === 'string' ? input.trim() : '';
    if (type === 'number') {
      if (!Number.isFinite(input) || input < min || input > max || Math.abs(input / step - Math.round(input / step)) > 1e-8) {
        errors.push(`${label}は${min}以上${max}以下で、${step}刻みの数値を入力してください。`);
      }
      record[key] = input;
    } else if (type === 'date' && !hasValidDate(value)) {
      errors.push(`${label}に正しい日付を入力してください。`);
    } else if (type === 'select' && !options.includes(value)) {
      errors.push(`${label}を選択してください。`);
    } else if (input !== undefined && typeof input !== 'string') {
      errors.push(`${label}は文字列で入力してください。`);
    } else if ((!optional && !value) || (max && value.length > max)) {
      errors.push(`${label}は${optional ? '' : '1文字以上、'}${max}文字以内で入力してください。`);
    } else {
      record[key] = value;
    }
  }
  return { record, errors };
}

for (const [resource, system] of Object.entries(systems)) {
  const page = `/${resource}`;
  const api = `/api/${resource}`;
  const records = system.initial.map((record, index) => ({ id: index + 1, ...record }));
  let nextId = records.length + 1;

  app.get([page, `${page}/new`, `${page}/:id`, `${page}/:id/edit`, `${page}/:id/delete`], (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
  });

  app.param(`${resource}Id`, (req, res, next, id) => {
    const index = records.findIndex((record) => String(record.id) === id);
    if (index === -1) return res.status(404).json({ errors: ['対象の記録が見つかりません。'] });
    req.recordIndex = index;
    next();
  });

  const detail = `${api}/:${resource}Id`;
  app.get(api, (req, res) => res.json(records));
  app.get(detail, (req, res) => res.json(records[req.recordIndex]));

  app.post(api, (req, res) => {
    const { record, errors } = validate(system.fields, req.body);
    if (errors.length) return res.status(400).json({ errors });
    const created = { id: nextId++, ...record };
    records.push(created);
    res.location(`${api}/${created.id}`).status(201).json(created);
  });

  app.put(detail, (req, res) => {
    const { record, errors } = validate(system.fields, req.body);
    if (errors.length) return res.status(400).json({ errors });
    const updated = { id: records[req.recordIndex].id, ...record };
    records[req.recordIndex] = updated;
    res.json(updated);
  });

  app.delete(detail, (req, res) => {
    records.splice(req.recordIndex, 1);
    res.status(204).end();
  });
}

app.use('/api', (req, res) => res.status(404).json({ errors: ['指定された操作が見つかりません。'] }));
app.use('/api', (error, req, res, next) => {
  if (error.type === 'entity.too.large') return res.status(413).json({ errors: ['入力データが大きすぎます。'] });
  if (error.type === 'entity.parse.failed') return res.status(400).json({ errors: ['JSONの形式が正しくありません。'] });
  next(error);
});

app.listen(Number(port), 'localhost');
