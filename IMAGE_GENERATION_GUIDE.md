# Image Generation Guide

This guide covers the automated image generation system for markdown files in this blog project. The system can detect missing images, generate them using AI, and manage frontmatter image references.

## Overview

The image generation script (`src/utils/imageGeneration.ts`) provides three main functions:

1. **Generate images from text prompts** (`prompt` command)
2. **Detect and generate missing images in markdown files** (`markdown` command)  
3. **Audit and fix frontmatter image references** (`audit` command)

## Prerequisites

### Required Environment Variables

Create a `.env.local` file with:

```bash
GEMINI_API_KEY=your_gemini_api_key_here
```

### Node.js Version

The script uses Google's Gemini API which requires Node.js v18 or v20. If you're using Node.js v24, you may encounter compatibility issues.

## Commands

### 1. Prompt Command - Generate Images from Text

Generate images directly from a text prompt.

```bash
npx tsx src/utils/imageGeneration.ts prompt "A serene mountain landscape at sunset" [numImages] [options]
```

**Parameters:**
- `prompt`: Text description of the image to generate
- `numImages`: (optional) Number of image variations to generate (default: 3)

**Options:**
- `--dry-run`: Show what would be generated without actually creating images
- `--force`: Overwrite existing images

**Examples:**
```bash
# Generate 3 variations of a mountain scene
npx tsx src/utils/imageGeneration.ts prompt "A serene mountain landscape at sunset"

# Generate 5 variations
npx tsx src/utils/imageGeneration.ts prompt "Abstract technology concept" 5

# Dry run to see what would be generated
npx tsx src/utils/imageGeneration.ts prompt "Space exploration" --dry-run
```

### 2. Markdown Command - Process Markdown Files

Scan markdown files for missing images and generate them automatically.

```bash
npx tsx src/utils/imageGeneration.ts markdown <directory> [numImages] [options]
```

**Parameters:**
- `directory`: Path to scan for markdown files (can be a single file or directory)
- `numImages`: (optional) Number of image variations per missing image (default: 3)

**Options:**
- `--dry-run`: Show what would be generated without creating images
- `--frontmatter-only`: Only process missing frontmatter coverImage files
- `--content-only`: Only process empty image references in content
- `--force`: Overwrite existing images

**What it detects:**
- Missing frontmatter `coverImage` files
- Frontmatter with `null` or empty coverImage URLs
- Empty markdown image references: `![description]()`
- Missing files referenced in existing image tags

**Examples:**
```bash
# Process all markdown files in docs/musings directory
npx tsx src/utils/imageGeneration.ts markdown docs/musings

# Dry run to see what would be processed
npx tsx src/utils/imageGeneration.ts markdown docs/musings --dry-run

# Process single file
npx tsx src/utils/imageGeneration.ts markdown docs/about/index.md

# Only generate frontmatter cover images
npx tsx src/utils/imageGeneration.ts markdown docs/musings --frontmatter-only

# Only generate content images
npx tsx src/utils/imageGeneration.ts markdown docs/musings --content-only
```

### 3. Audit Command - Fix Frontmatter Issues

Audit markdown files for frontmatter image issues and optionally fix them.

```bash
npx tsx src/utils/imageGeneration.ts audit <directory>
```

**What it checks:**
- Files missing `coverImage` field entirely
- Files with `coverImage: null` or empty URLs
- Files with coverImage pointing to non-existent files
- Files with valid coverImages and existing files

**What it can fix:**
- Add missing `coverImage` fields
- Replace `null` coverImage URLs with proper paths
- Create `images` directories if needed

**Example:**
```bash
# Audit all files in existence_physics_and_life directory
npx tsx src/utils/imageGeneration.ts audit docs/musings/existence_physics_and_life

# Sample output:
# ✅ File: daily_entropy.md - Has valid coverImage
# ❌ File: responsibility.md - Has coverImage with null URL - needs fixing  
# ⚠️  File: rm_rf_test.md - Has coverImage but file missing
#
# Would you like to add the missing coverImage fields? (y/N)
```

## Image Detection Logic

### Frontmatter Detection

The system detects several frontmatter `coverImage` formats:

```yaml
# String format
coverImage: ./images/cover.png

# Object format  
coverImage:
  url: ./images/cover.png
  alt: Description of image
  caption: Image caption

# Problematic formats that need fixing
coverImage:
  url: null          # ❌ Detected as missing
  
coverImage: ""       # ❌ Detected as missing
```

### Content Image Detection

Detects empty image references in markdown content:

```markdown
# These will be detected as needing images:
![Illustration of concept]()
![Diagram showing process]("")

# These are valid (won't be processed):
![Existing image](./images/diagram.png)
![External image](https://example.com/image.jpg)
```

### Special Pattern Detection

Also detects diagram patterns that might need visualization:

```markdown
```mermaid
graph TD;
    A-->B;
```

```plantuml
@startuml
Alice -> Bob: Hello
@enduml
```

<!-- image: Description of needed image -->
```

## Output Directories

Images are saved to appropriate directories based on context:

- **Frontmatter images**: Saved to `images/` directory relative to the markdown file
- **Content images**: Saved to `images/` directory relative to the markdown file
- **Prompt command**: Saved to `generated_images/` directory (configurable)

## Image Naming

- **Frontmatter images**: Named based on the markdown filename or specified filename
- **Content images**: Named based on the alt text description
- **Prompt images**: Named with specified filename or default pattern

## Style Guides

The system looks for style guide files to maintain consistent image generation:

1. **Global style**: `docs/global_image_style.txt`
2. **Local style**: `{output_directory}/image_style.txt`

If found, these style instructions are appended to image generation prompts.

## Common Workflows

### Fix All Issues in a Directory

```bash
# 1. First audit to see what needs fixing
npx tsx src/utils/imageGeneration.ts audit docs/musings/existence_physics_and_life

# 2. Fix frontmatter issues (interactive)
npx tsx src/utils/imageGeneration.ts audit docs/musings/existence_physics_and_life
# Answer 'y' when prompted to fix frontmatter

# 3. Generate missing images
npx tsx src/utils/imageGeneration.ts markdown docs/musings/existence_physics_and_life

# 4. Verify everything is fixed
npx tsx src/utils/imageGeneration.ts audit docs/musings/existence_physics_and_life
```

### Process New Content

```bash
# For new markdown files, generate any missing images
npx tsx src/utils/imageGeneration.ts markdown docs/new-article.md

# Or preview what would be generated
npx tsx src/utils/imageGeneration.ts markdown docs/new-article.md --dry-run
```

### Batch Process Multiple Directories

```bash
# Process all musings
npx tsx src/utils/imageGeneration.ts markdown docs/musings

# Process all content
npx tsx src/utils/imageGeneration.ts markdown docs
```

## Error Handling

### Common Errors

**"GoogleGenAI not available"**
- Usually indicates Node.js v24 compatibility issues
- Try using Node.js v18 or v20

**"GEMINI_API_KEY not found"**
- Add your Gemini API key to `.env.local`

**"No frontmatter found"**
- The markdown file doesn't have proper frontmatter structure
- Ensure frontmatter is wrapped in `---` at the top of the file

### Debug Output

Use `--dry-run` flag to see what the script would do without making changes:

```bash
npx tsx src/utils/imageGeneration.ts markdown docs/musings --dry-run
```

This shows:
- How many files were processed
- How many image tasks were found
- What images would be generated
- Total number of variations

## Configuration

### Default Settings

```typescript
defaultOptions = {
  outputDir: "generated_images",
  outputFilename: "gemini-image", 
  numImages: 3,
  dryRun: false
}
```

### Customizing Output

Most settings can be overridden via command line options:

```bash
# Generate 5 variations instead of 3
npx tsx src/utils/imageGeneration.ts markdown docs/musings 5

# Force overwrite existing images
npx tsx src/utils/imageGeneration.ts markdown docs/musings --force
```

## Advanced Usage

### Processing Specific Types Only

```bash
# Only fix frontmatter coverImages
npx tsx src/utils/imageGeneration.ts markdown docs/musings --frontmatter-only

# Only generate content images (skip frontmatter)
npx tsx src/utils/imageGeneration.ts markdown docs/musings --content-only
```

### Combining with Other Tools

```bash
# Generate images then build the site
npx tsx src/utils/imageGeneration.ts markdown docs/musings && npm run build

# Process and then commit changes
npx tsx src/utils/imageGeneration.ts audit docs/musings && \
npx tsx src/utils/imageGeneration.ts markdown docs/musings && \
git add . && git commit -m "Add missing images"
```

## Troubleshooting

### Images Not Being Detected

1. Check frontmatter format is correct
2. Ensure `coverImage` field exists (even if null)
3. Verify markdown image syntax: `![alt text](url)`
4. Use `--dry-run` to see what's being detected

### Images Not Being Generated

1. Check `.env.local` has valid `GEMINI_API_KEY`
2. Verify Node.js version (v18 or v20 recommended)
3. Check API quota/rate limits
4. Use `--force` to overwrite existing files

### Frontmatter Not Being Fixed

1. Use `audit` command instead of `markdown` command
2. Ensure frontmatter has proper YAML syntax
3. Check file permissions for writing

## Integration with Build Process

Consider adding image generation to your build pipeline:

```json
{
  "scripts": {
    "prebuild": "npx tsx src/utils/imageGeneration.ts audit docs --dry-run",
    "generate-images": "npx tsx src/utils/imageGeneration.ts markdown docs",
    "build": "next build"
  }
}
```

This ensures images are generated before building the site. 