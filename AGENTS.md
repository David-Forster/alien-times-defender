# AGENTS.md

This file provides guidance to agents when working with code in this repository.

- Run single unit test: `pnpm test src/path/__tests__/file.test.ts`
- ALWAYS Use pnpm rather than npm
- TypeScript config lenient: strict=false, unused checks disabled
- Avoid circular imports using 'any' type for forward references in managers
- Player data in localStorage prefixed 'player_{name}_' (competencyTable, answerHistory, playCount)
- Competency table: array of {puzzle: string, rating: number, userRating: number}
- Scoring uses time thresholds from constants.ts for rating deltas
- Explosion effects vary by answer time (2s instant, 3s very fast, 5s fast, 10s medium, >10s slow)
- Game sessions: 10 puzzles, 3 lives, adaptive difficulty

## Issue Tracking with bd (beads)

**IMPORTANT**: This project uses **bd (beads)** for ALL issue tracking. Do NOT use markdown TODOs, task lists, or other tracking methods.

### Why bd?

- Dependency-aware: Track blockers and relationships between issues
- Git-friendly: Auto-syncs to JSONL for version control
- Agent-optimized: JSON output, ready work detection, discovered-from links
- Prevents duplicate tracking systems and confusion

### Quick Start

**Check for ready work:**
```bash
bd ready --json
```

**Create new issues:**
```bash
bd create "Issue title" -t bug|feature|task -p 0-4 --json
bd create "Issue title" -p 1 --deps discovered-from:bd-123 --json
bd create "Subtask" --parent <epic-id> --json  # Hierarchical subtask (gets ID like epic-id.1)
```

**Claim and update:**
```bash
bd update bd-42 --status in_progress --json
bd update bd-42 --priority 1 --json
```

**Complete work:**
```bash
bd close bd-42 --reason "Completed" --json
```

### Issue Types

- `bug` - Something broken
- `feature` - New functionality
- `task` - Work item (tests, docs, refactoring)
- `epic` - Large feature with subtasks
- `chore` - Maintenance (dependencies, tooling)

### Priorities

- `0` - Critical (security, data loss, broken builds)
- `1` - High (major features, important bugs)
- `2` - Medium (default, nice-to-have)
- `3` - Low (polish, optimization)
- `4` - Backlog (future ideas)

### Workflow for AI Agents

1. **Check ready work**: `bd ready` shows unblocked issues
2. **Claim your task**: `bd update <id> --status in_progress`
3. **Work on it**: Implement, test, document
4. **Discover new work?** Create linked issue:
   - `bd create "Found bug" -p 1 --deps discovered-from:<parent-id>`
5. **Complete**: `bd close <id> --reason "Done"`
6. **Commit together**: Always commit the `.beads/issues.jsonl` file together with the code changes so issue state stays in sync with code state

### Auto-Sync

bd automatically syncs with git:
- Exports to `.beads/issues.jsonl` after changes (5s debounce)
- Imports from JSONL when newer (e.g., after `git pull`)
- No manual export/import needed!

### GitHub Copilot Integration

If using GitHub Copilot, also create `.github/copilot-instructions.md` for automatic instruction loading.
Run `bd onboard` to get the content, or see step 2 of the onboard instructions.


### Managing AI-Generated Planning Documents

AI assistants often create planning and design documents during development:
- PLAN.md, IMPLEMENTATION.md, ARCHITECTURE.md
- DESIGN.md, CODEBASE_SUMMARY.md, INTEGRATION_PLAN.md
- TESTING_GUIDE.md, TECHNICAL_DESIGN.md, and similar files

**Best Practice: Use a dedicated directory for these ephemeral files**

**Recommended approach:**
- Create a `history/` directory in the project root
- Store ALL AI-generated planning/design docs in `history/`
- Keep the repository root clean and focused on permanent project files
- Only access `history/` when explicitly asked to review past planning

**Example .gitignore entry (optional):**
```
# AI planning documents (ephemeral)
history/
```

**Benefits:**
- ✅ Clean repository root
- ✅ Clear separation between ephemeral and permanent documentation
- ✅ Easy to exclude from version control if desired
- ✅ Preserves planning history for archeological research
- ✅ Reduces noise when browsing the project

### CLI Help

Run `bd <command> --help` to see all available flags for any command.
For example: `bd create --help` shows `--parent`, `--deps`, `--assignee`, etc.

### Important Rules

- ✅ Use bd for ALL task tracking
- ✅ Always use `--json` flag for programmatic use
- ✅ Link discovered work with `discovered-from` dependencies
- ✅ Check `bd ready` before asking "what should I work on?"
- ✅ Store AI planning docs in `history/` directory
- ✅ Run `bd <cmd> --help` to discover available flags
- ❌ Do NOT create markdown TODO lists
- ❌ Do NOT use external issue trackers
- ❌ Do NOT duplicate tracking systems
- ❌ Do NOT clutter repo root with planning documents

For more details, see README.md and QUICKSTART.md.

## Landing the Plane Workflow

When the user says "let's land the plane", you MUST complete ALL steps below. The plane is NOT landed until git push succeeds.

MANDATORY WORKFLOW - COMPLETE ALL STEPS:

1. File beads issues for any remaining work that needs follow-up
2. Ensure all quality gates pass (only if code changes were made) - run tests, linters, builds (file P0 issues if broken)
3. Update beads issues - close finished work, update status
4. PUSH TO REMOTE - NON-NEGOTIABLE

# Pull first to catch any remote changes
git pull --rebase

# If conflicts in .beads/issues.jsonl, resolve thoughtfully:
#   - git checkout --theirs .beads/issues.jsonl (accept remote)
#   - bd import -i .beads/issues.jsonl (re-import)
#   - Or manual merge, then import

# Sync the database (exports to JSONL, commits)
bd sync

# MANDATORY: Push everything to remote
git push

# MANDATORY: Verify push succeeded
git status  # MUST show "up to date with origin/main"

5. Clean up git state
6. Verify clean state
7. Choose a follow-up issue for next session
8. Provide a prompt for the user to give to you in the next session

[Rest of the workflow details, adapted as above]

## Active Technologies
- TypeScript (ES2020+) + Phaser 3 (game engine), Tauri (desktop app), Vite (build tool) (001-bonus-wave)
- localStorage for player data persistence (001-bonus-wave)

## Recent Changes
- 001-bonus-wave: Added TypeScript (ES2020+) + Phaser 3 (game engine), Tauri (desktop app), Vite (build tool)
