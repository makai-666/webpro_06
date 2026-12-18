# 第13回 Pub/Sub

## MQTTブローカーとクライアント（資料12〜14ページ）

このリポジトリのルートで、AedesとMQTTクライアントをインストールし、ブローカーを起動する。資料の `require('aedes')()` で起動できるバージョンとして、Aedes 0.51.3を使用した。

```sh
npm install --no-save --package-lock=false aedes@0.51.3 mqtt
node mqtt_broker.js
```

別々のターミナル2つで `chan0` を購読し、さらに別のターミナルからメッセージを送信する。

```sh
npx mqtt sub -t chan0 -h localhost -v
npx mqtt pub -t chan0 -h localhost -m 'メッセージ'
```

購読した両方のターミナルに `chan0 メッセージ` と表示された。

## WebSocketによるPub/Sub（資料17〜20ページ）

資料の [node-animal](https://github.com/sudahiroshi/node-animal) を別のフォルダーに取得し、`npm install` と `npm start` を実行する。`http://localhost:3000/` を2つのタブで開き、入力欄から次のコマンドを送る。

```text
panda move 200 300
panda size 15
```

最初のコマンドで両方のタブのパンダが座標 `(200, 300)` に移動した。次のコマンドで両方のタブでパンダの幅が `15px` になった。確認後、`node-animal` を停止してポート3000を空けた。

## MQTTとSocket.IOのブリッジ（資料24〜25ページ）

資料の [mqtt-socketio-bridge](https://github.com/mcqn/mqtt-socketio-bridge) を別のフォルダーに取得し、`npm install` を実行する。MQTTブローカーが起動している状態で、ブリッジを起動する。

```sh
MQTT_BROKER=mqtt://localhost node index.js
```

`http://localhost:3000/` を2つのタブで開き、どちらも **Subscribe** の **Topic** に `chan0` を入力して購読する。

- 一方のタブの **Publish** から送信すると、両方のタブに `[chan0] ブラウザーから送信` と表示された。
- MQTTクライアントの `pub` コマンドから同じトピックに送信すると、両方のタブに `[chan0] ターミナルから送信` と表示された。

検証時はブローカーと2つのサンプルを `localhost` で待ち受ける設定にした。
