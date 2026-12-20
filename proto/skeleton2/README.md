# 骨格アニメーション試作 v2（マイケルの部品・柴犬成犬 shiba2）

ゲーム本体（index.html）とは別の、見くらべ用の試作ページです。main には入れません。

- index.html … 1ファイルで動く試作ページ（絵はページの中に入っています）
- parts/ … マイケルの部品20枚（2026-12-20 修正版v2、書き出しのまま）を切り抜いて webp にしたものと rig_data.json（関節・接地点・重ね順）。
  ビルド: SRC=<v2のフォルダ>/ python3 build_parts.py <出力> --raw → RIG=<出力> python3 build_page.py index.html
- tools/core.js … 骨格の計算と描画（ブラウザでも Node でも動く）
- tools/poses.js … おすわり・伏せ・お手・チンチン・ねんね・食べるの姿勢
- tools/build_parts.py, build_page.py, template.html … ページの組み立て
- check/ … Node（@napi-rs/canvas, jsdom）で画像を書き出して確かめるためのスクリプト

関節は v2 の rig.json のまま（初版で調整した4関節の値をマイケルが取り込み済み）。
