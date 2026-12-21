# 骨格アニメ試作 v15（柴犬・成犬と子犬）

- 成犬: skeleton14 の確定版（ジェミー v14、頭0.88倍、胸の縁の削り込み）をそのまま使う。
- 子犬: ジェミーの shiba1 v1（2026-12-22、部品62枚・rig.json）を補正なしで組み込み（tools/build_parts8.py、品質60）。頭の縮尺1.0。表示の大きさはゲームと同じ割合（成犬230に対し子犬約211、SC=1.011）。
- ページ上部のボタンで成犬・子犬を切りかえる。左は今のゲームの止まった絵（成犬 shiba2、子犬 shiba1）。以前の版との見比べ画像と成犬のコマ絵シートは外した（1MB未満にするため）。
- tools: core22.js（R.HS・R.SC）、template26.html、build_page26.py、render_static.py / stress.py（Python で静止画を組む確認用）、smoke26.js（jsdom 試運転）。
- main には入れていない。子犬の確定は法師さんの判断。
