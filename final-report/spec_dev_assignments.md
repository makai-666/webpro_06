# 開発者向け仕様書（大学課題管理システム）

[GitHubリポジトリ](https://github.com/makai-666/webpro_06/tree/main/final-report) ／ [仕様書一覧](spec.md)

## 概要

ブラウザーの一覧は `/assignments`。REST APIは `/api/assignments`。一覧には課題名、科目、提出期限を表示し、詳細には提出状況とメモも表示する。

起動方法は[管理者向け仕様書](spec_admin.md#起動と終了)を参照する。

## データ構造

| キー | 型 | 内容・制約 |
| --- | --- | --- |
| `id` | 整数 | サーバーが付ける課題ID |
| `title` | 文字列 | 課題名。1〜80文字 |
| `subject` | 文字列 | 科目。1〜80文字 |
| `dueDate` | 文字列 | 提出期限。`YYYY-MM-DD` |
| `status` | 文字列 | `未提出` または `提出済み`。画面の初期選択は `未提出` |
| `memo` | 文字列 | メモ。任意、500文字以内 |

## ページ構成と遷移

`:id` は記録のID。画面のURLを直接開いた場合は、サーバーがHTMLを返し、ブラウザーが必要なデータをAPIから取得する。同じ画面内でリンクを操作する場合は `history.pushState` でURLを切り替える。

| 画面 | URL | リンクやボタン |
| --- | --- | --- |
| 一覧 | `/assignments` | 「新規登録」「詳細」 |
| 新規登録 | `/assignments/new` | 「登録する」「キャンセル」 |
| 詳細 | `/assignments/:id` | 「編集」「削除」「一覧へ戻る」 |
| 編集 | `/assignments/:id/edit` | 「更新する」「キャンセル」 |
| 削除の確認 | `/assignments/:id/delete` | 「削除する」「キャンセル」 |

```mermaid
flowchart LR
    List[一覧] -->|新規登録| New[新規登録]
    New -->|登録またはキャンセル| List
    List -->|詳細| Detail[詳細]
    Detail -->|一覧へ戻る| List
    Detail -->|編集| Edit[編集]
    Edit -->|更新またはキャンセル| Detail
    Detail -->|削除| Remove[削除の確認]
    Remove -->|削除する| List
    Remove -->|キャンセル| Detail
```

## REST API

各システムで独立した配列で記録を管理する。IDは配列内の位置と独立し、削除後も同じサーバー稼働中は再利用しない。`POST` と `PUT` の本文は `application/json` で、データ構造の表にある `id` を除く項目を送る。任意のメモを省略すると空文字列として保存する。

| HTTPメソッド | リソース | 処理と応答 |
| --- | --- | --- |
| `GET` | `/api/assignments` | 登録順の配列を `200 OK` で返す。0件なら `[]`。 |
| `GET` | `/api/assignments/:id` | 対象の1件を `200 OK` で返す。 |
| `POST` | `/api/assignments` | 入力を検証し、新しいIDを付けて配列の末尾に追加する。追加した1件を `201 Created` で返す。`Location` は詳細APIのURL。 |
| `PUT` | `/api/assignments/:id` | 入力を検証し、IDを保ったまま対象の内容を置き換える。更新した1件を `200 OK` で返す。 |
| `DELETE` | `/api/assignments/:id` | 対象を配列から削除する。成功時は `204 No Content`。 |

存在しないIDには `404` を返す。必須項目、日付、選択肢、数値の範囲などが不正なときは `400` を返し、配列を更新しない。エラーの本文は `errors` をキーとするメッセージ配列で、画面の登録・更新フォームは入力内容を残したままエラーを表示する。

## ファイルの役割と動作確認

| ファイル | 役割 |
| --- | --- |
| [app.js](app.js) | Expressによる画面の配信、入力検証、REST API、配列の管理 |
| [systems.js](systems.js) | 各システムの項目、一覧に表示する項目、初期データ |
| [index.html](index.html) | 全画面で共通のHTML |
| [client.js](client.js) | 画面表示、フォーム、`fetch` によるAPI呼び出し、画面遷移 |
| [style.css](style.css) | 画面のレイアウトと表示スタイル |

3つすべてで、ブラウザーから一覧・詳細・登録・編集・削除を確認した。APIに存在しない日付を送ると `400` になり、削除したIDにアクセスすると `404` になることも確認した。

リポジトリから取得したばかりの環境で `npm install` と `node final-report/app.js` を実行し、3つのシステムの各画面へのアクセスとREST APIの動作を再確認した。不正な型の値や存在しない日付が送られても、登録済みデータが変化しないことを確認した。

## 使用した技術と採用理由

- Node.jsとExpressでHTTPリクエストを受け取り、第10回のREST APIと同様にHTTPメソッドごとに処理を分けた。
- データはJavaScriptの配列とオブジェクトで管理した。3つのシステムで同じ処理を使えるため、項目を `systems.js` にまとめた。
- ブラウザー標準の `fetch` はHTTPリクエストを送信し、応答を取得するための機能である。追加ライブラリを導入せず、REST APIを呼び出せるため使用した。
- `document.createElement` と `textContent` はHTML要素を作り表示内容を設定する機能である。各システムの項目に応じて、一覧やフォームの表示を共通化するために使用した。
- 第12回の `history.pushState` と `popstate` はURLとブラウザーの履歴を管理する機能である。画面のURLを保ち、ブラウザーの戻る操作にも対応するために使用した。
