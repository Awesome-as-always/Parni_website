---
title: Terminal Commands and Aliases
subheader: Productivity-boosting shell aliases and functions for development
date: '2025-06-09'
description: >-
  A collection of useful terminal aliases and functions for git operations,
  development workflows, and general productivity
draft: false
contentType: tutorial
categories:
  - Technology
  - Development Tools
tags:
  - terminal
  - bash
  - zsh
  - git
  - aliases
  - productivity
  - development
mediaTypes:
  - text
bullets:
  - Git workflow aliases for faster version control
  - Development environment shortcuts
  - History search and navigation improvements
  - Conda environment management aliases
shareBlurbs:
  twitter: >-
    Save 9+ hours annually with these terminal aliases! From `gs` for git status
    to Docker shortcuts - boost your dev productivity instantly. #DevTools
    #Productivity #Terminal
  facebook: >-
    Just discovered how much time I waste typing the same long commands over and
    over. These terminal aliases could save you 9 hours of typing per year!
    What's your favorite dev productivity hack?
  linkedin: >-
    Developer productivity insight: Strategic terminal aliases can save 9+ hours
    annually while reducing cognitive load. Here's a comprehensive analysis of
    keystroke savings and collaboration trade-offs every dev team should
    consider.
  instagram: >-
    That moment when you realize you've been typing 'git status' 15 times a day
    for years 😅 These terminal shortcuts are game-changers! #DevLife
    #Productivity #Terminal #Git #Docker #Coding #TechTips #DeveloperLife
    #Shortcuts
coverImage:
  url: "./images/terminal_commands-1.png"
  alt: "Fingers typing so fast they are a blur on a keyboard, with a computer terminal glowing intensely and smoke coming out of the computer from the incredible speed of terminal command shortcuts and aliases being executed"
  caption: "When your terminal aliases are so efficient, your computer starts smoking"
---

# Terminal Commands and Aliases

## Purpose & Impact Analysis

This document contains a curated collection of terminal aliases and functions designed to streamline development workflows and improve productivity. These commands provide shortcuts for common operations including:

- **Git Operations**: Quick aliases for status, commits, pushes, pulls, and branch management
- **Development Environment**: Shortcuts for package installation, Jupyter notebooks, and build processes  
- **File Navigation**: Enhanced directory listing and file operations
- **History Management**: Improved command history search and navigation
- **Conda Environment**: Quick activation and deactivation of Python environments

### Keystroke & Time Savings Analysis

**Back-of-envelope calculations** for a typical developer using these aliases:

| Command | Original | Alias | Keys Saved | Daily Use | Keys/Day Saved |
|---------|----------|-------|------------|-----------|----------------|
| `git status` | 10 keys | `gs` (2 keys) | 8 keys | 15x | 120 keys |
| `git commit -am` | 14 keys | `gcam` (4 keys) | 10 keys | 8x | 80 keys |
| `git checkout` | 12 keys | `gco` (3 keys) | 9 keys | 5x | 45 keys |
| `conda activate` | 14 keys | `ca` (2 keys) | 12 keys | 3x | 36 keys |
| `jupyter-lab` | 11 keys | `jpn` (3 keys) | 8 keys | 2x | 16 keys |

**Total daily savings**: ~300 keystrokes  
**Weekly savings**: ~2,100 keystrokes  
**Annual savings**: ~109,000 keystrokes

**Time Impact**:
- Average typing speed: 40 WPM (200 characters/minute)
- Daily time saved: ~1.5 minutes
- Weekly time saved: ~10.5 minutes  
- **Annual time saved: ~9 hours** of pure typing time

*Note: This doesn't include cognitive load reduction and context switching benefits, which can multiply the actual productivity gains.*

### Important Pitfalls & Considerations

⚠️ **Critical Limitations**:

1. **AI Assistant Confusion**: ChatGPT, Claude, and other AI assistants **will not recognize these custom aliases**. When sharing commands or troubleshooting with AI, you must use full command names or explicitly explain your aliases.

2. **Team Collaboration Issues**: 
   - Colleagues won't understand your aliases in documentation or slack messages
   - Pair programming sessions require constant translation
   - Code review comments become unclear

3. **Muscle Memory Lock-in**: Heavy alias usage can make you helpless on unfamiliar systems (servers, colleagues' machines, Docker containers)

4. **Documentation Decay**: Scripts and documentation using aliases become cryptic to others and future-you

5. **Onboarding Friction**: New team members need to learn your custom shortcuts, creating knowledge silos

**Best Practices**:
- Keep a reference document (like this one) for team sharing
- Use standard commands in documentation and shared scripts  
- Gradually introduce aliases to teams rather than imposing them
- Consider using more intuitive aliases that others can guess (`gs` for git status vs obscure shortcuts)

The productivity gains are real, but the trade-offs in collaboration and portability should be carefully considered for your specific work environment.

## Commands

```bash
set -o ignoreeof

echo "Loading functionality from ~/.terminal_functions"

bindkey "^[[B" history-beginning-search-forward
bindkey "^[[A" history-beginning-search-backward

alias dt="ls -ltr"
alias ga="git add"
alias glh="git log | head -1 | cut -f2 -d' '"
alias glhc="glh | pbcopy"
alias gd="git diff"
alias gdn="git diff --name-only"
alias pull="git pull; python setup.py develop"
alias dev="python setup.py develop"
alias gd="git diff"
alias gp="git pull"
alias gb="git branch"
alias jpn="jupyter notebook"
alias jpl="jupyter-lab"
alias jpn="jupyter-lab"
alias gb="git branch"
alias gpush="git push"
alias gpull="git pull"
alias gf="git fetch"
alias gcam="git commit -am"
alias gs="git status"
alias gco="git checkout"
alias gdmno="git diff master --name-only"
alias gl="git log"
alias v="vim"
alias ca="conda activate"
alias cda="conda deactivate"
export BASH_SILENCE_DEPRECATION_WARNING=1

alias kk="kill -KILL"
function py() {
    ipython -c "$1"
}
function pyv() {
    ipython -c "import $1; print($1.__version__)"
}

alias nrb="npm run build"
alias nrd="npm run dev"

# AI SUGGESTED (I will use them now!)

# Docker shortcuts (very common in modern development)
alias d="docker"
alias dc="docker-compose"
alias dcup="docker-compose up"
alias dcdown="docker-compose down"
alias dps="docker ps"
alias dpsa="docker ps -a"
alias di="docker images"
alias dexec="docker exec -it"
alias dlogs="docker logs -f"

# Additional Git operations
alias gst="git stash"
alias gstp="git stash pop"
alias gstl="git stash list"
alias grb="git rebase"
alias grbi="git rebase -i"
alias gm="git merge"
alias gr="git remote -v"
alias gcp="git cherry-pick"
alias gundo="git reset --soft HEAD~1"  # Undo last commit but keep changes

# File operations and navigation
alias ll="ls -alF"
alias la="ls -A"
alias l="ls -CF"
alias ..="cd .."
alias ...="cd ../.."
alias ....="cd ../../.."
alias ~="cd ~"
alias -- -="cd -"  # Go back to previous directory

# System operations
alias h="history"
alias c="clear"
alias grep="grep --color=auto"
alias fgrep="fgrep --color=auto"
alias egrep="egrep --color=auto"
alias df="df -h"  # Human readable disk usage
alias du="du -h"  # Human readable directory usage
alias free="free -h"  # Human readable memory usage
alias ps="ps auxf"  # Better process listing
alias psg="ps aux | grep -v grep | grep -i"  # Search processes

# Text processing
alias count="wc -l"  # Count lines in file
alias json="python -m json.tool"  # Pretty print JSON
alias urlencode="python -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1]))'"
alias urldecode="python -c 'import sys, urllib.parse; print(urllib.parse.unquote(sys.argv[1]))'"

# Network utilities
alias myip="curl -s ifconfig.me"  # Get external IP
alias localip="ipconfig getifaddr en0"  # Get local IP (macOS)
alias ping="ping -c 5"  # Limit ping to 5 packets
alias ports="lsof -i -P | grep LISTEN"  # Show listening ports

# Development shortcuts
alias serve="python -m http.server 8000"  # Quick HTTP server
alias py3="python3"
alias pip3="python3 -m pip"
alias venv="python3 -m venv"
alias activate="source venv/bin/activate"  # Activate local venv
alias reload="source ~/.zshrc"  # Reload shell config

# Quick file editing
alias zshrc="vim ~/.zshrc"
alias bashrc="vim ~/.bashrc"
alias vimrc="vim ~/.vimrc"

# Process management
alias jobs="jobs -l"
alias kall="pkill -f"  # Kill processes by name

## 💬 What's Missing? Let's Connect!

Have a killer terminal alias that saves you tons of time? Discovered a productivity hack that should be in this list? I'd love to hear from you!

**Share your favorites:**
- Drop me a line on [Twitter/X](https://twitter.com/your_handle) with your best aliases
- Connect on [LinkedIn](https://linkedin.com/in/your_profile) to discuss productivity workflows  
- Email me at [your_email@domain.com](mailto:your_email@domain.com) with suggestions

**What I'm particularly interested in:**
- Language-specific aliases (Python, Rust, Go, etc.)
- Platform-specific shortcuts (Windows, Linux variations)
- Team workflow optimizations
- Creative time-savers I haven't thought of

Let's build the ultimate developer productivity toolkit together! Every suggestion helps create better workflows for the entire dev community.

*P.S. - If you implement these aliases and actually save those 9 hours annually, I'd love to hear your success story!* 🚀
