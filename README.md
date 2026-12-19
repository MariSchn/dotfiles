# dotfiles

My config files, in git so I don't lose them.

- `vscode/`: settings, keybindings, extension list
- `cursor/`: settings, keybindings, extension list
- `shell/`: `.zshrc`, `.profile`
- `agents/`: global `AGENTS.md`, skills and MCP servers, shared by Claude Code, Codex and Antigravity CLI.
- `raycast/`: Raycast config export and script commands. Not installed by the scripts: import `Raycast.rayconfig` in Raycast and add `raycast/scripts/` as a script directory.

## Setup

Run from the repo root on a new host:

```sh
./install.sh          # everything below
./install.sh --dry    # show what it would do
```

Or one part at a time:

```sh
./install-shell.sh       # .zshrc, .profile
./install-agents.sh      # AGENTS.md, skills and MCP servers for Claude Code, Codex, Antigravity and Pi
./install-editors.sh     # VS Code and Cursor settings and keybindings (macOS)
./install-extensions.sh  # VS Code and Cursor extensions
```

Agent instructions, skills and editor settings are symlinked into this repo, so edits on either side show up in `git diff`. Shell configs are copied once, so each host can change its copies without touching this public repo. Files that already exist and differ are skipped; `--force` overwrites them after moving the old version to `~/.dotfiles-backup/` (`--no-backup` skips that).

`agents/AGENTS.md` is linked to `~/.claude/CLAUDE.md`, `~/.codex/AGENTS.md` and `~/.gemini/config/AGENTS.md`, and each skill to `~/.claude/skills/`, `~/.agents/skills/` and `~/.gemini/config/skills/`.

Pi reads the shared `~/.agents/skills/` directory. The installer links `AGENTS.md` and copies `mcp.json` into `~/.pi/agent/` (or `$PI_CODING_AGENT_DIR` if set).

`--video` (on `install-agents.sh` or `install.sh`) also installs what the `explainer-video` skill needs: the pinned [HyperFrames](https://github.com/heygen-com/hyperframes) CLI (npm), its agent skills, and a Kokoro TTS venv in `~/.local/share/kokoro-tts` (uv).

`agents/mcp.json` lists local MCP servers in the usual `mcpServers` format. It is copied to `~/.gemini/config/mcp_config.json`, and each server is added to Claude Code (user scope) and Codex with their `mcp add` commands; existing servers with the same name are skipped unless `--force`.

Extensions:

```sh
./install-extensions.sh          # both editors
./install-extensions.sh cursor   # just one
./install-extensions.sh --dry    # show what it would do
```
