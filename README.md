# DOT TRACK

Release status: AGPL-3.0-only approved.

**日本語** | [English](#english)

DOT TRACKは、動くコマを目で追い、最後に止まった位置をCPUと競うブラウザゲームです。単独で動作するオフライン版で、公式運営サービスのアカウント、データ、サーバーは使いません。

## 遊び方

1. 難易度を選び、最初に黄色になったコマを覚えます。
2. 動きが止まったら、左から何番目かをクリックまたは数字キーで答えます。
3. 正解は1点。全4ラウンドの合計でCPUと競います。成績はページ内だけに保持され、再読み込みで消えます。

上位の難易度には視野制限や短い暗転があります。不要な場合は、開始前に **「視野制限・暗転なしで練習」** を選んでください。OSが動きの軽減を指定していれば、初めから選択されます。コマの移動は残ります。

## ローカルで動かす

Node.js 24を用意し、展開したフォルダで次を実行します。Windows PowerShell、macOS、Linuxで共通です。npmでの追加インストール、アカウント、APIキー、DBは不要です。

```sh
node --test test.cjs
node build.cjs
node serve.cjs
```

[http://127.0.0.1:4178/](http://127.0.0.1:4178/) を開きます。動作確認はChromiumで実施。サーバーはこのPCからだけ開けます。終了はCtrl+C。編集後は再起動してください。ゲームのソースは `src/`、静的出力は `dist/` です。テストや生成に失敗したときは古い `dist/` を配信しないでください。

## 開発・配布

- [貢献ガイド](CONTRIBUTING.md) · [セキュリティ報告](SECURITY.md) · [ロードマップ](ROADMAP.md)
- GitHub ActionsのCIは自動テストとビルドを実行します。デモの公開は、承認済みのライセンスを含む既定ブランチから手動でだけ行います。デモURLは実際の公開後に追加します。
- この版のライセンスは **GNU Affero General Public License v3.0 only**（SPDX: `AGPL-3.0-only`）です。[LICENSE](LICENSE) を参照してください。後継版を選べる「or later」は指定していません。
- 同梱物は [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)、3ファイルを動作仕様から再実装した経緯は [PROVENANCE.md](PROVENANCE.md) に記録しています。商標・ロゴの利用や、別サービスの素材への権利はこのライセンスに含みません。

## English

DOT TRACK is an offline browser game. Follow the highlighted piece, then click its final position or press a number. Each correct guess is worth one point. You and a CPU observer play four rounds. Scores are kept in memory only. The interface is in Japanese. The optional practice setting disables tunnel vision and darkness, not movement.

Use Node.js 24 and run the three commands above. Open [the loopback preview](http://127.0.0.1:4178/) in a modern Chromium browser. No package installation, credentials, accounts or backend are required. Stop with Ctrl+C and restart after edits. `src/` is editable source; `dist/` is generated. Do not deploy stale output after a failed build.

See [contributing](CONTRIBUTING.md), [security reporting](SECURITY.md), [roadmap](ROADMAP.md), and [distribution notices](THIRD_PARTY_NOTICES.md). See [implementation provenance](PROVENANCE.md) for the three AI-assisted replacements. The demo is published only through a separate manual deployment. This version is licensed under [GNU Affero General Public License v3.0 only](LICENSE) (SPDX: `AGPL-3.0-only`), not “or later.” No trademark rights or rights in separate service assets are granted.
