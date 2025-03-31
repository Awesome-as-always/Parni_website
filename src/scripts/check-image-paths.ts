const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');
const { getImagePath: resolveImagePath } = require('../lib/utils/image-paths');

interface ImageCheck {
  file: string;
  imagePath: string;
  resolvedPath: string;
  exists: boolean;
}

function findMarkdownFiles(dir: string): string[] {
  const files: string[] = [];
  const items = fs.readdirSync(dir);
  
  for (const item of items) {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory()) {
      files.push(...findMarkdownFiles(fullPath));
    } else if (item.endsWith('.md')) {
      files.push(fullPath);
    }
  }
  
  return files;
}

function checkImagePaths(): ImageCheck[] {
  const docsDir = path.join(process.cwd(), 'docs');
  const files = findMarkdownFiles(docsDir);
  const results: ImageCheck[] = [];
  
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    const { data: frontMatter } = matter(content);
    
    if (frontMatter.image) {
      const relativePath = path.relative(docsDir, file);
      const pathParts = relativePath.split(path.sep);
      const section = pathParts[0];
      const fullSlug = relativePath.replace(/\.md$/, '').replace(/\\/g, '/');
      
      const resolvedPath = resolveImagePath(frontMatter.image, section, fullSlug);
      const absolutePath = path.join(docsDir, resolvedPath.replace(/^\//, ''));
      const exists = fs.existsSync(absolutePath);
      
      results.push({
        file: relativePath,
        imagePath: frontMatter.image,
        resolvedPath,
        exists
      });
    }
  }
  
  return results;
}

// Run the check
const results = checkImagePaths();
let hasErrors = false;

console.log('\nImage Path Check Results:\n');

results.forEach(result => {
  console.log(`File: ${result.file}`);
  console.log(`Image Path: ${result.imagePath}`);
  console.log(`Resolved To: ${result.resolvedPath}`);
  console.log(`Exists: ${result.exists ? '✅ YES' : '❌ NO'}`);
  console.log('---\n');
  
  if (!result.exists) {
    hasErrors = true;
  }
});

if (hasErrors) {
  console.warn('\n⚠️ Warning: Some images are missing. This will not block the build, but you should add these images.');
} else {
  console.log('\n✅ All images exist!');
} 