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

# Link agent skills per-skill across all provider global skill directories so public
# dotfiles skills and private homelab skills coexist:
# - ~/.agents/skills         (Codex, OpenCode, Cursor, etc. — Codex also reads ~/.codex/skills, so skip it to avoid duplicates)
# - ~/.claude/skills         (Claude Code)
# - ~/.gemini/config/skills  (Antigravity / T3 Code's Antigravity provider)
skill_targets=(
    "$HOME/.agents/skills"
    "$HOME/.claude/skills"
    "$HOME/.gemini/config/skills"
)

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
