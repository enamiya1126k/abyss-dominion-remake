# ABYSS DOMINION 開発引き継ぎ

更新: 2026-12-11（JST）

## 最初に確認すること
- Repository: enamiya1126k/abyss-dominion-remake
- main HEAD と最新 Pages 実行結果を確認し、公開バージョンを判定する。
- 最新の開発ブランチとPRを検索する。既存の変更を上書き・再作成しない。
- `AGENTS.md` のオーナー指定を必ず守る。

## 現在の確認済み状態
- Build667 / 3.1.339: PR #49 統合、Pages 再実行成功（run 48759091002、初回 syncing_files タイムアウト）。民家・宿屋・樹木・噴水の4素材、8×8タイルの地面キャッシュを実装。ユーザーのスクショで生成素材の反映を確認。
- Build668 / 3.1.340: PR #50 の regression / browser 成功、main へ統合済み (02fd45222278d539204b43d2abbc8f5099b24956)。武器屋・防具屋・アクセ屋・教会・図書館・酒場の6素材（合計30,302バイト）。建物の四角い土台を芝生へ変更、接地影を追加。公開配信 run 48797721296 は初回 syncing_files タイムアウトで失敗、失敗ジョブ再実行を指示済み。最新状態は必ず再取得する。
- Build669 / 3.1.341: branch build669-aurecia-interiors。芝生・石畳・木床とベッド・本棚・机・カウンター・祭壇・木箱の9素材を240×80のWebPアトラス3点（合計20,008バイト）に加工しGitHubへ登録。全素材のGit blob SHA照合済み。CityArt650.jsへ描画接続、非同期読み込み完了時の地面キャッシュ無効化、家具の配置、フォールバック、回帰/ブラウザテスト、バージョン同期を実装。テストと本番統合・公開は未確認。最新のPRとActionsを確認する。

## 関連コード
`src/chapterThree/CityArt650.js`: 生成画像描画と背景キャッシュ。
`src/chapterThree/CityField649.js`: GM都市の描画・操作。
`src/chapterThree/CityWorld649.js`: 衝突、入口、NPC、探索データ。画像変更では原則不変。
`tests/build650-city-detail.test.mjs` と `tools/build655/browser-city.mjs`: 回帰/ブラウザ検証。
`index.html`、`src/core/config.js`、`src/worldRaid/OfflineReadiness621.js`、`src/worldRaid/WorldRaidOfflineCache430.js`、最新オフラインSWと素材一覧: バージョン同期。
`.github/workflows/build655-gm.yml`: 自動検証。新しい画像フォルダは sparse checkout に追加する。

## 未完了
1. Build669の自動テストを確認し、本番統合・公開。
2. 残りの施設外装、街灯・花壇・露店・小物、専用NPCの生成画像化。
3. 内装の専用什器と壁・絨毯、味方キャラとNPCのサイズ比の調整（第3章限定）。
4. 公開容量の安定化。Build667のPages圧縮artifact約954MB。assets合計約949MB、モンスターPNG約437MB、UI約104MB。不要素材の使用調査と安全な圧縮を別変更として検証する。削除やリネームは参照と回帰試験を確認してから。

## オーナーの希望
細かい工程一覧の再提案より、一度の作業で実際にできる範囲をまとめて進める。GitHubで直接作業し、実装・テスト・統合・公開の完了状況を分けて報告する。PC操作を前提にしない。引き継ぎのたびに本ファイルを更新し、必要な場合は開発ブランチの最新ファイルを参照する。
