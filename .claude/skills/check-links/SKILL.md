---
name: check-links
description: Verify external links in markdown files, find broken URLs, research replacements, and apply fixes. Use when the user mentions broken links, link checking, citation verification, or wants to validate URLs in their docs.
allowed-tools: Bash, Read, Edit, Grep, Glob, Task, WebSearch, WebFetch, TodoWrite
argument-hint: "[file-or-directory] [--http-only] [--fix]"
---

# Link Checker Skill

Verify external links in markdown documentation files. Detect broken URLs (404s), research correct replacements, and apply fixes.

## Tool

The project has a link verifier at `scripts/link-verifier.js`.

### CLI Usage

```bash
# Check all docs
node scripts/link-verifier.js

# Check a single file
node scripts/link-verifier.js --file docs/path/to/file.md

# HTTP-only (skip AI relevance check, faster)
node scripts/link-verifier.js --http-only

# Ignore cache, re-check everything
node scripts/link-verifier.js --no-cache

# Report from cache only (instant)
node scripts/link-verifier.js --cache-only

# Verbose output
node scripts/link-verifier.js --verbose
```

### NPM Scripts

```bash
npm run links:verify          # Full check
npm run links:verify:http     # HTTP-only
npm run links:verify:cached   # Cache report only
```

### Cache

Results are cached at `docs/.link-verify-cache.json` (gitignored). HTTP status cached 7 days, relevance 30 days.

## Workflow

When the user invokes `/check-links $ARGUMENTS`:

### 1. Determine scope

- If `$ARGUMENTS` specifies a file or directory, check only those
- If `$ARGUMENTS` is empty, ask the user what to check or default to all docs
- If `--fix` is in arguments, automatically research and fix broken links after detection

### 2. Run the verifier

```bash
node scripts/link-verifier.js --http-only --file <target>
```

Start with `--http-only` for speed. Use full mode (with AI relevance) only if the user requests content verification.

### 3. Interpret results

Categorize each error:

| HTTP Status | Meaning | Action |
|-------------|---------|--------|
| **404** | Truly broken link | Research replacement URL |
| **403** | Bot protection (publishers) | Usually fine — verify manually if suspicious |
| **5xx** | Server error | Likely temporary — recheck later |
| **Timeout** | Slow server | Retry once, then flag |
| **302/301** | Redirect | Normal for DOIs — not an error |

**Known 403 sources (not broken):** SAGE, Springer, Elsevier, MIT Press, OUP, PNAS, Wiley, Taylor & Francis, Nature (some), IEEE. These publishers block automated requests.

### 4. Research replacements for true 404s

For each broken link, determine the type and apply the appropriate strategy:

#### DOI Links (`doi.org/10.xxxx/...`)
1. Search the DOI on [doi.org](https://doi.org) or CrossRef
2. Check if the DOI was updated or superseded
3. Try the publisher's catalog page directly
4. For books: verify publisher (OUP vs MIT Press vs Cambridge etc.) — DOI prefixes are publisher-specific

#### Academic papers
1. Search by title + author on Google Scholar
2. Check PubMed, Semantic Scholar, or arXiv
3. Prefer DOI links when available

#### Books
1. Search publisher catalog by ISBN or title
2. Google Books as fallback: `books.google.com/books?isbn=XXXXX`
3. DOI for books: check CrossRef with `api.crossref.org/works?query.bibliographic=TITLE`

#### Wikipedia
1. Verify the article title — Wikipedia renames articles
2. Check `en.wikipedia.org/wiki/TITLE` directly

#### General web pages
1. Check Wayback Machine: `web.archive.org/web/*/URL`
2. Search for the content by title/description

### 5. Apply fixes

For each replacement URL found:
1. Verify the new URL returns HTTP 200 (or 302 for DOIs)
2. Use the Edit tool to replace the old URL with the new one
3. Handle DOI parentheses: if a DOI contains `(` or `)`, URL-encode them as `%28` and `%29` in the markdown link

### 6. Report

After all fixes are applied, summarize:
- Total links checked
- Broken links found and fixed
- Remaining issues (403s noted as likely bot protection)
- Any links that couldn't be fixed (need manual attention)

## Common Patterns and Fixes

### DOI parentheses breaking markdown
Markdown link syntax `[text](url)` breaks when the URL contains literal parentheses.
```
Bad:  [paper](https://doi.org/10.1234/foo(99)bar)
Good: [paper](https://doi.org/10.1234/foo%2899%29bar)
```

### OUP book DOIs
Oxford University Press has deprecated `acprof:oso` DOI format. Try:
- `10.1093/oso/ISBNX.001.0001` (new format)
- `global.oup.com/academic/product/TITLE-ISBN` (catalog page, always works)

### CrossRef API for DOI lookup
```bash
curl -s "https://api.crossref.org/works?query.bibliographic=AUTHOR+TITLE&rows=3" | jq '.message.items[0].DOI'
```

### Verify a URL quickly
```bash
curl -sL -o /dev/null -w "%{http_code}" "URL"
```
