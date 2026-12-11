# 正式リリース判定表 — つくもがみ探検隊
対象: 開発候補 v1.0.0-rc.36 / Phase 13L（本番はrc.24のまま）

実際に確認した結果だけを記録する。CIのブラウザは物理端末と区別し、公開URLの疎通だけでアプリ動作を合格としない。

## 開発候補のQA（本番とは別）
- rc.30: [3ブラウザ合格](https://github.com/Kou-no1/tsukumogami-tankentai/actions/runs/48039777276)。rc.31・32はキャンセルで合格未確認。
- rc.33: [CI](https://github.com/Kou-no1/tsukumogami-tankentai/actions/runs/48107334597) はWebKit・Firefox合格、Chromiumは129画像・道具表示の検証後、黒電話の旧表示文言の検査で失敗。
- rc.34: [CI](https://github.com/Kou-no1/tsukumogami-tankentai/actions/runs/48187231727)はWebKit・Firefox合格。Chromiumは129画像・道具展示・電卓検査を通過後、黒電話の注記文言で失敗。
- rc.35: 注記の状態属性とルビを除いた可視本文の検査を追加。比較画像を両方拡大できるようにし、フォーカス復帰・オフライン・320pxをテスト。
- [x] rc.35の[3ブラウザCI](https://github.com/Kou-no1/tsukumogami-tankentai/actions/runs/48192789000)は全ジョブ合格。PWA更新、保存互換、129画像、比較24種類、オフライン、拡大を確認。
- [ ] rc.36: ルビ設定の画面横断、画像失敗時の状態保持、安全注意、従来機能の回帰を再検証。
- [ ] v2.3 CTAの実画面目視比較・初見ユーザー・物理端末。詳細は[CTA台帳](cta-v23.md)。

## 本番rc.24時点の自動検証
| 項目 | 合格条件 | 状態 |
| --- | --- | --- |
| Chromium | 既存の全機能、105 WebP、オフライン、記録保持、PWA更新、印刷 | CI成功 |
| WebKit | モバイル幅、探索・比較・図鑑・拡大・ルビ・バックアップ・全画像・PWAオフライン | CI成功 |
| Firefox | タブレット幅で同等の基本操作・オフライン検証 | CI成功 |
| 狭い画面 | 320pxで図鑑と拡大表示がはみ出さない | 3ブラウザでCI成功 |

rc.24の3ブラウザ再検証は成功（2026-12-08）。[CI 48022454540](https://github.com/Kou-no1/tsukumogami-tankentai/actions/runs/48022454540) のChromium・Firefox・WebKitの3ジョブが成功。

根拠: [CI 47972658778](https://github.com/Kou-no1/tsukumogami-tankentai/actions/runs/47972658778) / commit `6b20229a420f551788bce9674264a0da1d1e978b`（本体rc.23）。

## 教材の最終確認
- [ ] 通常24種類、レア3種類、道具の使い方・現代との比較を教員が確認。
- [ ] 画像は創作・学習用のイメージ。rc.33で黒電話の外観イラスト（数字省略、実物写真ではない）を追加。ダイヤルの簡略模型と文化遺産オンラインの実物資料リンクを維持。電卓は正確なHTML操作模型とし、不正確な生成イラストを採用しない。
- [ ] 火、熱、農具などに関する11道具の安全観察メッセージを教員が確認。[授業活用・レビュー案](teacher-review.md)を参照。児童の実物操作は学校・家庭で安全確認を行う。

## 物理端末チェック
iPhone/iPad Safari、Android Chrome、学校のChromebookそれぞれで記録する。テスト用記録を使い、児童の実データを消さない。
- [ ] タイトル、探索2手がかり、推理・使い方、発見演出。
- [ ] 図鑑絞り込み・前後移動・拡大、タップ領域、画面縦横、文字。
- [ ] 明るさ、ふりがな、動き軽減、任意の効果音。
- [ ] ホーム画面追加、開発候補129枚のオフライン準備、機内モードで再起動。
- [ ] 記録JSONの書き出し・読み込み、更新後の記録と画像引き継ぎ。
- [ ] 修了証の印刷・PDF保存（端末の機能がある場合）。

## 公開環境
- [公開先CI 47973763179](https://github.com/Kou-no1/tsukumogami-tankentai/actions/runs/47973763179): 標準GitHub Pages URLからhttp://manabitane.jpへの転送により不合格。本体配信・PWA検証には未到達。
- 親サイト [CNAME](https://github.com/Kou-no1/kou-no1.github.io/blob/main/CNAME) はmanabitane.jp。直接HTTPSの候補: https://manabitane.jp/tsukumogami-tankentai/ （初回公開先CIで直接HTTPSの実動作を確認済み）。
- 正規HTTPS・旧URL・HTTP入口を個別確認するよう公開先CIを修正。HTTPS降格を拒否し、安全な正規経路があれば全ファイルとPWAを検証する。初回試行の正規HTTPS・本体配信・PWAは合格、転送は不合格。管理者のHTTPS設定変更後の再検証でも正規HTTPS・本体配信・PWA・旧HTTPS URLの転送は合格。HTTP直アクセスのみ不合格。こちらからドメイン・DNS・Pages設定は変更していない。
- [x] [公開先CI 47981568172](https://github.com/Kou-no1/tsukumogami-tankentai/actions/runs/47981568172) の初回試行で正規HTTPSの200応答、全コアファイルと105枚の画像の配信内容・MIMEの一致、探索・PWA・オフライン再開・学習記録保持を確認。旧URLとHTTP入口の転送のみ不合格。
- [x] 管理者から親サイトのEnforce HTTPSを有効化したとの連絡あり。同CIの失敗ジョブを再実行済み。
- [x] 再実行job 147314230871（2026-12-08 17:22 JST）で旧HTTPS URLから正規HTTPSへの301転送を確認。全コア・105画像・公開ブラウザ/PWAも再度合格。
- [ ] HTTP直アクセスがサーバーから正規HTTPSへ転送されること。再実行時点ではHTTP 200のため未合格。rc.24では補助的なアプリ内案内を追加するが、この判定を置き換えない。
- [x] rc.24のHTTP入口模擬テスト・黒電話の教材表示を含むブラウザCI（3ジョブ成功）。
- [x] [公開先CI 48022454471](https://github.com/Kou-no1/tsukumogami-tankentai/actions/runs/48022454471) のrc.24: 正規HTTPS 200、旧HTTPS URL 301、全105画像・コアの一致、探索・PWA・学習記録のオフライン復帰に合格。ただしHTTPは200のままのため全体不合格。
- [x] [公開先CI 48023909585](https://github.com/Kou-no1/tsukumogami-tankentai/actions/runs/48023909585) で実際の公開HTTP URLからブラウザが正規HTTPSへ到達し、タイトル画像を表示することを確認。サーバー強制HTTPSは不合格のまま。
- [ ] 公開先CI全体の再合格。
- [ ] 対象プロジェクト自身の [Pages設定](https://github.com/Kou-no1/tsukumogami-tankentai/settings/pages) のEnforce HTTPSを確認。[親サイトのPages設定](https://github.com/Kou-no1/kou-no1.github.io/settings/pages) で有効化したとの連絡は受領済み。対象側で項目が無効・表示されない場合は継承設定を確認する。ドメインやDNSの変更は行わない。
- [x] 新規プロファイルでの公開URL、HTTPS、アプリのサブパス、Service Workerのスコープ、オフライン復帰。
- [x] index.html、sw.js、manifest.webmanifest、assets/manifest.json、アイコン、全105画像のHTTP配信とMIME、内容の一致。
- [ ] 旧版キャッシュのある実際の公開環境で更新・オフライン復帰（ローカルCIで更新検証済み）。
- [ ] GitHub Pages等の実際の公開先を確認し、テスト済みコミットをリリース対象にする。
- [ ] 別アプリのキャッシュ・学習記録を変更しない。

正規HTTPS経路のrc.24のゲーム本体・素材・PWA、旧HTTPS URLの転送は確認済み。Phase 12D-Hでは公開HTTP入口の実ブラウザ検査を追加した。サーバー側の強制転送とは別判定とし、正式公開の合格条件は維持する。HTTP直アクセスの転送、物理端末、教材レビューは残る。開発候補では黒電話の外観WebPを追加済み。既存の簡略模型と[実物資料（高岡市立博物館蔵）](https://online.bunka.go.jp/heritages/detail/274016)を引き続き使用する。正式版宣言前に残課題を確認する。

## rc.51 本番候補の追加判定（2026-12-11）
- rc.48のブラウザ3種と印刷CI（48736044344 / 48736044315）は合格。rc.50の印刷・WebKit・Firefoxは合格、Chromiumは選択中の図鑑カードのコントラストで失敗。rc.51で修正。バナー実素材2点のGit blob SHAを原素材と照合済み。
- rc.51のブラウザCI、88紙面CI、公開先配信とPWA検証は結果を別途確認する。ユーザーから本番公開の指示を受領。正式版宣言・物理端末・教材レビュー・HTTP強制転送は別判定。
