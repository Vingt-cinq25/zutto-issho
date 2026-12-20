# 骨格アニメーション試作 v2（マイケルの部品・柴犬成犬 shiba2）

ゲーム本体（index.html）とは別の、見くらべ用の試作ページです。main には入れません。

- index.html … 1ファイルで動く試作ページ（絵はページの中に入っています）
- parts/ … マイケルの部品20枚を切り抜いて webp にしたものと rig_data.json（関節・接地点・重ね順）。
  背景を抜いたときに残っていた薄いもや（不透明度40未満で輪郭から4px以上離れたところ）は消しています。
- tools/core.js … 骨格の計算と描画（ブラウザでも Node でも動く）
- tools/poses.js … おすわり・伏せ・お手・チンチン・ねんね・食べるの姿勢
- tools/build_parts.py, build_page.py, template.html … ページの組み立て
- check/ … Node（@napi-rs/canvas, jsdom）で画像を書き出して確かめるためのスクリプト

関節はマイケルの rig.json の値を使い、4つだけ調整（neck, fleg_back_elbow, tail_root, ear_front_root）。
