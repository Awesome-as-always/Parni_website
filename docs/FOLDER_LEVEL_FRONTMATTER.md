# Folder-Level Frontmatter Inheritance

This document describes the folder-level frontmatter inheritance system that allows you to configure default metadata for all markdown files within a directory hierarchy.

## Overview

The folder-level frontmatter inheritance system allows you to:

1. **Define defaults once** at the folder level instead of repeating them in every file
2. **Inherit settings hierarchically** from parent directories to child directories
3. **Override selectively** in individual files when needed
4. **Maintain backward compatibility** with existing file-level frontmatter

This is particularly useful for configurations like TTS (Text-to-Speech) settings, categories, tags, and other metadata that apply consistently across sections of your site.

## Architecture

### Configuration Cascade

The system implements a hierarchical configuration cascade:

```
docs/config.yaml (site-wide defaults)
  ↓ (merged into)
docs/musings/config.yaml (section defaults)
  ↓ (merged into)
docs/musings/building_code/config.yaml (subsection defaults)
  ↓ (merged into)
docs/musings/building_code/my-post.md (file-level frontmatter)
```

### Merge Strategy

- **Deep merge** for nested objects (like `tts` configuration)
- **Complete override** for primitive values and arrays
- **File-level always wins** - explicit file frontmatter takes final precedence
- **Null-safe** - undefined or null values don't override parent defaults

## File Structure

### Folder Config File Format

Create a `config.yaml` file in any directory:

```yaml
# docs/musings/building_code/config.yaml
defaults:
  # TTS Configuration
  tts:
    enabled: true
    provider: openai
    voice: onyx
    enableSpeed: true
    enableProgress: true
    apiUrl: https://tts.supernal.ai
  
  # Default categories
  categories:
    - Technology
  
  # Common tags
  tags:
    - ai
    - technology
```

### File Frontmatter

Individual markdown files can override any default:

```yaml
---
title: "My Specific Post"
date: 2025-01-15
# TTS voice overridden, but other TTS settings inherited
tts:
  voice: nova
# Add more tags (these DON'T merge, they replace)
tags:
  - ai
  - specific-topic
---
```

## Usage Examples

### Example 1: Full Inheritance

**Folder config** (`docs/projects/config.yaml`):
```yaml
defaults:
  tts:
    enabled: true
    provider: openai
    voice: onyx
    enableSpeed: true
  categories:
    - Projects
```

**File frontmatter** (`docs/projects/my-project.md`):
```yaml
---
title: "My Project"
date: 2025-01-15
# No TTS specified - inherits all TTS settings from folder config
---
```

**Resulting metadata**:
```yaml
title: "My Project"
date: 2025-01-15
tts:
  enabled: true
  provider: openai
  voice: onyx
  enableSpeed: true
categories:
  - Projects
```

### Example 2: Partial Override

**Folder config** (`docs/fiction/config.yaml`):
```yaml
defaults:
  tts:
    enabled: true
    provider: openai
    voice: fable
    speed: 1.0
    enableSpeed: true
  categories:
    - Fiction
```

**File frontmatter** (`docs/fiction/my-story.md`):
```yaml
---
title: "My Story"
tts:
  voice: shimmer  # Override just the voice
  speed: 0.9      # Override just the speed
---
```

**Resulting metadata**:
```yaml
title: "My Story"
tts:
  enabled: true      # inherited
  provider: openai   # inherited
  voice: shimmer     # overridden
  speed: 0.9        # overridden
  enableSpeed: true  # inherited
categories:
  - Fiction          # inherited
```

### Example 3: Complete Disable

**File frontmatter** (disable inherited TTS):
```yaml
---
title: "Special Post Without TTS"
tts:
  enabled: false  # Explicitly disable
---
```

## Implementation Details

### Core Components

1. **`frontmatter-merge.ts`**: Deep merge utility for combining configs
   - Handles nested object merging
   - Preserves arrays and primitives
   - Null-safe operations

2. **`pages-config.ts`**: Config file reading and caching
   - `collectFolderConfigs()`: Walks directory tree collecting configs
   - `readFolderConfig()`: Reads individual config.yaml files
   - Implements caching (1 hour production, 5 min dev)

3. **`index.ts`**: Integration into content processing
   - Modified `processMarkdownFile()` to apply inheritance
   - Merges configs from general to specific
   - Applies file frontmatter last

### Caching

Folder configs are cached to minimize filesystem reads:

- **Production**: 1 hour TTL
- **Development**: 5 minutes TTL
- Cache key: `folder-config:{dirPath}`

To clear cache programmatically:
```typescript
import { clearFolderConfigCache } from '@/lib/content/pages-config';
clearFolderConfigCache();
```

## Configuration Files Created

The following folder configs have been created with sensible defaults:

1. **`docs/musings/building_code/config.yaml`**
   - Voice: `onyx` (technical/authoritative)
   - Categories: Technology
   - Tags: ai, technology

2. **`docs/musings/future/config.yaml`**
   - Voice: `nova` (energetic/enthusiastic)
   - Categories: Future
   - Tags: future, innovation

3. **`docs/musings/growing_corner/config.yaml`**
   - Voice: `shimmer` (warm/friendly)
   - Categories: Personal
   - Tags: growing_corner, philosophy

4. **`docs/fiction/config.yaml`**
   - Voice: `fable` (expressive/storytelling)
   - ContentType: story
   - Categories: Fiction
   - Tags: fiction, narrative

5. **`docs/projects/config.yaml`**
   - Voice: `onyx` (professional/technical)
   - Categories: Projects
   - Tags: projects

6. **`docs/about/config.yaml`**
   - Voice: `shimmer` (personal/friendly)
   - Categories: About

## Migration Guide

### For New Content

Simply create markdown files without TTS configuration - they will automatically inherit from the folder config.

### For Existing Content

You have two options:

1. **Keep existing configs** - File-level frontmatter will override folder defaults (no changes needed)
2. **Remove redundant configs** - Delete TTS blocks that match folder defaults

To find files with redundant TTS configs:
```bash
# Find files with TTS enabled in building_code
grep -r "tts:" docs/musings/building_code/*.md
```

### Gradual Migration Script

If you want to remove redundant TTS configs, you can create a script:

```javascript
// scripts/remove-redundant-tts.js
const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');

function removeTTSIfMatchesDefault(filePath, defaultTTS) {
  const content = fs.readFileSync(filePath, 'utf8');
  const { data, content: markdown } = matter(content);
  
  // Check if file TTS matches defaults exactly
  if (JSON.stringify(data.tts) === JSON.stringify(defaultTTS)) {
    delete data.tts;
    const newContent = matter.stringify(markdown, data);
    fs.writeFileSync(filePath, newContent);
    console.log(`Removed redundant TTS from ${filePath}`);
  }
}
```

## Best Practices

### 1. Organize by Voice/Style

Group content by the voice or style it needs, using folder structure to match:

```
docs/
  ├── technical/     (onyx voice)
  ├── personal/      (shimmer voice)
  └── storytelling/  (fable voice)
```

### 2. Keep Configs DRY

- Define broad defaults at parent levels
- Override specifics at child levels
- Only specify in files what's unique to that file

### 3. Document Your Defaults

Add comments to config.yaml files explaining why certain defaults are chosen:

```yaml
defaults:
  tts:
    voice: onyx  # Technical voice for code-focused content
```

### 4. Test Inheritance

After creating folder configs, test a few files to ensure they inherit correctly:

```bash
npm run build
# Check build output for any errors
```

## Troubleshooting

### Config Not Being Applied

1. **Check file location**: Config must be named `config.yaml` exactly
2. **Check YAML syntax**: Run through a YAML validator
3. **Clear cache**: Restart dev server or clear cache in production
4. **Check logs**: Look for parsing errors in build output

### Unexpected Values

1. **Check merge order**: File-level always wins over folder-level
2. **Check parent configs**: Values might be inherited from parent directories
3. **Check for typos**: Field names must match exactly (e.g., `tts` not `TTS`)

### Performance Issues

1. **Caching is enabled**: Configs are cached automatically
2. **Minimize config files**: Don't create config.yaml in every subdirectory
3. **Use parent configs**: Leverage inheritance instead of duplicating

## Technical Reference

### Type Definitions

```typescript
// PagesConfig with defaults support
export interface PagesConfig {
  nav?: string[];
  title?: string;
  order?: number;
  hide?: string[];
  defaults?: Partial<PostMetadata>;  // New: folder-level defaults
}
```

### API Functions

```typescript
// Collect all configs from file path up to docs root
collectFolderConfigs(filePath: string): Promise<PagesConfig[]>

// Read a single folder config
readFolderConfig(dirPath: string): Promise<PagesConfig | null>

// Merge frontmatter with inheritance
mergeFrontmatter(
  defaults: Partial<PostMetadata>,
  fileFrontmatter: PostMetadata
): PostMetadata

// Clear folder config cache
clearFolderConfigCache(): void
```

## Future Enhancements

Potential future improvements:

1. **Config validation**: Validate config.yaml schemas at build time
2. **Config testing**: Test utility to preview merged frontmatter
3. **Config documentation**: Auto-generate documentation from configs
4. **Config UI**: Web UI to manage folder configs
5. **Config inheritance visualization**: Tool to show which configs apply where

## Related Documentation

- [TTS Widget Configuration](./docs/frontmatter_template.yaml#L131-L144)
- [Content Structure](./README.md)
- [Frontmatter Template](./docs/frontmatter_template.yaml)

## Changelog

### 2025-01-15 - Initial Implementation

- Added folder-level config support via `config.yaml` files
- Implemented hierarchical merging with deep merge for objects
- Created folder configs for main sections (building_code, future, fiction, etc.)
- Added caching for performance (1h prod, 5min dev)
- Backward compatible with existing file-level frontmatter

