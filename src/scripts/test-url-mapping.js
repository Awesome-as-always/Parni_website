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

// Get the URL for a blog post
function getBlogUrl(slug) {
  // Special handling for blog posts - remove the 'posts' segment from the URL
  if (slug.startsWith(`${blogContentDir}/${blogPostsDir}/`)) {
    return `/${slug.replace(`${blogContentDir}/${blogPostsDir}/`, `${blogContentDir}/`)}`;
  }
  
  // For all other content, access directly from the root
  return `/${slug}`;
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
  
  // Process all content directories and files
  const allPosts = processDirectory(docsDirectory);
  
  // Debug: Log all slugs to help diagnose issues
  console.log('\nAll slugs and their URLs:');
  allPosts.forEach(post => {
    const url = getBlogUrl(post.slug);
    console.log(`${post.slug} -> ${url}`);
  });
  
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
    
    // Get the URL for the path
    const url = getBlogUrl(normalizedPath);
    console.log(`URL for ${normalizedPath}: ${url}`);
    
    // Find posts that match the path
    const matchingPosts = allPosts.filter(post => {
      const normalizedPostSlug = normalizeSlug(post.slug);
      return normalizedPostSlug === normalizedPath || 
             normalizedPostSlug.startsWith(normalizedPath + '/');
    });
    
    if (matchingPosts.length > 0) {
      console.log(`Found ${matchingPosts.length} matching posts:`);
      matchingPosts.forEach(post => {
        const url = getBlogUrl(post.slug);
        console.log(`  - ${post.slug} -> ${url} (${post.fullPath})`);
      });
    } else {
      console.log(`No posts found for path: ${normalizedPath}`);
    }
  }
  
  // Test URL mapping for specific cases
  console.log('\nTesting URL mapping for specific cases:');
  const testCases = [
    'blog/posts/the-future',
    'blog/posts/the-future/alife',
    'blog/posts/fiction/in-the-beginning',
    'blog/posts/markets/wisdom-economy',
    'about',
    'deep-research/politics/historical-parallels'
  ];
  
  for (const testCase of testCases) {
    const url = getBlogUrl(testCase);
    console.log(`${testCase} -> ${url}`);
  }
}

main(); 