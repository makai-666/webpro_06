# 管理者向け仕様書

[GitHubリポジトリ](https://github.com/makai-666/webpro_06/tree/main/final-report) ／ [仕様書一覧](spec.md)

## 起動と終了

Node.jsとnpmを用意し、GitHubのリポジトリを取得する。動作確認時のNode.jsは26.9.0。

```sh
git clone https://github.com/makai-666/webpro_06.git
cd webpro_06
npm install
node final-report/app.js
```

ブラウザーで `http://localhost:8081/` を開く。3つのシステムは同じサーバーで動く。終了するには、起動したターミナルで `Ctrl+C` を押す。

起動直後に各システムの一覧に2件ずつ表示されることを確認する。

| システム | URL |
| --- | --- |
| 大学課題管理 | `http://localhost:8081/assignments` |
| 筋トレ記録 | `http://localhost:8081/workouts` |
| 家計簿管理 | `http://localhost:8081/expenses` |

## 起動できない場合

| 表示や症状 | 確認すること |
| --- | --- |
| `Cannot find module 'express'` | リポジトリのルートで `npm install` を実行する。 |
| `EADDRINUSE` | 8081番ポートが使用中。別のポートで起動するには `PORT=8082 node final-report/app.js` を実行し、`http://localhost:8082/` を開く。 |
| ブラウザーからつながらない | サーバーを起動したターミナルと、アドレス欄のポート番号を確認する。 |

## 動作環境と制約

データはサーバー内の配列に保持する。ブラウザーを再読み込みしても同じサーバーが動いていれば記録は表示される。サーバーを終了すると変更が消え、次の起動時に各システムに2件のサンプルが入る。

サーバーは `localhost` で待ち受ける。起動したコンピューターのブラウザーで使用する。
