# シナプスAI LP リニューアル版

## 閲覧と編集

ZIPを展開し、index.html をChromeなどのブラウザーで開きます。HTML・CSS・JavaScriptと同梱素材で動作します。HTTPで確認する場合は、このフォルダーで次を実行し、http://127.0.0.1:8000/ を開きます。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

| 編集対象 | ファイル |
| --- | --- |
| ページ本文、メニュー、資料請求先、事例・FAQ | index.html |
| ヘッダー・コンセプト・課題のレイアウト | assets/site.css |
| フレーズごとの見出しと説明 | assets/concept.js 冒頭の scenes |
| 4本のMP4と各シーンの代替画像 | assets/concept/ |
| 各デモステップの文章、素材、ガイド・操作位置 | assets/tour-data.js |
| デモの進行、作例、全画面表示、見た目 | assets/tour.js、assets/tour.css |
| 機能切り替えと後半のレイアウト | assets/lower.js、assets/lower.css |

## 映像とデモの設計

添付動画を0〜4秒・4〜9秒・9〜16秒・16〜20秒の4本に分割しました。assets/concept/phrase-1.mp4 から phrase-4.mp4 が順に再生されます。トップを開くと最初の映像が無音で自動再生され、終了すると同じ場所に見出しとCTAが現れます。4段落を通常のスクロールで自由に移動できます。画面中央に入った段落が再生され、離れた段落は一時停止します。4本目の後は通常のページスクロールに戻ります。動きを減らす設定では静止画とコピーを表示します。

既存のチャット、AI社員一覧、ワークフロー画像をもとに、3章15ステップを構成しました。議事録の入力と結果は「デモ用の作例」です。操作録画は未提供です。録画が用意できたら対象の設定で mediaType を video にし、mediaSrc、poster、width、height、必要に応じて start、end を指定します。hotspot は素材に対する中心X・中心Y・幅・高さの百分率です。説明や画像は変更後にPC幅とスマートフォン幅で確認してください。

既存のAI応答サーバーをクリック式デモに置き換えました。デモはブラウザー内で完結します。資料請求・相談のリンクには既存のTENHO問い合わせフォームを使用しています。

## 動作確認

Windowsでの再生確認は各MP4の長さ、再生終了時の見出し表示、次のフレーズの開始、4本目の後のページスクロールを対象としています。Safariおよびスマートフォン実機での自動再生は未検証です。

## GitHub Pages への公開

1. 対象リポジトリの Settings → Pages で、現在の公開元を確認します。
2. ブランチから公開する場合は、その公開フォルダー（ルートまたは docs）に index.html と assets/ を同じ階層で配置してコミットします。ZIPの外側のフォルダーは含めません。
3. 初回設定の場合は、Settings → Pages で Deploy from a branch を選び、対象ブランチとフォルダーを指定して保存します。
4. Pages のデプロイ完了後、公開URLで動画のスクロール、デモの最終ステップ、問い合わせ先を確認します。

[GitHub公式の公開設定手順](https://docs.github.com/ja/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)



