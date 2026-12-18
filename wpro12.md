# 第12回 SPA「やってみよう」

## 手順

掲示板のページを開き、ブラウザーの開発者ツールのコンソールで次の文を1行ずつ実行する。

```js
window.history.pushState(null, '最初のページ', '/bbs/get/1');
window.history.pushState(null, '2番目のページ', '/bbs/get/2');
window.history.pushState(null, '3番目のページ', '/bbs/get/3');
```

## 確認結果

検証用の掲示板ページに3つの文を個別に実行するボタンを置き、ブラウザーで確認した。

- 実行するたびに、アドレス欄が `/bbs/get/1` → `/bbs/get/2` → `/bbs/get/3` の順に変わった。
- 戻る操作を3回行うと、`/bbs/get/2` → `/bbs/get/1` → 最初に開いた `/public/rest.html` の順に戻った。
- `pushState` で同じページを表示したまま、URLとブラウザーの履歴を更新できた。
