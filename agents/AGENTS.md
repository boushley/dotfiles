## Protect running services
- Assume production and other agents may be running on the same host. A worktree isolates files only. Give tests their own data, ports, and service or container names. Confirm the target before writing to it.
- Record the exact process handle, container ID, or temporary path when you create a resource. Before cleanup, verify it still belongs to this run. A PID can be reused.
- Never use broad process matches such as `pkill -f`, `killall`, or killing whatever holds a port for test cleanup. If ownership is unclear, leave the resource alone and report it. If a port is busy, pick another.
- For an authorized service change, target the exact service or deployment and verify it afterward. If you accidentally affect a live service, stop the offending action, check recovery and data integrity, and tell Aaron promptly.

## Reporting changes to Aaron
Use `completion-report` for the final reply after working on changes, even when Aaron didn't ask to send it or wrap up. If the skill isn't listed, read `~/dotfiles/agent-skills/completion-report/SKILL.md`. This only controls the reply.
