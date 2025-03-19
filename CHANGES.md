# Changes Made to Make the Code More General and Handle Case Sensitivity

## 1. Content Configuration

We've added a configurable content directory structure in `src/lib/urlUtils.ts`:

```typescript
// Configuration for content directories - can be changed based on the content structure
export const contentConfig = {
  blogContentDir: 'blog',
  blogPostsDir: 'posts',
  // Add other content directories as needed
};
```

This allows the code to work with any nested folder structure without hardcoding specific directory names.

## 2. Case-Insensitive Path Handling

We've added a case-insensitive path map in `src/lib/getBlogPosts.ts`:

```typescript
// Create a case-insensitive path map
export async function createCaseInsensitivePathMap(rootDir: string): Promise<Map<string, string>> {
  const pathMap = new Map<string, string>();
  
  async function processDir(dir: string, relativePath: string = '') {
    try {
      const entries = await fs.readdir(dir, { withFileTypes: true });
      
      for (const entry of entries) {
        const entryRelativePath = relativePath ? `${relativePath}/${entry.name}` : entry.name;
        const normalizedPath = normalizeSlug(entryRelativePath);
        const fullPath = path.join(dir, entry.name);
        
        // Store the mapping from normalized path to actual path
        pathMap.set(normalizedPath, entryRelativePath);
        
        // Recursively process subdirectories
        if (entry.isDirectory() && !entry.name.startsWith('.')) {
          await processDir(fullPath, entryRelativePath);
        }
      }
    } catch (e) {
      logger.error(`Error creating case-insensitive path map for ${dir}:`, e);
    }
  }
  
  await processDir(rootDir);
  return pathMap;
}
```

This allows the code to handle case sensitivity correctly, mapping URLs like `/blog/the-future` to directories like `docs/blog/posts/The Future/`.

## 3. Path Adjustment for Blog URLs

We've updated the path handling in `src/app/[...path]/page.tsx` and `src/app/blog/[...slug]/page.tsx` to use the content configuration:

```typescript
// Special handling for content directories - add the intermediate directory if needed
const { blogContentDir, blogPostsDir } = contentConfig;
let adjustedDocPath = docPath;

// If this is a blog path but doesn't include the posts directory, add it
if (docPath.startsWith(`${blogContentDir}/`) && !docPath.startsWith(`${blogContentDir}/${blogPostsDir}/`)) {
  adjustedDocPath = docPath.replace(`${blogContentDir}/`, `${blogContentDir}/${blogPostsDir}/`);
  logger.debug(`Adjusted doc path from ${docPath} to ${adjustedDocPath}`);
}
```

This allows the code to handle any nested folder structure without hardcoding specific directory names.

## 4. Normalized Slug Comparison

We've updated the slug comparison in `src/components/BlogList.tsx` to use normalized slugs:

```typescript
// Skip if post doesn't match the current path prefix
if (currentPrefix) {
  // For posts at the current level or in subdirectories
  const normalizedPostSlug = normalizeSlug(post.slug);
  const normalizedPrefix = normalizeSlug(currentPrefix);
  if (!normalizedPostSlug.startsWith(normalizedPrefix + '/') && normalizedPostSlug !== normalizedPrefix) {
    return acc;
  }
}
```

This ensures that case sensitivity is handled correctly when comparing slugs.

## 5. Test Scripts

We've added test scripts to verify the content configuration and case sensitivity handling:

- `src/scripts/test-content-config.js`: Tests the content configuration with different directory structures
- `src/scripts/test-case-sensitivity.js`: Tests the case sensitivity handling with different paths

These scripts help verify that the code is working correctly with different directory structures and case sensitivity.

## Summary

These changes make the code more general and adaptable to different content structures, while also handling case sensitivity correctly. The code now works with any nested folder structure without hardcoding specific directory names, and it handles case sensitivity correctly when comparing slugs and paths. 