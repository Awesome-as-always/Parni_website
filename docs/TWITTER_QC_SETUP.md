# Twitter QC Setup

This project includes a Twitter character limit quality control (QC) system to ensure Twitter blurbs in frontmatter don't exceed the 280-character limit.

## How It Works

### 1. Build Process (Non-blocking)
- Twitter QC runs during the build process but **does not fail the build**
- Issues are logged as warnings but the build continues
- This ensures production deployments are not blocked by content issues

### 2. Pre-commit Hook (Blocking)
- A Git pre-commit hook runs Twitter QC before each commit
- **Commits are blocked** if there are character limit violations
- This prevents bad content from being committed to the repository

## Usage

### Normal Commit (with QC check)
```bash
git add .
git commit -m "Your commit message"
```

If there are Twitter QC issues, the commit will be blocked with helpful output showing:
- Which files have issues
- How many characters over the limit
- Suggestions for fixing the issues

### Bypass QC Check (when needed)
```bash
git commit --no-verify -m "Your commit message"
```

Use `--no-verify` to bypass the pre-commit hook when:
- You need to commit urgently and will fix content issues later
- You're working on non-content changes that shouldn't be blocked
- You're committing work-in-progress that will be refined later

## Files with Current Issues

The following files currently have Twitter blurbs that exceed the character limit:

1. `docs/musings/the_future/divine_forgiveness_vs_artificial_substitutes.md` (10 chars over)
2. `docs/musings/training_your_replacement.md` (32 chars over)

## Fixing Twitter QC Issues

To fix character limit violations:

1. **Shorten the blurb** to fit within 256 characters (24 chars reserved for URL)
2. **Use abbreviations** and remove unnecessary words
3. **Use emoji** to replace words (🚀 for "launch", 💡 for "idea")
4. **Break complex ideas** into multiple tweets or threads

## Technical Details

- **Character Limit**: 280 characters total
- **URL Reservation**: 24 characters reserved for shortened URLs
- **Effective Limit**: 256 characters for the actual blurb text
- **Build Script**: `scripts/optimize-build.js` (non-blocking)
- **Pre-commit Hook**: `.git/hooks/pre-commit` (blocking)
- **QC Script**: `scripts/twitter-qc.js`

## Scripts

- `npm run twitter:qc` - Run Twitter QC check manually
- `node scripts/twitter-qc.js` - Run Twitter QC check directly 