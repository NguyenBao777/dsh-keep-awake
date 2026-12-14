# CLAUDE.md - Project Directives for Claude Code & Anthropic Models

This repository maintains standardized agent workflows located in the `.agents/skills/` directory.

## Core Directives

1. **Follow the Standard Coding Skill**:
   - Refer to [.agents/skills/coding/SKILL.md](.agents/skills/coding/SKILL.md) for implementation standards, 5-step workflow, and error handling.
   - Consult [.agents/skills/coding/references/clean_code_checklist.md](.agents/skills/coding/references/clean_code_checklist.md) before marking tasks complete.
   - Use [.agents/skills/coding/references/testing_and_debugging.md](.agents/skills/coding/references/testing_and_debugging.md) for debugging and writing unit tests.

2. **Follow the Document Skill (FRS & Decision Recording)**:
   - Refer to [.agents/skills/document/SKILL.md](.agents/skills/document/SKILL.md) to proactively record approved requirements and user decisions into `docs/FRS.md`.
   - Maintain clear Acceptance Criteria, Mermaid process flows, and Decision Logs.

3. **Follow the Testing Skill (Playwright & Evidence Generation)**:
   - Refer to [.agents/skills/testing/SKILL.md](.agents/skills/testing/SKILL.md) to design comprehensive test matrices (Happy path, Negative, Edge cases).
   - Implement Playwright E2E tests and record screenshots/videos as test execution evidence in `tests/reports/evidence/`.

4. **File Editing Principles**:
   - Always inspect files before modifying them.
   - Make minimal, targeted diffs. Do not rewrite files unnecessarily.
   - Verify code using existing linters and test suites before reporting completion.

5. **Auto-Handover Protocol**:
   - **Session Start**: Always inspect `docs/HANDOVER.md` first to understand current project status and active context.
   - **Session Wrap-up**: Upon completing any task or before final user response, automatically update `docs/HANDOVER.md` with current status, key decisions, and next steps for the subsequent agent.

6. **Auto Conversation Naming by Ticket**:
   - When a ticket/issue link is provided (e.g. GitLab work items/issues, GitHub, Jira):
   - Extract: Assignee (or `Unassigned`), Project Name, Issue ID, and Issue Title.
   - Standard format: `[user được assign issue][Tên dự án][Issue id] Title của issue`.
   - Prefix the first response with `# 🎯 [user được assign issue][Tên dự án][Issue id] Title của issue` and update/suggest conversation title accordingly.

7. **Chronological Chat Logging (`histories/`)**:
   - Automatically log all user interactions, technical analyses, and agent responses in real-time into `histories/lich_su_tro_chuyen_<YYYY>_<MM>_<DD>_<IP_Address>.md`.
   - Retrieve `<IP_Address>` via local IPv4 command and `<Gitlab username>` via `git config user.name`.
   - Required entry format:
     - Context: `Context trao đổi với user: <bối cảnh>`
     - User message (must be enclosed in double quotes + inline code backticks for colored text, separated by a blank line): ``<Gitlab username>: `"<nội dung>"` ``
     - Agent response: `[<Agent>][<Model Name>]: <nội dung>`

8. **Deploy Version Badge & Backend Health Check (`.agents/rules/deploy-version-health.md`)**:
   - Every frontend/UI project MUST display a non-intrusive persistent badge at the **bottom-left corner** (`fixed bottom-2.5 left-3 z-50 pointer-events-none select-none`) showing build-time injected metadata: `v<SemVer> · #<short_commit_sha> · <HH:mm DD/MM>`.
   - **If the project uses a Backend / API / Cloud DB (REST, GraphQL, Supabase, Firebase, etc.)**:
     - Display a live **Health Check status dot** next to the version string: **Green (`#10B981`)** when `/health` (or `/api/health` / BaaS ping) returns `200 OK`, **Pulsing Amber (`#F59E0B`)** while checking, and **Red (`#EF4444`)** on timeout/error.
     - Always implement a lightweight `GET /health` (or `GET /api/health`) endpoint on custom backends and poll lightly on mount + every `30s–60s` (with `5s` timeout). If no backend is used, omit the fake static green dot.

9. **CI/CD Pipeline Standard for Fullstack (FE & BE) Systems (`.agents/rules/cicd-pipeline.md`)**:
   - **Stage Structure**:
     - Frontend (FE) stages: `type-check` (`fe-type-check`) -> `fe-build` -> `fe-deploy`.
     - Backend (BE) stages: `type-check` (`be-type-check`) -> `be-build` -> `be-deploy`.
   - **Auto-Cancel Redundant Pipelines**: Automatically cancel any in-progress pipeline on the same branch/ref when a newer pipeline is triggered (`workflow.auto_cancel.on_new_commit: interruptible` + `interruptible: true` in GitLab CI; `concurrency.cancel-in-progress: true` in GitHub Actions).
   - **Path-Based Selective Execution**: Touching only FE files runs only FE stages; touching only BE files runs only BE stages; touching both (or shared code) runs both FE and BE stages.
   - **Skip Docs-Only Commits**: Commits modifying only documentation, Markdown, chat histories, or agent rules (`docs/**`, `histories/**`, `*.md`, `.agents/**`, `.cursor/**`, `.cursorrules`) must NOT trigger code rebuilds or redeployments.

10. **Strict UI Content & Copywriting Hygiene (`.agents/rules/ui-clean-content.md`)**:
    - **No Meaningless Emojis on UI**: Strictly FORBIDDEN to add decorative or meaningless emojis (`🚀`, `✨`, `🔥`, `💡`, `🎉`, `⚡`, `🤖`, etc.) to any UI headings, buttons, badges, inputs, modals, or notifications. Use proper SVG/Vector icons (e.g. Lucide, Heroicons) instead.
    - **No Meaningless / Gimmicky Filler Copy on UI**: Strictly FORBIDDEN to render self-promotional or meaningless explanatory phrases on the UI such as *"100% tự động hóa bằng AI local"*, *"Miễn phí 100%"*, *"Powered by advanced AI"*, or verbose filler subtitles. Keep all UI microcopy concise, functional, and strictly domain-focused.
    - **Code Comments Only**: Technical explanations are permitted ONLY inside source code comments (`// ...`, `/* ... */`), never rendered onto the user-facing UI.





