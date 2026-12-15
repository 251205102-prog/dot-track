# セキュリティ報告 / Security policy

## 公開Issueに書かないでください

公開リポジトリで **Security → Report a vulnerability** が表示される場合は、[GitHubの非公開報告](https://docs.github.com/en/code-security/security-advisories/working-with-repository-security-advisories/privately-reporting-a-security-vulnerability)を使ってください。ボタンがない場合、脆弱性の詳細を公開Issueに投稿しないでください。READMEに運営者が案内した非公開窓口がある場合だけ、そちらで連絡できます。専用の連絡先を追加した場合はREADMEで案内します。

影響を受けるリリースまたはコミット、再現したブラウザ、想定と異なる動き、影響範囲を、機密情報を伏せて知らせてください。実データ、秘密鍵、トークンは送らないでください。検証は自分のローカルコピーと架空データに限り、公式の別サービス、第三者の環境、無関係なユーザーで試さないでください。

有効なサポート対象は公開後の最新リリースです。公開前の候補に対する応答期限や修正期限は保証しません。公開後は、修正版と必要な利用者向けの対処を案内し、報告者の名前は本人の許可なく公開しません。

## この版の境界

ゲームは静的なオフライン版で、ログイン、公式API、分析タグ、データ保存を追加しないのが方針です。ローカルプレビューはループバックだけで起動し、ゲームの接続先はCSPで無効にします。Pagesの提供元は、配信サービスとしてのアクセスログ等を別途扱うことがあります。動作確認は行っていますが、可能なすべてのブラウザや環境で安全性を保証するものではありません。

## English

Please report vulnerabilities through **Security → Report a vulnerability** when private reporting is available. If it is not, do not post details publicly; use a maintainer-provided private channel only if one is listed. A dedicated contact, if added, will be listed in the README.

Include the affected release or commit, browser, observed behavior and impact. Redact secrets and personal data. Test only your own local copy with synthetic data. Do not test unrelated services or other users. After release, the latest published release is the supported target. No fixed response or remediation deadline is guaranteed.
