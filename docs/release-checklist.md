# 正式リリース判定表 — つくもがみ探検隊
対象: v1.0.0-rc.23 / Phase 12D-E

実際に確認した結果だけを記録する。CIのブラウザは物理端末と区別し、公開URLの疎通だけでアプリ動作を合格としない。

## 自動検証
| 項目 | 合格条件 | 状態 |
| --- | --- | --- |
| Chromium | 既存の全機能、105 WebP、オフライン、記録保持、PWA更新、印刷 | CI成功 |
| WebKit | モバイル幅、探索・比較・図鑑・拡大・ルビ・バックアップ・全画像・PWAオフライン | CI成功 |
| Firefox | タブレット幅で同等の基本操作・オフライン検証 | CI成功 |
| 狭い画面 | 320pxで図鑑と拡大表示がはみ出さない | 3ブラウザでCI成功 |

根拠: [CI 47972658778](https://github.com/Kou-no1/tsukumogami-tankentai/actions/runs/47972658778) / commit `6b20229a420f551788bce9674264a0da1d1e978b`（本体rc.23）。

## 教材の最終確認
- [ ] 通常24種類、レア3種類、道具の使い方・現代との比較を教員が確認。
- [ ] 画像を創作・学習用のイメージとして扱う。黒電話は実物の単体画像が未採用。ダイヤルの学習用模型と文化遺産オンラインの実物資料リンクを使用し、妖怪絵を正確な構造図と混同させない。
- [ ] 火、熱、農具などを実際に使う際の安全に配慮する。

## 物理端末チェック
iPhone/iPad Safari、Android Chrome、学校のChromebookそれぞれで記録する。テスト用記録を使い、児童の実データを消さない。
- [ ] タイトル、探索2手がかり、推理・使い方、発見演出。
- [ ] 図鑑絞り込み・前後移動・拡大、タップ領域、画面縦横、文字。
- [ ] 明るさ、ふりがな、動き軽減、任意の効果音。
- [ ] ホーム画面追加、105枚のオフライン準備、機内モードで再起動。
- [ ] 記録JSONの書き出し・読み込み、更新後の記録と画像引き継ぎ。
- [ ] 修了証の印刷・PDF保存（端末の機能がある場合）。

## 公開環境
- [公開先CI 47973763179](https://github.com/Kou-no1/tsukumogami-tankentai/actions/runs/47973763179): 標準GitHub Pages URLからhttp://manabitane.jpへの転送により不合格。本体配信・PWA検証には未到達。
- 親サイト [CNAME](https://github.com/Kou-no1/kou-no1.github.io/blob/main/CNAME) はmanabitane.jp。直接HTTPSの候補: https://manabitane.jp/tsukumogami-tankentai/ （実動作未確認）。
- 正規HTTPS・旧URL・HTTP入口を個別確認するよう公開先CIを修正。HTTPS降格を拒否し、安全な正規経路があれば全ファイルとPWAを検証する。新CI結果待ち。ドメイン、DNS、Pagesの設定は変更しない。
- [ ] 親サイトの Settings → Pages → Enforce HTTPS が有効であること、証明書が有効であること、正規URLへの転送経路を確認する。
- [ ] 公開URL、HTTPS、アプリのサブパス、Service Workerのスコープ。
- [ ] index.html、sw.js、manifest.webmanifest、assets/manifest.json、全素材のHTTP配信とMIME。
- [ ] 新規プロファイルと旧版キャッシュのあるプロファイルの双方で最新版表示・更新・オフライン復帰。
- [ ] GitHub Pages等の実際の公開先を確認し、テスト済みコミットをリリース対象にする。
- [ ] 別アプリのキャッシュ・学習記録を変更しない。

公開環境、物理端末、黒電話単体の正式絵は現時点では未確認または未完了。正式版の宣言前に残課題の扱いを確定する。
