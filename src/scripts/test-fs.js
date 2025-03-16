const fs = require('fs');
const path = require('path');

// Configuration for content directories
const CONTENT_ROOT_DIR = 'docs';
const blogContentDir = 'blog';
const blogPostsDir = 'posts';

// Function to normalize slugs
function normalizeSlug(path) {
  // Split the path by slashes and normalize each segment
  return path
    .split('/')
    .map(segment => 
      segment
        .toLowerCase()
        .replace(/\s+/g, '-')     // Replace spaces with hyphens
        .replace(/%20/g, '-')     // Replace %20 with hyphens
        .replace(/[^a-z0-9-]/g, '-') // Replace non-alphanumeric chars with hyphens
        .replace(/-+/g, '-')      // Replace multiple hyphens with single hyphen
        .replace(/^-|-$/g, '')    // Remove leading/trailing hyphens
    )
    .join('/');
}

// Main function
function main() {
  const docsDirectory = path.join(process.cwd(), CONTENT_ROOT_DIR);
  console.log('Reading content directory:', docsDirectory);
  
  // Test specific paths
  const testPaths = [
    'blog/the-future',
    'blog/posts/the-future',
    'blog/fiction',
    'blog/posts/fiction',
    'blog/markets',
    'blog/posts/markets'
  ];
  
  console.log('\nTesting specific paths:');
  for (const testPath of testPaths) {
    console.log(`\nTesting path: ${testPath}`);
    
    // Normalize the path
    const normalizedPath = normalizeSlug(testPath);
    console.log(`Normalized path: ${normalizedPath}`);
    
    // Check if the path exists
    const fullPath = path.join(docsDirectory, normalizedPath);
    console.log(`Full path: ${fullPath}`);
    
    try {
      const stats = fs.statSync(fullPath);
      console.log(`Path exists: ${stats.isDirectory() ? 'directory' : 'file'}`);
      
      if (stats.isDirectory()) {
        // List the contents of the directory
        const entries = fs.readdirSync(fullPath, { withFileTypes: true });
        console.log(`Directory contents (${entries.length} entries):`);
        entries.forEach(entry => {
          console.log(`  - ${entry.name} (${entry.isDirectory() ? 'directory' : 'file'})`);
        });
      }
    } catch (e) {
      console.log(`Path does not exist: ${e.message}`);
    }
  }
  
  // Test specific files
  const testFiles = [
    'blog/posts/The Future/index.md',
    'blog/posts/The Future/alife.md',
    'blog/posts/fiction/in_the_beginning.md',
    'blog/posts/markets/wisdom_economy.md'
  ];
  
  console.log('\nTesting specific files:');
  for (const testFile of testFiles) {
    console.log(`\nTesting file: ${testFile}`);
    
    // Check if the file exists
    const fullPath = path.join(docsDirectory, testFile);
    console.log(`Full path: ${fullPath}`);
    
    try {
      const stats = fs.statSync(fullPath);
      console.log(`File exists: ${stats.isFile() ? 'file' : 'directory'}`);
      
      if (stats.isFile()) {
        // Read the file
        const content = fs.readFileSync(fullPath, 'utf8');
        console.log(`File content (first 100 characters): ${content.substring(0, 100)}...`);
      }
    } catch (e) {
      console.log(`File does not exist: ${e.message}`);
    }
  }
}

main(); 