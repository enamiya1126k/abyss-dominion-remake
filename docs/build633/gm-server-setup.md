# Build633 GM preview — 運営PCでの起動手順
対象：既存のオンラインサーバー（Windows、Node.js、固定ngrok URL）。通常の04_START_ONLINE.batは変更していない。

1. 既存のオンラインサーバーとngrokを停止する。接続中プレイヤーがいないことを確認し、既存のonline-serverフォルダをバックアップする。
2. サーバー差分の server.js、src/ChapterThreeGm633.js、06_START_GM_ONLINE.bat、06_START_GM_ONLINE.ps1 を既存のonline-serverに同じ相対パスで入れる。data、node_modules、fixed-tunnel-domain.txt、既存設定は上書きしない。別の版のserver.jsを使っている場合は差分を確認する。
3. 06_START_GM_ONLINE.batをダブルクリック。コード欄でEnterを押すと32バイトの暗号学的乱数による43文字のコードを生成する。任意の一時コード（英数字・ハイフン・アンダースコア32〜128文字）を入力することもできる。表示されるコードは運営本人だけで管理する。
4. 通常の04_START_ONLINE.batが続けて起動し、サーバーへ環境変数が継承される。サーバーとngrokの両方が起動した後、ゲームを開き直す。Build633 / v3.1.312を確認し、第二章完結済みセーブで「ダンジョン → 第三章 → GM認証・隔離模擬戦」へ。
5. 終了時はサーバープロセスを停止する。次回コードを自動生成すればローテーションできる。通常の04_START_ONLINE.batで起動する場合、環境変数が未設定ならGM認証は無効。

秘密コードはクライアント・リポジトリ・URL・永続設定へ保存しない。認証と5分有効・一度限りのランダムな許可で起動する。認証は毎分10回まで。HTTPSのゲームOriginのみ許可する。追加許可OriginはCHAPTER_THREE_GM_ORIGINSにカンマ区切りで設定（ワイルドカード不可）。テスト戦闘は既存のスライムと既存UIを使い、報酬や進行は本編に反映しない。運営PCの実サーバーとiPhone SafariはこのリポジトリのCIでは検証していない。
