# christmas mod

Claude Code をクリスマス仕様にする mod です。

あすけんテックブログの記事 https://tech.asken.inc/entry/20261218 で紹介した mod を、手元で動かせるように公開しています。

## できること

- 画面の背景に雪を降らせます
- 起動時のロゴを雪だるまのドット絵に差し替え、横に電飾が瞬くツリーを添えます
- `/santa` を実行すると、サンタのそりが画面の真ん中を左から右へ走り抜けます
- 考え中のスピナーの文言が `🔔 Merry X'mas!! 🔔` に変わります
- Claude がサンタさんの口調で回答します
- 会話の区切りとして、プロンプトのあとにプレゼント 🎁 のライン、返答の終わりに雪だるま ⛄ のラインを引きます

## 使い方

リポジトリを取得し、`--plugin-dir` に mod のフォルダを指定して Claude Code を起動します。

```sh
git clone https://github.com/hsawaji/christmas_mod.git
claude --plugin-dir ./christmas_mod/christmas
```

この方法で読み込んだ mod は、その起動のあいだだけ有効になります。通常の `claude` で起動すれば元の見た目に戻ります。

デスクトップアプリなど起動時にオプションを渡せない環境では、環境変数 `CLAUDE_CODE_PLUGIN_DIRS` に `christmas` フォルダの絶対パスを指定すると同じように読み込めます。

起動したら、次のように試せます。

- `/santa` と入力すると、そりが走ります。走っている途中にもう一度実行すると、左端から走り直します
- 普通に質問すると、サンタさんの口調で返事が返ってきます

## 注意点

- サンタさんの口調にする指示は、入力欄から送ったプロンプトにだけ添えます。スラッシュコマンドや通知には添えません
- プレゼントと雪だるまのラインは、会話の記録に行として残ります。mod を外して会話を再開したときや会話を書き出したときは、絵文字が 10 個並んだ行として見えます

## ファイル構成

| パス | 内容 |
| --- | --- |
| `christmas/.claude-plugin/plugin.json` | mod の名前、バージョン、説明 |
| `christmas/hooks/hooks.json` | 読み込むモジュールの指定 |
| `christmas/hooks/register.tsx` | mod の本体 |
| `christmas/art/sleigh-large.txt` | そりのドット絵の大きい版 |

`christmas/.claude-plugin/types/` の型宣言は Claude Code が mod を読み込むたびに生成するため、リポジトリには含めていません。

## ライセンス

[MIT License](LICENSE) で公開しています。
