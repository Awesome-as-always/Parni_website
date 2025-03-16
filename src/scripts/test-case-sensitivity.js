// Test script to verify case sensitivity handling
const fs = require('fs');
const path = require('path');

// Define the content configuration
const contentConfig = {
  blogContentDir: 'blog',
  blogPostsDir: 'posts'
};

// Function to normalize slugs (same as in the codebase)
function normalizeSlug(path) {
  return path
    .toLowerCase()
    .replace(/\s+/g, '-')     // Replace spaces with hyphens
    .replace(/%20/g, '-')     // Replace %20 with hyphens
    .replace(/[^a-z0-9-]/g, '-') // Replace non-alphanumeric chars with hyphens
    .replace(/-+/g, '-')      // Replace multiple hyphens with single hyphen
    .replace(/^-|-$/g, '');   // Remove leading/trailing hyphens
}

// Create a case-insensitive path map
async function createCaseInsensitivePathMap(rootDir) {
  const pathMap = new Map();
  
  async function processDir(dir, relativePath = '') {
    try {
      const entries = await fs.promises.readdir(dir, { withFileTypes: true });
      
      for (const entry of entries) {
        const entryRelativePath = relativePath ? `${relativePath}/${entry.name}` : entry.name;
        const normalizedPath = normalizeSlug(entryRelativePath);
        const fullPath = path.join(dir, entry.name);
        
        // Store the mapping from normalized path to actual path
        pathMap.set(normalizedPath, entryRelativePath);
        console.log(`Mapped: ${normalizedPath} -> ${entryRelativePath}`);
        
        // Recursively process subdirectories
        if (entry.isDirectory() && !entry.name.startsWith('.')) {
          await processDir(fullPath, entryRelativePath);
        }
      }
    } catch (e) {
      console.error(`Error creating case-insensitive path map for ${dir}:`, e);
    }
  }
  
  await processDir(rootDir);
  return pathMap;
}

// Test case sensitivity handling
async function testCaseSensitivity() {
  const docsDirectory = path.join(process.cwd(), 'docs');
  console.log('Reading content directory:', docsDirectory);
  
  // Create a case-insensitive path map
  const pathMap = await createCaseInsensitivePathMap(docsDirectory);
  console.log('Created case-insensitive path map with', pathMap.size, 'entries');
  
  // Test some paths
  const testPaths = [
    'blog/posts/the-future',
    'blog/posts/the-future/alife',
    'blog/posts/fiction/in_the_beginning',
    'blog/posts/musings',
    'blog/posts/musings/lightbulb_in_a_closet',
    'about',
    'about/experience'
  ];
  
  console.log('\nTesting Path Resolution:');
  testPaths.forEach(testPath => {
    const normalizedPath = normalizeSlug(testPath);
    console.log(`Path: ${testPath} -> Normalized: ${normalizedPath}`);
    
    if (pathMap.has(normalizedPath)) {
      console.log(`  Found actual path: ${pathMap.get(normalizedPath)}`);
    } else {
      console.log(`  Path not found in map`);
      
      // Try to find a partial match
      let bestMatch = '';
      let bestMatchLength = 0;
      
      for (const [key, value] of pathMap.entries()) {
        if (normalizedPath.startsWith(key) && key.length > bestMatchLength) {
          bestMatch = value;
          bestMatchLength = key.length;
        }
      }
      
      if (bestMatch) {
        console.log(`  Best partial match: ${bestMatch}`);
      }
    }
  });
}

// Run the test
testCaseSensitivity().catch(console.error); 