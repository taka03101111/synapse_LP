/* Hotspots use [center X, center Y, width, height] in percent of the source media.
   For recordings, use mediaType: "video", mediaSrc and poster; optional start/end are seconds. */
(() => {
  const chat = {mediaType: "image", mediaSrc: "assets/product-chat.png", alt: "シナプスAIのチャット画面。メッセージ入力欄とモデル選択メニュー", width: 2940, height: 1600};
  const team = {mediaType: "image", mediaSrc: "assets/product-ai-employees.png", alt: "役割と担当業務を表示するAI社員一覧", width: 2934, height: 1604};
  const flow = {mediaType: "image", mediaSrc: "assets/product-workflow.png", alt: "手動実行、ユーザー入力、AI処理、人間の確認を並べたワークフロー編集画面", width: 1800, height: 1026};
  const sample = {mediaType: "sample", width: 1800, height: 1026};
  const steps = [
    [0, "AIチャットを開く", "いつもの言葉で仕事を依頼できます。今回は、会議後の議事録づくりを試します。", chat, [7,10.4,14,4], "right"],
    [0, "モデルを選ぶ", "入力欄の下でモデルを選べます。Autoでは、入力内容に応じてモデルが選ばれます。", chat, [58.5,63.4,23,5], "left"],
    [0, "会議メモを渡す", "「決定事項と次のタスクに分けて」と依頼します。送信ボタンを押して、回答例を見てみましょう。", chat, [73.9,57.7,3,5], "left"],
    [0, "議事録の下書きを読む", "断片的なメモが、決定事項・担当・期限に整理されました。", {...sample,sample:"draft"}, [73,65,7,7], "left"],
    [0, "繰り返す仕事を見つける", "毎週同じ形式でまとめるなら、手順をAI社員に任せられます。左の「AI社員」を開きます。", chat, [7,15.8,14,4], "right"],
    [1, "AI社員を一覧で見る", "各カードで担当部署や仕事内容を確認できます。総務、人事、営業事務などのAI社員が並んでいます。", team, [57.7,43,25,24], "left"],
    [1, "AI社員を追加する", "「AI社員を採用する」が追加の入口です。ここからは、任せる手順を編集画面で見ていきます。", team, [93.2,11.6,10,5], "left"],
    [1, "業務の開始方法を決める", "ここでは担当者が必要なタイミングで起動する「手動実行」を使います。", flow, [38.2,13.4,26,8], "right"],
    [1, "受け取る情報を決める", "「ユーザー入力」を最初の工程に置きます。議事録の例では、担当者が会議メモを渡します。", flow, [38.2,26.4,26,6], "right"],
    [1, "AIの処理を組み込む", "「AI処理」を使い、受け取った文章を整理します。議事録の例では、要点と次のタスクに分けます。", flow, [38.2,38.1,26,6], "right"],
    [1, "人が確認する工程を加える", "「人間の確認」で、業務を進める前に担当者の判断を待てます。右側で確認メッセージなどを設定します。", flow, [87,13.7,22,4], "left"],
    [2, "テスト実行を始める", "画面上部の「テスト実行」から、設定した手順を試せます。会議メモを使った実行例を見ましょう。", flow, [90.6,3.2,7,4], "left"],
    [2, "会議メモを読み込む", "今回のメモには、新しい案内資料の公開日と、初稿・レビューの担当者が書かれています。", {...sample,sample:"input"}, [74,69,7,7], "left"],
    [2, "下書きを確認して承認する", "日付・担当・期限を元のメモと照らし合わせます。内容を確認したら、青いポイントで承認へ進みます。", {...sample,sample:"review"}, [74,73,7,7], "left"],
    [2, "議事録が完成しました", "会議メモから議事録をまとめ、最後の確認を人が担当しました。自社で任せたい業務をご相談ください。", {...sample,sample:"done"}, null, "left"]
  ];
  window.synapseTour = {
    chapters: ["AIチャット", "AI社員の作成", "業務の実行"],
    steps: steps.map(([chapter,title,description,media,hotspot,tooltipPosition],index) => ({
      id: index + 1, chapter, title, description, ...media, hotspot, tooltipPosition,
      transition: "fade", nextStep: index + 1 < steps.length ? index + 2 : null
    }))
  };
})();
