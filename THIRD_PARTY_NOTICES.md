# Distribution inventory / 同梱物

This inventory covers the standalone DOT TRACK source. See [LICENSE](LICENSE) for project terms. This inventory does not grant trademark rights.

- `src/cpu.js`, `src/motion.js`, and `src/tunnel.js`: independently reimplemented for DOT TRACK with AI assistance from behavioral specifications. The corresponding legacy source and history are not included. See [PROVENANCE.md](PROVENANCE.md).
- `src/index.html`, `src/style.css`, and `src/game.js`: DOT TRACK-only UI and game controller. Canvas draws the pieces at runtime. No original-service logo, imported image, recording, or font is distributed.
- Local tools use built-in Node.js and Python standard libraries only. The runtime uses browser APIs and system fonts. No language runtime, third-party JavaScript library, test browser, SDK, CDN asset, package bundle, or test driver is included.
- The workflows reference separately downloaded and commit-pinned [actions/checkout](https://github.com/actions/checkout), [actions/setup-node](https://github.com/actions/setup-node), [actions/upload-pages-artifact](https://github.com/actions/upload-pages-artifact), and [actions/deploy-pages](https://github.com/actions/deploy-pages). These upstream tools are not vendored, and remain under their respective upstream terms. They are not loaded by the game.

ローカル版のソースと手順のみが対象です。旧実装や旧リポジトリの履歴、第三者のゲーム用ライブラリや素材は同梱しません。外部のGitHub ActionsはCIでのみ使用し、ゲーム本体には入りません。
