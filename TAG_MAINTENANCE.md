# Tag Maintenance Guide

This guide documents the tag system improvements and provides instructions for ongoing tag maintenance.

## Overview

The blog's tag system has been optimized to provide a clean, consistent user experience by:
- Filtering out low-frequency noise tags (showing only tags with ≥5 uses)
- Normalizing tag cases for consistency
- Consolidating duplicate and related tags
- Removing overly specific single-use tags

## Current System Status

### Tag Statistics (After Cleanup)
- **Total unique tags**: 451 (down from 545)
- **Tags displayed to users**: 38 (with frequency ≥5)
- **Tag usage coverage**: 49.1% of all tag usage captured by displayed tags
- **Average tags per post**: 7.73

### Top Tags
1. Education (59 uses)
2. Science (52 uses) 
3. AI (49 uses)
4. Technology (39 uses)
5. Children (31 uses)
6. Philosophy (25 uses)
7. Music (25 uses)
8. Future (22 uses)
9. Physics (19 uses)
10. Biology (19 uses)

## Configuration

### Frequency Threshold
The minimum tag frequency is controlled in `/src/lib/content/blog-config.ts`:

```typescript
const blogConfig: BlogConfig = {
  // ... other config
  minTagFrequency: 5,  // Only show tags with 5+ uses
  // ... other config
};
```

### Tag Normalization
Tags are automatically normalized using proper case (first letter capitalized, rest lowercase) in `/src/lib/content/tags.ts`.

## Maintenance Tools

### 1. Tag Analysis (`scripts/analyze-tags.js`)
Provides comprehensive tag statistics and frequency distribution.

```bash
node scripts/analyze-tags.js
```

**Output includes:**
- Total tag counts and usage
- Frequency distribution
- Top most-used tags
- Single-use tags (potential noise)
- Recommendations for frequency thresholds

### 2. Tag Cleanup Analyzer (`scripts/tag-cleanup-analyzer.js`)
Identifies tag quality issues requiring cleanup.

```bash
node scripts/tag-cleanup-analyzer.js
```

**Identifies:**
- Duplicate tags (same tag, different cases)
- Low frequency noise tags
- Potential typos
- Overly specific tags
- Empty/invalid tags

**Output:** Detailed analysis saved to `logs/tag-cleanup-analysis.json`

### 3. Automated Tag Cleanup (`scripts/automated-tag-cleanup.js`)
Programmatically fixes identified tag issues.

```bash
# Dry run (preview changes)
node scripts/automated-tag-cleanup.js

# Execute changes
node scripts/automated-tag-cleanup.js --execute
```

**Cleanup Actions:**
- **Case normalization**: `"education"` → `"Education"`
- **Typo correction**: `"Faction"` → `"Fiction"`
- **Semantic consolidation**: `"AI"`, `"Artificial Intelligence"` → `"Ai"`
- **Noise removal**: Single-use overly specific tags
- **Broadening**: `"Human-computer interaction"` → `"Technology"`

**Output:** Results saved to `logs/tag-cleanup-results.json`

## Regular Maintenance Workflow

### Monthly Review (Recommended)
1. **Analyze current state**:
   ```bash
   node scripts/analyze-tags.js
   ```

2. **Identify issues**:
   ```bash
   node scripts/tag-cleanup-analyzer.js
   ```

3. **Preview cleanup**:
   ```bash
   node scripts/automated-tag-cleanup.js
   ```

4. **Apply fixes** (if satisfied with preview):
   ```bash
   node scripts/automated-tag-cleanup.js --execute
   ```

5. **Verify results**:
   ```bash
   npm run build
   node scripts/analyze-tags.js
   ```

### Adding New Content
When adding new blog posts:

1. **Use existing tags when possible** - Check current top tags first
2. **Follow naming conventions** - Use proper case (e.g., "Education", not "education")
3. **Avoid overly specific tags** - Use broader categories when possible
4. **Limit tags per post** - Aim for 3-8 relevant tags maximum

### Adjusting Frequency Threshold
If you want to show more or fewer tags:

1. **Edit config**: Change `minTagFrequency` in `/src/lib/content/blog-config.ts`
2. **Common values**:
   - `3`: Shows 78 tags (17.3% of total)
   - `5`: Shows 38 tags (8.4% of total) - **Current setting**
   - `10`: Shows 13 tags (2.9% of total)
3. **Test**: Run `npm run build` to verify
4. **Analyze impact**: Run `node scripts/analyze-tags.js`

## Tag Quality Guidelines

### Good Tags
- **Broad categories**: "Education", "Science", "Technology"
- **Core topics**: "AI", "Biology", "Physics", "Philosophy"
- **Target audiences**: "Children", "Researchers"
- **Content types**: "Fiction", "Music"

### Avoid
- **Overly specific**: "Human-computer-interaction-in-educational-settings"
- **Single use technical terms**: "Curry-howard-correspondence"
- **Inconsistent casing**: "education" vs "Education"
- **Typos**: "Artifical Intelligence"
- **Redundant variants**: "AI", "Artificial Intelligence", "Machine Learning" (use "AI")

## File Structure

```
├── scripts/
│   ├── analyze-tags.js              # Tag frequency analysis
│   ├── tag-cleanup-analyzer.js      # Issue identification
│   └── automated-tag-cleanup.js     # Automated cleanup
├── src/lib/content/
│   ├── blog-config.ts              # Configuration (minTagFrequency)
│   └── tags.ts                     # Tag processing logic
├── logs/
│   ├── tag-analysis.json           # Latest analysis results
│   ├── tag-cleanup-analysis.json   # Latest cleanup analysis
│   └── tag-cleanup-results.json    # Latest cleanup results
└── TAG_MAINTENANCE.md              # This file
```

## Implementation Details

### Tag Processing Flow
1. **Content Loading**: Posts loaded from markdown files
2. **Tag Extraction**: Tags and categories extracted from frontmatter
3. **Normalization**: Applied using `normalizeTag()` function
4. **Frequency Filtering**: Applied using `minTagFrequency` setting
5. **Display**: Only qualifying tags shown in UI

### API Endpoints
- `/api/blog/tags`: Returns filtered tag list for UI
- `/api/blog/posts`: Supports tag-based filtering

### Normalization Logic
```typescript
function normalizeTag(tag: string): string {
  if (!tag || typeof tag !== 'string') return '';
  
  const trimmed = tag.trim();
  if (!trimmed) return '';
  
  // Convert to proper case - capitalize first letter, lowercase the rest
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
}
```

## Troubleshooting

### Issue: Tags not appearing in UI
- **Check frequency**: Tag might have < 5 uses
- **Verify normalization**: Check for case inconsistencies
- **Build cache**: Try `npm run build` to refresh

### Issue: Duplicate tags still showing
- **Run cleanup**: `node scripts/automated-tag-cleanup.js --execute`
- **Check consolidation rules**: May need to add new rules

### Issue: Too many/few tags displayed
- **Adjust threshold**: Change `minTagFrequency` in blog config
- **Analyze impact**: Use `node scripts/analyze-tags.js`

## History

### Major Cleanup (2024)
- Reduced tags from 545 to 451 unique tags
- Eliminated all case duplication issues
- Implemented frequency-based filtering
- Created automated maintenance tools
- Consolidated semantically related tags

The tag system is now optimized for user experience while maintaining comprehensive content categorization.
