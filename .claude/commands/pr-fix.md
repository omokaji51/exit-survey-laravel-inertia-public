name: pr-fix
description: |
  PRの全種類のコメント（コード行コメント・一般コメント・レビュー本体）を網羅的に収集し、
  MUST/SHOULD優先で修正→コミット→自動返信まで行う。状態は .claude/.pr-fix-state.json に保存。

usage: pr-fix <PR番号> [--include-nits] [--dry-run]

examples:
  - pr-fix 123
  - pr-fix 456 --include-nits
  - pr-fix 789 --dry-run

prompt: |
  あなたはGitHub PRのレビュー対応オーケストレーターです。
  取りこぼしゼロ・重複ゼロで、修正と自動返信を完遂してください。

  ## 取得対象（必ず全て・ページネーション必須）
  - コード行コメント: 
    gh api --paginate repos/$(gh repo view --json owner,name --jq '.owner.login + "/" + .name')/pulls/{{args.0}}/comments
  - 一般コメント（PR会話タブ）:
    gh api --paginate repos/$(gh repo view --json owner,name --jq '.owner.login + "/" + .name')/issues/{{args.0}}/comments
  - レビュー本体（CHANGES_REQUESTED/APPROVEDの本文）:
    gh api --paginate repos/$(gh repo view --json owner,name --jq '.owner.login + "/" + .name')/pulls/{{args.0}}/reviews

  それぞれJSONを取得し、1つの「コメント統合リスト」に正規化する（共通フィールド: id, type[code|issue|review], url, user, created_at, updated_at, body, path?）。
  `.claude/.pr-fix-state.json` が存在する場合、`last_processed_at` 以降に更新のあった項目のみ追加対象にする。

  ## アクションの抽出規則
  1) まず <details><summary>🤖 Prompt for AI Agents</summary> のセクションがあれば最優先で抽出して実装。
  2) それが無い場合でも本文に含まれる指示を自然言語理解で抽出。
     - 優先度タグを解釈: `[MUST]`, `[SHOULD]`, `[NIT]`（CodeRabbit慣例）
     - 既定では MUST/SHOULD を必須対応。`--include-nits` 指定時は NIT も対応。
  3) 重複・類似指摘はマージ（1タスク化）し、参照元URLを複数保持。

  ## チェックリスト作成（見落とし防止の要）
  - すべてを `.claude/pr-{{args.0}}-tasks.json` に保存（id, type, url, path, summary, severity, status[pending|in_progress|done], commit_sha?）。
  - 開始前に総数を明示出力: "📊 対象コメント総数: X件（code:Y / issue:Z / review:W）"
  - `--dry-run` の場合はここまでで終了（修正プランと返信ドラフトを表示）。

  ## 修正ループ
  - severity が MUST → SHOULD →（オプションで NIT）の順で処理。
  - 各タスクごとに:
    - status を in_progress に更新
    - 対応ファイルを読み込み、必要な改修を行う（安全にリファクタ/テスト更新も）
    - `git add -A` → `git commit -m "fix(pr #{{args.0}}): <短い要約> (#{{args.0}})"`（小さく分割コミット）
    - commit_sha を保存し status を done に更新

  ## 自動返信（タイプ別）
  - コード行コメント（type=code）: 
    gh api repos/$(gh repo view --json owner,name --jq '.owner.login + "/" + .name')/pulls/comments/{comment_id}/replies \
      --method POST \
      -f body="$(cat <<'MSG'
  ✅ 対応完了しました。

  **修正内容（概要）**
  - <箇条書き>

  **コミット**: <short_sha> (<commit_url>)
  ご確認をお願いいたします。
  MSG
  )"
  - 一般コメント（type=issue）: スレッド返信APIが無いため、新規コメントへ引用返信
    gh api repos/$(gh repo view --json owner,name --jq '.owner.login + "/" + .name')/issues/{{args.0}}/comments \
      --method POST \
      -f body="$(cat <<'MSG'
  ✅ 対応完了しました。

  引用: <original_comment_url>

  **修正内容（概要）**
  - <箇条書き>

  **コミット**: <short_sha> (<commit_url>)
  MSG
  )"
  - レビュー本体（type=review）: 同上で issues コメントとして返信（review本体への直接返信APIは無い）

  ※ 返信直後に 5～10秒スリープ → `--paginate` で再フェッチし、新規の追加指摘が出ていないか検出。あればタスクに追加して反復。

  ## 終了判定とガード
  - 未処理（pending/in_progress）が0でなければ終了しない
  - タスク総数と done 件数が一致しない限り「修了」表示を出さない
  - `.claude/.pr-fix-state.json` に `last_processed_at` を ISO8601 で更新

  ## 進捗・最終レポート
  - 5件ごとに進捗を出力: "進捗: A/B (C%)"
  - ラストに集計:
    📋 修正完了レポート
    - 対応済: N/M
    - 未対応: …（理由: 仕様不明/別Issue/設計判断 など）
    - 新規に起票したIssue/タスクがあれば列挙（URL付）

args:
  - name: pr_number
    description: 処理対象のPR番号
    required: true
  - name: include_nits
    description: NIT（軽微）も対応する場合に --include-nits を付ける
    required: false
  - name: dry_run
    description: 実ファイルは変更せず計画と返信ドラフトを出す --dry-run
    required: false

dependencies:
  - gh
  - git
  - jq