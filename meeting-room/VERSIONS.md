# 会議室予約の比較実習

[仕様とR01〜R10](README.md) ／ [教材 #33](https://github.com/LGUG-jp/github-ai-workshop/issues/33) ／ [開始版 #14](https://github.com/LGUG-jp/github-ai-workshop-demo/issues/14) ／ [比較課題 #15](https://github.com/LGUG-jp/github-ai-workshop-demo/issues/15)

## 実習の進め方

1. 第4回はAを開きます。申請した人が「未確定なのは分かったが、次に何をすればいいか分からない」とき、どんな案内が必要でしょうか。申請直後は承認を待つこと、競合時は理由と自分の申請を取り消して再申請する手順を示し、承認後は待機案内を消します。予約の判定・通信・保存は変えません。
2. 第5回はBとCでR01を試し、それぞれ再読み込みしてR05を試します。初期入力のまま042を申請し、13:30〜14:30に変更して043も申請します。職員側で043、042の順に承認し、両一覧の番号と状態を記録します。確定してよいのはどちらでしょうか。
3. 第6回は仕様、判定処理（rules.js）、表示（app.js）、テストの担当に分かれ、受け入れる版とその根拠を後任に説明します。実習専用BをmainやPagesに取り込まないでください。

## 固定版

| 版 | SHA | ブランチ |
|---|---|---|
| A 開始版 | `277205acb1c07c0fdb33fcc62fb66e532e4e52df` | workshop/meeting-room-a |
| B レビュー専用 | `43dc9a90adce7e7c7e5be1b193296cbdc5072dfb` | exercise/review-b |
| C 修正版 | `cb03e4e03bbba2866446d0f5855175d816fa30fc` | workshop/meeting-room-c |

[AのZIP](https://github.com/LGUG-jp/github-ai-workshop-demo/archive/277205acb1c07c0fdb33fcc62fb66e532e4e52df.zip)・[BのZIP](https://github.com/LGUG-jp/github-ai-workshop-demo/archive/43dc9a90adce7e7c7e5be1b193296cbdc5072dfb.zip)・[CのZIP](https://github.com/LGUG-jp/github-ai-workshop-demo/archive/cb03e4e03bbba2866446d0f5855175d816fa30fc.zip) を別々に展開し、各フォルダで `meeting-room/index.html` を開きます。再読み込みで各版の初期状態に戻ります。コードを編集した場合はZIPを別の場所に展開し直してください。

比較リンク [A→B](https://github.com/LGUG-jp/github-ai-workshop-demo/compare/277205acb1c07c0fdb33fcc62fb66e532e4e52df...43dc9a90adce7e7c7e5be1b193296cbdc5072dfb)・[A→C](https://github.com/LGUG-jp/github-ai-workshop-demo/compare/277205acb1c07c0fdb33fcc62fb66e532e4e52df...cb03e4e03bbba2866446d0f5855175d816fa30fc)・[BとCの直接比較](https://github.com/LGUG-jp/github-ai-workshop-demo/compare/43dc9a90adce7e7c7e5be1b193296cbdc5072dfb..cb03e4e03bbba2866446d0f5855175d816fa30fc) を使えます。Gitで各版を取得済みなら、リポジトリ直下で次のコマンドを実行すると、作業中のファイルを保ったまま別フォルダで開けます。

```sh
git worktree add --detach ../room-A 277205a
git worktree add --detach ../room-B 43dc9a9
git worktree add --detach ../room-C cb03e4e
git diff 43dc9a9 cb03e4e -- meeting-room
```

## 講師用の検証記録（2026-12-26）

Linux、Node.js 24.24.0、Chromium 158.0.8127.0。HTMLを直接開き、390px・1280pxの各幅で確認しました。

| 版 | 判定テスト | ブラウザでの結果（各幅） |
|---|---|---|
| A | 8件合格 | R01〜R10の10件合格。競合時は042が申請中、043が予約確定 |
| B | 7件合格、R05のみ失敗 | R01合格、R05で042と043が両方予約確定。意図した不具合を再現 |
| C | 8件合格 | R01〜R10の10件合格。申請後の待機案内、競合理由と取消後の再申請案内、承認後の待機案内消去も確認 |

BとCはAから別々に分岐しています。Bでは承認時の重複確認だけが抜けています。R01だけでは検出できません。

A・Cで選択肢外の入力と二重操作は判定関数に直接渡しました。申請・承認のキー操作、Escでの初期化中止、画面幅、外部リクエストの有無、Web StorageとCookie、既存おみくじの抽選・再抽選も確認しました。変更ファイルの目視と文字列検索で実データ・認証情報の混入は見つかりませんでした。実機、他のブラウザ、読み上げソフト、公開後のPages、初参加者による独立確認は未実施です。
