# Folder-Level Frontmatter - Quick Start

## TL;DR

You can now configure TTS and other metadata at the folder level instead of repeating it in every file.

## Quick Example

**Before** (every file needed this):
```yaml
---
title: "My Post"
tts:
  enabled: true
  provider: openai
  voice: onyx
  enableSpeed: true
  enableProgress: true
  apiUrl: https://tts.supernal.ai
---
```

**After** (configure once per folder):

`docs/musings/building_code/config.yaml`:
```yaml
defaults:
  tts:
    enabled: true
    provider: openai
    voice: onyx
    enableSpeed: true
    enableProgress: true
    apiUrl: https://tts.supernal.ai
```

`docs/musings/building_code/my-post.md`:
```yaml
---
title: "My Post"
# TTS config inherited automatically!
---
```

## Override When Needed

```yaml
---
title: "Special Post"
tts:
  voice: nova  # Override just the voice
---
```

## Current Folder Configs

| Folder | Voice | When to Use |
|--------|-------|-------------|
| `docs/musings/building_code/` | onyx | Technical/coding content |
| `docs/musings/future/` | nova | Future-focused, energetic |
| `docs/musings/growing_corner/` | shimmer | Personal reflections |
| `docs/fiction/` | fable | Stories and narratives |
| `docs/projects/` | onyx | Project descriptions |
| `docs/about/` | shimmer | Personal information |

## Full Documentation

See [FOLDER_LEVEL_FRONTMATTER.md](./FOLDER_LEVEL_FRONTMATTER.md) for complete details.

