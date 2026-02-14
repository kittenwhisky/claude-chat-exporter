# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Meta

When making changes to this codebase, update this CLAUDE.md file if the changes meet the update criteria below. Use your judgment — not every change warrants documentation.

**Update when:**
- New CLI flags, commands, or changed argument behavior
- New modules, services, or standalone files that future sessions need to know about
- Changed architecture: folder restructuring, data flow changes, new dependencies between modules
- Changed build/test commands, new npm scripts, new required environment variables
- New patterns or conventions established that future code should follow

**Do NOT update when:**
- Bug fixes that don't change interfaces or structure
- Adding test cases for existing functionality
- Documentation or comment-only changes

**Core test:** Would a future Claude Code session be misled or work inefficiently without knowing about this change? If yes, document it. When in doubt, err on the side of updating.

## Project Overview

Claude Chat Exporter (`claude-chat-exporter` on npm) is a TypeScript CLI tool and library for exporting, analyzing, and aggregating Claude AI conversation sessions. It reads `.jsonl` session files from `~/.claude/projects/` and `~/.claude/claude_desktop_sessions/`, and exports them to Markdown, JSON, or TXT.

## Build & Development Commands

```bash
npm run build              # Clean dist/ then run nest build + copy cli.js
npm run lint               # ESLint across src/, test/
npm run lint:fix           # ESLint with auto-fix
npm run format             # Prettier write
npm run typecheck          # tsc --noEmit
npm test                   # Jest (all tests)
npm run test:unit          # Jest *.spec.ts only
npm run test:integration   # Jest *.int-spec.ts only
npm run test:e2e           # Jest with jest-e2e.json config (requires env-cmd)
npm run test:cov           # Jest with coverage
npm run start:dev          # NestJS watch mode (V2 with DB)
```

## Architecture

**Two runtime modes** via `dist/main.js`:
- **No-DB mode** (default CLI): `main-no-db.js` -> `ClaudePromptExporterV1` in `lib/claude-prompt-exporter-v1.js`. Reads session files directly from disk, no database required. This is what `bin/claude-chat-exporter` invokes.
- **DB mode** (`--db` flag): Full NestJS app via `app.module.js` with TypeORM/PostgreSQL, CQRS, and scheduled aggregation.

**NestJS modules** (DB mode, DDD/CQRS pattern):
- `sessions` - Session aggregate root, import events
- `prompts` - Prompt entity, domain events, TypeORM repository
- `topics` - Topic categorization
- `import` - Session parsing and import use-case (supports Claude Code and Cursor)
- `export` - Markdown/JSON exporters, file system service
- `analytics` - Aggregation by project, scheduling
- `providers` - Multi-provider support
- `cli` - nest-commander CLI commands (export, import, aggregate)

**V1 exporter** (`lib/claude-prompt-exporter-v1.js`, ~2500 lines) is the core engine:
- Discovers Claude home dirs (`~/.claude`, `~/.config/claude`)
- Parses JSONL session files, extracts messages by role
- Three export modes: `prompts`, `outputs`, `full`
- Three formats: `markdown`, `json`, `both` (also `txt`)
- `--structured` flag extracts thinking blocks, insights, tasks, file actions, bash commands
- `--mermaid` flag generates sequence diagrams via `lib/mermaid-diagram-generator.js`
- `--merge` flag combines all sessions into a single file with TOC

**Programmatic API** exported from `dist/index.js`:
- `ClaudePromptExporter` class (DB-backed, V2)
- `ExportFormat`, `ExportMode` enums
- Domain entities: Session, Prompt, Topic, value objects

## Key Paths

- `bin/claude-chat-exporter` - CLI entry point
- `dist/main-no-db.js` - No-DB bootstrap with interactive menu and CLI arg parsing
- `dist/lib/claude-prompt-exporter-v1.js` - Core export engine (most logic lives here)
- `dist/lib/structured-content-parser.js` - Extracts structured data from assistant messages
- `dist/lib/mermaid-diagram-generator.js` - Generates Mermaid sequence diagrams
- `dist/app.module.js` - NestJS root module (DB mode)
- User config: `~/claude-chat-exporter/user-config.json`

## Conventions

- NestJS with DDD: domain entities, value objects, repository interfaces, use-cases with CQRS commands
- TypeORM for persistence (PostgreSQL), migrations via `npm run migration:*`
- Jest for testing: `.spec.ts` (unit), `.int-spec.ts` (integration), `test/` dir (e2e)
- lint-staged + husky for pre-commit (prettier on staged files)
- Conventional commits (commitlint)
- Node >= 20 required
