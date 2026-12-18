"use strict";

const systems = {
  assignments: {
    name: '大学課題管理システム',
    shortName: '大学課題管理',
    item: '課題',
    columns: ['title', 'subject', 'dueDate'],
    fields: [
      { key: 'title', label: '課題名', type: 'text', max: 80 },
      { key: 'subject', label: '科目', type: 'text', max: 80 },
      { key: 'dueDate', label: '提出期限', type: 'date' },
      { key: 'status', label: '提出状況', type: 'select', options: ['未提出', '提出済み'] },
      { key: 'memo', label: 'メモ', type: 'textarea', max: 500, optional: true },
    ],
    initial: [
      { title: '第13回の振り返り', subject: 'Webプログラミング', dueDate: '2026-12-22', status: '提出済み', memo: '講義ノートを見直した。' },
      { title: '最終レポート', subject: 'Webプログラミング', dueDate: '2026-12-26', status: '未提出', memo: '仕様書とプログラムを確認する。' },
    ],
  },
  workouts: {
    name: '筋トレ記録システム',
    shortName: '筋トレ記録',
    item: '筋トレ記録',
    columns: ['date', 'exercise'],
    fields: [
      { key: 'date', label: '実施日', type: 'date' },
      { key: 'exercise', label: '種目', type: 'text', max: 80 },
      { key: 'weight', label: '重量（kg）', type: 'number', min: 0, max: 999.9, step: 0.1 },
      { key: 'reps', label: '回数', type: 'number', min: 1, max: 999, step: 1 },
      { key: 'sets', label: 'セット数', type: 'number', min: 1, max: 999, step: 1 },
    ],
    initial: [
      { date: '2026-12-16', exercise: 'スクワット', weight: 30, reps: 10, sets: 3 },
      { date: '2026-12-18', exercise: 'ダンベルプレス', weight: 12.5, reps: 10, sets: 3 },
    ],
  },
  expenses: {
    name: '家計簿管理システム',
    shortName: '家計簿管理',
    item: '家計簿の記録',
    columns: ['date', 'item', 'amount'],
    fields: [
      { key: 'date', label: '日付', type: 'date' },
      { key: 'item', label: '項目', type: 'text', max: 80 },
      { key: 'type', label: '区分', type: 'select', options: ['支出', '収入'] },
      { key: 'amount', label: '金額（円）', type: 'number', min: 1, max: 999999999, step: 1 },
      { key: 'memo', label: 'メモ', type: 'textarea', max: 500, optional: true },
    ],
    initial: [
      { date: '2026-12-16', item: '昼食', type: '支出', amount: 650, memo: '' },
      { date: '2026-12-18', item: 'アルバイト代', type: '収入', amount: 18000, memo: '' },
    ],
  },
};

if (typeof module !== 'undefined') module.exports = systems;
