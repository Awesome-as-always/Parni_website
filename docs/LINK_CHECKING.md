# Link Checking System

This repository includes a comprehensive broken link checking system that validates both internal and external links in markdown files.

## Features

- **Internal Link Validation**: Checks that all internal `.md` links point to existing files
- **External Link Validation**: Verifies that external URLs are accessible (HTTP/HTTPS)
- **Smart Path Resolution**: Handles relative paths, absolute paths, and automatic `.md` extension detection
- **Caching**: Caches external URL checks to avoid redundant requests
- **Pre-commit Integration**: Automatically runs link checking during pre-commit workflow
- **GitHub Actions Integration**: Runs comprehensive link checking on pushes and PRs
- **Flexible Configuration**: Customizable timeout, skip patterns, and retry logic

## Usage

### Manual Link Checking

Run link checking manually using npm scripts:

```bash
# Check all links (internal and external)
npm run links:check

# Check only internal links (faster, good for development)
npm run links:check:internal

# Check only external links
npm run links:check:external
```

### Command Line Options

The link checker supports various command line options:

```bash
# Basic usage
node scripts/link-checker.js

# Skip external links (faster)
node scripts/link-checker.js --skip-external

# Specify custom docs directory
node scripts/link-checker.js --docs-dir content

# Set custom timeout for external links
node scripts/link-checker.js --timeout 5000

# Show help
node scripts/link-checker.js --help
```

### Pre-commit Integration

Link checking is automatically integrated into the pre-commit workflow:

1. Run `npm run precommit` to execute all pre-commit checks including link validation
2. Internal links are checked during pre-commit (external links are skipped to avoid delays)
3. Link check failures are reported as warnings but don't block commits

### GitHub Actions Integration

The link checker runs automatically in GitHub Actions:

- **Internal links**: Checked on every push and PR
- **External links**: Checked on every push and PR (with error tolerance)
- **Scheduled**: Weekly comprehensive link checking
- Results are logged in the action output for review

## Configuration

The link checker can be configured with various options:

### Skip Patterns

By default, the following link patterns are skipped:

- `mailto:` links
- `tel:` links
- Fragment links (`#section`)
- `localhost` and `127.0.0.1` URLs
- `javascript:` links

### Timeouts and Retries

- **Default timeout**: 10 seconds for external links
- **Default retries**: 2 attempts for failed external links
- **Progressive delays**: Increasing delay between retry attempts

## Link Types Supported

### Internal Links

- **Relative paths**: `./other-file.md`, `../parent-dir/file.md`
- **Absolute paths**: `/docs/section/file.md`
- **Auto extension**: Links to `./file` automatically check for `./file.md`
- **Index resolution**: Links to directories automatically check for `index.md`

### External Links

- **HTTP/HTTPS**: Standard web URLs
- **Status validation**: Checks for successful HTTP response codes (200-399)
- **Redirect handling**: Properly handles redirects

## Error Reporting

The link checker provides detailed error reports:

```
📊 Link Check Report
==================================================
📄 Files processed: 224
🔗 Total links found: 308
🏠 Internal links: 105
🌐 External links: 203

❌ Found 3 broken links:
--------------------------------------------------

1. docs/projects/example.md
   Link: ../contact.md
   Text: "contact me"
   Error: File not found: /path/to/contact.md

2. docs/about/index.md
   Link: https://example-broken-site.com
   Text: "External resource"
   Error: HTTP 404: Not Found
```

## Best Practices

### For Content Authors

1. **Use relative paths** for internal links when possible
2. **Test external links** before publishing
3. **Use descriptive link text** for better error identification
4. **Run link checks locally** before committing changes

### For Developers

1. **Run `npm run links:check:internal`** during development
2. **Check the pre-commit output** for link validation results
3. **Review GitHub Actions logs** for comprehensive link health
4. **Update skip patterns** if needed for specific use cases

## Troubleshooting

### Common Issues

1. **File not found errors**: Check that the target file exists and the path is correct
2. **External link timeouts**: May indicate slow external services or network issues
3. **False positives**: Some sites block automated requests; consider adding to skip patterns

### Debugging

Enable verbose logging by modifying the script:

```javascript
// In scripts/link-checker.js, uncomment debug lines
console.log(`Checking link: ${url}`);
```

### Performance

- Internal link checking is very fast (< 1 second for hundreds of files)
- External link checking can be slower (depends on external site response times)
- Use `--skip-external` during development for faster feedback

## Contributing

When adding new features to the link checker:

1. Maintain backward compatibility with existing CLI options
2. Add appropriate tests for new functionality
3. Update this documentation with new features
4. Consider performance impact on pre-commit workflow

## Dependencies

The link checker uses only built-in Node.js modules plus:

- `glob`: For finding markdown files
- Standard HTTP/HTTPS modules for external link checking
- File system modules for internal link validation

No additional dependencies are required for basic functionality.
