# Implementation provenance / 実装の出所

Project license: [AGPL-3.0-only](LICENSE). This record documents provenance, not an additional license grant.

## 2026-12-15: Three-module replacement

| File | Role | Implementation |
| --- | --- | --- |
| `src/cpu.js` | CPU tracks one marked piece from anonymous positions | New AI-assisted implementation from a behavior-only brief |
| `src/motion.js` | Shuffle sequence and collision-free interpolation | New AI-assisted implementation from a behavior-only brief |
| `src/tunnel.js` | Timed view restriction and dark overlay | New AI-assisted implementation from a separate behavior-only brief |

Two fresh GPT-6.3 Astra sessions received no inherited conversation, files, repository URLs, original code or original diffs. The implementation briefs specified observable behavior, integration interfaces and acceptance conditions only. The implementers reported no access to original source, tools, libraries, or external materials. One follow-up supplied functional variety/geometry requirements; one supplied aggregate simulated game results for balancing. Implementation code was returned as text. The work was separated by session and instructions, not by an independently audited access-control system. A separate integrator connected the modules to the existing DOT TRACK-only UI, and a separate reviewer compared old and new code after implementation. No legacy implementations or Git history are included.

The behavior brief specified four difficulty tiers, 3/4/4/5 pieces, 6/9/12/15 shuffling actions, four rounds, one point per correct guess, no persistent identity or hidden-answer input to the CPU, no observer sampling while the view is obscured, one view restriction or blackout in the upper tiers, and a practice/reduced-effects mode. The modules intentionally implement new trajectories, CPU prediction and visual transitions; do not expect identical trajectories, scores or pixel-level effects for the same seed. As in the prior DOT TRACK prototype, the game is single-player versus a local CPU; it does not include the separate production service's online modes.

## Rights boundary

- OpenAI's [consumer Terms of Use (JP)](https://openai.com/ja-JP/policies/terms-of-use/) allocate whatever output rights OpenAI has, as between the parties and as permitted by law; outputs need not be unique and third-party material is not covered by that assignment. See also [OpenAI Service Terms](https://openai.com/ja-JP/policies/service-terms/) for product-specific terms. The GPT-6.3 Astra assistance is not represented as solely human authorship, and the terms are not a guarantee of copyrightability, originality or noninfringement.
- No third-party source, icons, logos, images, fonts, runtime, or SDK are intentionally bundled. The remaining UI, local tooling, CI references and notices are recorded in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
- On 2026-12-15, the maintainer reviewed the independent reimplementation results and explicitly approved AGPL-3.0-only for this version. The license applies to rights the licensor can grant; this record does not assert exclusive rights in AI-generated material.
- This repository includes the [GNU AGPL v3 text](https://www.gnu.org/licenses/agpl-3.0.txt) and specifies the *only* choice in its README. Applying the license does not publish the repository or deploy a demo. When deployed, the demo workflow pairs that commit with its corresponding source.

日本語要約：3ファイルは、旧コードを渡していない GPT-6.3 Astra の2セッションに動作仕様だけを渡して新規実装しました。旧実装のソースや履歴は含めません。AI利用規約は第三者権利や独占的な著作権の保証ではありません。2026年12月15日に保守担当者が検査結果を確認し、最新版へのAGPL-3.0-only適用を承認しました。
