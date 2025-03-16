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

// Create a case-insensitive map for directory lookups
function createCaseInsensitivePathMap(rootDir) {
  const pathMap = new Map();
  
  function processDir(dir, relativePath = '') {
    try {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      
      for (const entry of entries) {
        const entryRelativePath = relativePath ? `${relativePath}/${entry.name}` : entry.name;
        const normalizedPath = normalizeSlug(entryRelativePath);
        const fullPath = path.join(dir, entry.name);
        
        // Store the mapping from normalized path to actual path
        pathMap.set(normalizedPath, entryRelativePath);
        
        // Recursively process subdirectories
        if (entry.isDirectory() && !entry.name.startsWith('.')) {
          processDir(fullPath, entryRelativePath);
        }
      }
    } catch (e) {
      console.error(`Error creating case-insensitive path map for ${dir}:`, e);
    }
  }
  
  processDir(rootDir);
  return pathMap;
}

// Process a directory and get all markdown files
function processDirectory(dirPath, parentPath = [], depth = 0) {
  try {
    console.log(`Processing directory (depth ${depth}):`, dirPath, 'parentPath:', parentPath);
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    
    // First, check if this directory has any markdown files directly
    const markdownFiles = entries.filter(entry => 
      entry.isFile() && (entry.name.endsWith('.md') || entry.name.endsWith('.mdx'))
    );
    
    const hasContentMarkdownFiles = markdownFiles.some(entry => 
      entry.name !== 'index.md' && entry.name !== 'index.mdx'
    );
    
    // Check if this directory has an index file
    const hasIndexFile = markdownFiles.some(entry => 
      entry.name === 'index.md' || entry.name === 'index.mdx'
    );
    
    // Check if this directory has subdirectories
    const subdirectories = entries.filter(entry => entry.isDirectory() && !entry.name.startsWith('.'));
    
    const results = [];
    
    // Process all markdown files in this directory
    for (const entry of markdownFiles) {
      const fullPath = path.join(dirPath, entry.name);
      
      try {
        // Create normalized slug
        const normalizedParentPath = parentPath.map(normalizeSlug);
        const normalizedName = normalizeSlug(entry.name.replace(/\.mdx?$/, ''));
        
        // Special handling for index files
        let slug;
        if (normalizedName === 'index') {
          // For index files, use the parent path as the slug
          slug = normalizedParentPath.join('/');
        } else {
          // For regular files, include the file name in the slug
          slug = [...normalizedParentPath, normalizedName].join('/');
        }

        results.push({
          slug,
          path: normalizedParentPath,
          name: entry.name,
          fullPath
        });
      } catch (e) {
        console.error(`Error processing ${fullPath}:`, e);
      }
    }
    
    // Process all subdirectories
    for (const subdir of subdirectories) {
      const subdirPath = path.join(dirPath, subdir.name);
      const normalizedDirName = normalizeSlug(subdir.name);
      
      // Process the subdirectory recursively
      const subdirPosts = processDirectory(subdirPath, [...parentPath, normalizedDirName], depth + 1);
      results.push(...subdirPosts);
    }
    
    return results;
  } catch (e) {
    console.error(`Error processing directory ${dirPath}:`, e);
    return [];
  }
}

// Main function
function main() {
  const docsDirectory = path.join(process.cwd(), CONTENT_ROOT_DIR);
  console.log('Reading content directory:', docsDirectory);
  
  // Create a case-insensitive path map
  const pathMap = createCaseInsensitivePathMap(docsDirectory);
  console.log('Created case-insensitive path map with', pathMap.size, 'entries');
  
  // Process all content directories and files
  const allPosts = processDirectory(docsDirectory);
  
  // Debug: Log all slugs to help diagnose issues
  console.log('All slugs:', allPosts.map(post => post.slug).sort());
  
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
    
    // Check if the path exists in the path map
    if (pathMap.has(normalizedPath)) {
      const actualPath = pathMap.get(normalizedPath);
      console.log(`Found actual path: ${actualPath}`);
    } else {
      console.log(`No exact match found in path map for ${normalizedPath}`);
      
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
        console.log(`Found best partial match: ${bestMatch} for ${normalizedPath}`);
      } else {
        console.log(`No partial match found in path map for ${normalizedPath}`);
      }
    }
    
    // Find posts that match the path
    const matchingPosts = allPosts.filter(post => {
      const normalizedPostSlug = normalizeSlug(post.slug);
      return normalizedPostSlug === normalizedPath || 
             normalizedPostSlug.startsWith(normalizedPath + '/');
    });
    
    if (matchingPosts.length > 0) {
      console.log(`Found ${matchingPosts.length} matching posts:`);
      matchingPosts.forEach(post => {
        console.log(`  - ${post.slug} (${post.fullPath})`);
      });
    } else {
      console.log(`No posts found for path: ${normalizedPath}`);
    }
  }
}

main(); 