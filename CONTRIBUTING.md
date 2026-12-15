# コントリビューション / Contributing

## 始める前に

本プロジェクトは [AGPL-3.0-only](LICENSE) です。この条件で提供する権利があるコード・素材のみを投稿してください。第三者由来のコードを含む場合は、出所、版、許諾条件、必要な通知文をPRに書いてください。公式サービスの素材・設定・ユーザーデータは持ち込まないでください。

## 変更の手順

1. 既存のIssue・PRを確認。大きい変更は目的と受け入れ条件をIssueで相談します。脆弱性は [SECURITY.md](SECURITY.md) を参照し、公開Issueに書かないでください。
2. 変更は1つの目的に絞り、`src/` と関連テストを編集します。外部通信、アカウント、広告、解析タグ、外部画像・フォントや生成した `dist/` を追加しないでください。必要な依存追加は根拠とライセンスを先に相談してください。
3. `node --test test.cjs` と `node build.cjs` を実行し、`node serve.cjs` → [ローカルプレビュー](http://127.0.0.1:4178/) で操作します。狭い画面と広い画面、数字キーとクリック、4ラウンドの採点と再開、視野制限・暗転なし設定を確認してください。
4. PRには、何が変わるか、使ったコマンド、実際の結果、未確認の環境、素材の出所を書きます。公開済みのライセンスで自分の寄稿を提供できることを確認し、秘密情報や第三者の個人情報は添付しないでください。

## English

DOT TRACK is licensed under [AGPL-3.0-only](LICENSE). Submit only material you have the right to contribute on those terms. Identify the origin, version, license and notices for any third-party material. Do not bring official service assets, credentials or player data into this project.

Keep PRs focused. Discuss large changes in an issue, use [private disclosure](SECURITY.md) for security reports, and run the Node tests and build. Test with keyboard and pointer at both narrow and wide widths, including the full four-round loop, scoring, replay and the reduced-effects setting. Record what you tested and what you did not. Do not add external telemetry, network dependencies, unreviewed artwork or generated output.
