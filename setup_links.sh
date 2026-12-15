#!/usr/bin/env zsh

mkdir -p $HOME/.config
mkdir -p $HOME/.agents

# Link target to source unless something already exists there; existing links are never repointed
link_if_absent() {
    local source="$1" target="$2"

    if [[ -L "$target" ]]; then
        local current="$(readlink "$target")"
        if [[ "$current" != "$source" ]]; then
            echo "Warning: leaving $target pointing to $current instead of $source"
        fi
        return
    elif [[ -e "$target" ]]; then
        echo "Skipping $target since a file already exists there"
        return
    fi

    ln -s "$source" "$target"
}

# Files to symlink (source => target)
typeset -A files_to_link
files_to_link=(
    ["$HOME/dotfiles/git/gitignore_global"]="$HOME/.gitignore_global"
    ["$HOME/dotfiles/tmux/tmux.conf"]="$HOME/.tmux.conf"
    ["$HOME/dotfiles/zsh/starship.toml"]="$HOME/.config/starship.toml"
    ["$HOME/dotfiles/ffmpeg"]="$HOME/.ffmpeg"
    ["$HOME/dotfiles/nvim"]="$HOME/.config/nvim"
    ["$HOME/dotfiles/ghostty"]="$HOME/.config/ghostty"
    ["$HOME/dotfiles/vim/vim"]="$HOME/.vim"
    ["$HOME/dotfiles/vim/vimrc"]="$HOME/.vimrc"
    ["$HOME/dotfiles/elixir/iex.exs"]="$HOME/.iex.exs"
)

# Create symlinks
for source in ${(k)files_to_link}; do
    link_if_absent "$source" "${files_to_link[$source]}"
done

# Collect Claude Code profile directories: the default ~/.claude, any existing
# ~/.claude_* profiles, and any custom Claude homePath configured in T3 Code.
mkdir -p "$HOME/.codex" "$HOME/.claude" "$HOME/.gemini/config"
typeset -U claude_homes
claude_homes=("$HOME/.claude")
for claude_dir in "$HOME"/.claude_*(N/); do
    if [[ -f "$claude_dir/settings.json" || -f "$claude_dir/.claude.json" ]]; then
        claude_homes+=("${claude_dir%/}")
    fi
done
t3_settings="$HOME/.t3/userdata/settings.json"
if [[ -f "$t3_settings" ]] && command -v python3 >/dev/null 2>&1; then
    while IFS= read -r claude_home; do
        [[ -n "$claude_home" && -d "$claude_home" ]] && claude_homes+=("$claude_home")
    done < <(python3 - "$t3_settings" <<'PY'
import json, os, sys
try:
    with open(sys.argv[1], "r", encoding="utf-8") as f:
        data = json.load(f)
except Exception:
    sys.exit(0)
for inst in (data.get("providerInstances") or {}).values():
    if not isinstance(inst, dict) or inst.get("driver") != "claudeAgent":
        continue
    home_path = (inst.get("config") or {}).get("homePath")
    if isinstance(home_path, str) and home_path.strip():
        print(os.path.normpath(os.path.expanduser(home_path.strip())))
PY
    )
fi

# One set of global instructions, including existing alternate Claude profiles
# and T3's separate Antigravity config directories.
agent_instructions="$HOME/dotfiles/agents/AGENTS.md"
link_if_absent "$agent_instructions" "$HOME/.codex/AGENTS.md"
for claude_home in "${claude_homes[@]}"; do
    link_if_absent "$agent_instructions" "$claude_home/CLAUDE.md"
done
for config_dir in "$HOME/.gemini/config" "$HOME"/.t3/userdata/providers/antigravity/*/config(N/); do
    link_if_absent "$agent_instructions" "$config_dir/AGENTS.md"
done

# Link agent skills per-skill across provider global skill directories so public
# dotfiles skills and private homelab skills coexist:
# - ~/.agents/skills  (Codex, OpenCode, Cursor, etc. — Codex also reads ~/.codex/skills, so skip it to avoid duplicates)
# - ~/.claude/skills and any alternate Claude profile's skills/ (Claude Code)
# Antigravity (~/.gemini/config/) uses skills.json below instead of symlinks inside
# ~/.gemini/config/skills/, because T3 Code's Antigravity provider symlinks config/skills
# to ~/.gemini/config/skills and rejects read_file on per-skill symlinks escaping that tree.
skill_targets=(
    "$HOME/.agents/skills"
)
for claude_home in "${claude_homes[@]}"; do
    skill_targets+=("$claude_home/skills")
done

HOMELAB_REPO_DIR="$HOME/projects/homelab"
if [[ -f "$HOME/.config/homelab/config.env" ]]; then
    source "$HOME/.config/homelab/config.env"
    [[ -n "${HOMELAB_REPO_PATH:-}" ]] && HOMELAB_REPO_DIR="$HOMELAB_REPO_PATH"
fi

skill_roots=("$HOME/dotfiles/agent-skills")
[[ -d "$HOMELAB_REPO_DIR/skills" ]] && skill_roots+=("$HOMELAB_REPO_DIR/skills")

# Skills excluded from linking across all providers.
# Optional machine-local excludes can be added one per line in ~/.config/agent-skills-exclude
# (blank lines and # comments are ignored).
excluded_skills=(
    "unslop"
)
if [[ -f "$HOME/.config/agent-skills-exclude" ]]; then
    while IFS= read -r line || [[ -n "$line" ]]; do
        line="${line%%#*}"
        line="${line#"${line%%[![:space:]]*}"}"
        line="${line%"${line##*[![:space:]]}"}"
        [[ -n "$line" ]] && excluded_skills+=("$line")
    done < "$HOME/.config/agent-skills-exclude"
fi

for target_dir in "${skill_targets[@]}"; do
    if [[ -L "$target_dir" ]]; then
        echo "Replacing directory symlink $target_dir with per-skill symlink directory"
        rm "$target_dir"
    fi
    mkdir -p "$target_dir"

    # Remove any dangling symlinks in the target skills directory
    for existing in "$target_dir"/*(N@); do
        if [[ ! -e "$existing" ]]; then
            echo "Removing dangling skill symlink $existing"
            rm "$existing"
        fi
    done

    for root in "${skill_roots[@]}"; do
        for skill_dir in "$root"/*(N/); do
            [[ -f "$skill_dir/SKILL.md" ]] || continue
            skill_name="${skill_dir:t}"
            target_link="$target_dir/$skill_name"
            if (( ${excluded_skills[(Ie)$skill_name]} )); then
                if [[ -L "$target_link" && "$(readlink "$target_link")" == "$skill_dir" ]]; then
                    echo "Removing excluded skill symlink $target_link"
                    rm "$target_link"
                fi
                continue
            fi
            link_if_absent "$skill_dir" "$target_link"
        done
    done
done

# The send-it skill reads this to choose its review and landing rules.
workflow_profile="$HOME/.config/workflow/profile"
if [[ ! -f "$workflow_profile" ]]; then
    echo "No workflow profile set, so send-it will ask for one. To set it now:"
    echo "  mkdir -p ${workflow_profile:h} && echo personal > $workflow_profile   # or: work"
fi

# Antigravity / T3 Code's Antigravity provider: register real skill roots in
# ~/.gemini/config/skills.json and remove managed symlinks from ~/.gemini/config/skills
# so discovered skill paths resolve directly without crossing nested symlinks.
gemini_config_dir="$HOME/.gemini/config"
gemini_skills_dir="$gemini_config_dir/skills"
mkdir -p "$gemini_config_dir"

if [[ -d "$gemini_skills_dir" ]]; then
    for existing in "$gemini_skills_dir"/*(N@); do
        link_target="$(readlink "$existing")"
        if [[ ! -e "$existing" || "$link_target" == "$HOME/dotfiles/agent-skills/"* || "$link_target" == "$HOMELAB_REPO_DIR/skills/"* || "$link_target" == "$HOME/.agents/skills/"* ]]; then
            echo "Removing Antigravity skill symlink $existing (managed via skills.json)"
            rm "$existing"
        fi
    done
fi

# List canonical source repos first, plus any standalone (non-symlinked) skills
# installed directly into ~/.agents/skills (such as neon-*) via include_only so
# every discovered skill resolves to its direct, non-symlinked path.
standalone_agent_skills=()
if [[ -d "$HOME/.agents/skills" ]]; then
    for skill_dir in "$HOME/.agents/skills"/*(N/); do
        [[ -L "$skill_dir" ]] && continue
        [[ -f "$skill_dir/SKILL.md" ]] || continue
        skill_name="${skill_dir:t}"
        (( ${excluded_skills[(Ie)$skill_name]} )) && continue
        standalone_agent_skills+=("$skill_name")
    done
fi

json_escape() {
    local s="$1"
    s="${s//\\/\\\\}"
    s="${s//\"/\\\"}"
    printf '%s' "$s"
}

json_string_array() {
    local first=1 item
    printf '['
    for item in "$@"; do
        (( first )) || printf ', '
        first=0
        printf '"%s"' "$(json_escape "$item")"
    done
    printf ']'
}

{
    printf '{\n  "entries": [\n'
    first_entry=1
    for root in "${skill_roots[@]}"; do
        [[ -d "$root" ]] || continue
        (( first_entry )) || printf ',\n'
        first_entry=0
        printf '    {\n      "path": "%s"' "$(json_escape "$root")"
        if (( ${#excluded_skills[@]} > 0 )); then
            printf ',\n      "exclude": '
            json_string_array "${excluded_skills[@]}"
        fi
        printf '\n    }'
    done
    if (( ${#standalone_agent_skills[@]} > 0 )); then
        (( first_entry )) || printf ',\n'
        first_entry=0
        printf '    {\n      "path": "%s",\n      "include_only": ' "$(json_escape "$HOME/.agents/skills")"
        json_string_array "${standalone_agent_skills[@]}"
        printf '\n    }'
    fi
    printf '\n  ]\n}\n'
} > "$gemini_config_dir/skills.json"

# Files to create with content
typeset -A files_to_create
files_to_create=(
    ["$HOME/.gitconfig"]="[include]
    path = $HOME/dotfiles/git/gitconfig"
    ["$HOME/.zshrc"]="# Customize the path as you need
export PATH=\$PATH:\$HOME/bin

source ~/dotfiles/zsh/zshrc

# Import ssh identities for this machine
ssh-add \$HOME/.ssh/id_rsa"
    ["$HOME/.aliases"]="source \$HOME/dotfiles/zsh/aliases"
)

# Create files with content
for target in ${(k)files_to_create}; do
    content="${files_to_create[$target]}"
    
    # If switching .gitconfig from a symlink to a file
    if [[ "$target" == "$HOME/.gitconfig" && -L "$target" ]]; then
        echo "Removing symlink at $target to replace with file"
        rm "$target"
    fi

    if [[ -e "$target" ]]; then
        echo "Skipping $target since a file already exists there"
        continue
    fi
    
    echo "$content" > "$target"
done 
