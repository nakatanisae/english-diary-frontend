# 英語ダイアリー（React 版フロントエンド）

> English version: [README.md](./README.md)

**英語日記 → AI 添削 → フレーズ保存 → 忘却曲線に沿った復習**を1つのアプリで回せる、英語ライティング学習アプリのフロントエンドです。
日本にいるときにブートキャンプの卒業制作として Rails で作った「英語ダイアリー」（[nakatanisae/final_project](https://github.com/nakatanisae/final_project)）を、今回の課題に合わせて React で作り直しました。Rails は JSON API として使っています。

## デモ

🔗 **アプリ URL**：https://english-diary-frontend.vercel.app

> ※ API（Rails）を無料プランで公開しているため、しばらく使われていないと、最初のログインに30秒〜1分ほどかかる場合があります。

### テスト用アカウント

| 項目 | 内容 |
| --- | --- |
| メールアドレス | test@example.com |
| パスワード | test12345678 |

---

## 何をするアプリか

日本語と英語が混ざった日記を AI に添削してもらい、添削で提案された表現を保存して、少しずつ間隔を空けながら復習するアプリです。

| 機能 | 内容 |
| --- | --- |
| ログイン | メールアドレスとパスワードでログインします。再読み込みしても、ログインしたままです |
| AI 日記添削 | 日本語と英語が混ざった日記を、Gemini API が自然な英語に添削し、日本語でフィードバックを返します |
| フレーズの保存 | AI が提案する「覚えたいフレーズ」から、3つまで選んで保存できます |
| 今日の復習 | 復習日が来たフレーズを一覧で表示します。Correct / Incorrect を記録すると、次の復習日が自動で変わります |
| 復習フレーズで作文 | 今日の復習フレーズを使って文章を書くと、AI が添削し、フレーズを自然に使えているかを教えてくれます |

### 学習の流れ

```mermaid
flowchart LR
    A[英語日記を書く<br>日英混在OK] --> B[Gemini APIで添削<br>＋フレーズ提案]
    B --> C[フレーズを保存<br>最大3つ]
    C --> D[復習日に表示]
    D -->|正解| E[間隔を延ばす]
    D -->|不正解| F[間隔を縮める]
    E --> D
    F --> D
```

復習の間隔は、段階に応じて 1日 → 3日 → 7日 → 14日 → 30日 と延びます。正解で段階が1つ上がり、不正解で1つ下がります。

## このプロジェクトを選んだ理由

### アプリを作った理由

私は英語の表現の幅を広げるために、英語日記を Gemini に添削してもらい、学んだフレーズをノートに書き写して復習していました。この方法には、次の2つの不便がありました。

- 添削・記録・復習のたびに、Gemini・ノート・カレンダーを行き来する手間がかかる
- 復習のタイミングを自分で管理しなければならず、続かない

**学習の流れを1か所にまとめ、復習の管理をアプリに任せれば、忙しくても続けられる**と考えて、このアプリを作りました。

### React で作り直した理由

Rails で最初に作ったとき、React は市場価値が高く挑戦したい技術でした。ただ、Rails を API にして React と組み合わせると、認証などの開発が難しくなり、ブートキャンプの卒業に間に合わないおそれがありました。そこで、まずは Rails（Hotwire）でアプリの価値を確かめ、そのあとに React に置き換える計画にしていました。

今回、その計画の第一歩として、フロントエンドを React（TypeScript）で作り直しました。バックエンドを別のリポジトリに分けたのは、今後バックエンドを Node.js に置き換えるときに、フロントエンドをそのまま使えるようにするためです。

## 構成

```mermaid
flowchart LR
    R[React<br>Vercel] -->|JSON API<br>Bearer トークン| A[Rails API<br>Render]
    A --> D[(PostgreSQL<br>Supabase)]
    A --> G[Gemini API]
```

| 分類 | 技術 |
| --- | --- |
| フロントエンド | React 19 / TypeScript / Vite |
| バックエンド（API） | Ruby on Rails 8.1（[final_project](https://github.com/nakatanisae/final_project)） |
| データベース | PostgreSQL（Supabase） |
| 外部 API | Gemini API |
| デプロイ | Vercel（フロントエンド）/ Render（API） |

## 工夫した点

### 1. トークンによるログイン

Rails 標準の `generates_token_for` でトークンを発行し、React は `Authorization: Bearer <token>` を付けて API を呼びます（有効期限は2週間。パスワードを変えると無効になります）。トークンとユーザー情報は localStorage に保存し、再読み込みしてもログインしたままにしています。API が 401 を返したとき（トークンの期限切れなど）は、自動でログアウトしてログイン画面に戻ります。

### 2. API の呼び出しを1か所にまとめる

API とのやり取りは `src/api.ts` にまとめました。トークンを付ける・`res.ok` を確かめる・JSON に変換する、という共通の手順は `authFetch` という1つの関数にして、書き忘れが起きないようにしています。返ってくるデータには TypeScript の型を付けて、打ち間違いをエディタで見つけられるようにしました。

### 3. AI 添削に失敗したときの表示

AI 添削に失敗しても、日記は保存されます。そのときは API が `correction_failed: true` を返すので、画面では「保存はできたが、添削に失敗した」と表示します。

開発中、Gemini のモデルが混雑していて、30秒以上待ったうえで添削に失敗する状態が続きました。複数のモデルの応答時間を比べ、1秒ほどで返ってくる軽量版のモデルに変えて、待つ時間にも上限（30秒）を付けました。

### 4. API のテスト

React から使う API（ログイン・日記・フレーズ・復習）には、Rails 側で RSpec のリクエストスペックを書き、401・422・404・成功の場合を確かめています。プルリクエストを作るたびに、GitHub Actions で RuboCop と RSpec が実行されます。

## ローカルでの起動方法

Node.js が必要です。API として、[final_project](https://github.com/nakatanisae/final_project) を `http://localhost:3000` で起動しておいてください。

```bash
git clone https://github.com/nakatanisae/english-diary-frontend.git
cd english-diary-frontend
npm install
echo "VITE_API_URL=http://localhost:3000" > .env.local
npm run dev
```

http://localhost:5173 を開いてください。Rails 側の CORS は、初期設定ではポート 5173 からのアクセスだけを許可しているため、このポートで起動してください。

## 今後の予定

- **見た目を整える**：今は機能を優先していて、スタイルはほとんど付けていません
- **Rails 版にある機能の移行**：復習カレンダー、フレーズと日記の一覧
- **バックエンドを Node.js に置き換える**
- **トークンの保存場所の見直し**：localStorage は JavaScript から読めるため、XSS の弱点があるとトークンを盗まれるおそれがあります。HttpOnly Cookie を使う方法を検討します
