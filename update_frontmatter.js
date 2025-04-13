const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

function updateFrontmatter(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const frontmatterRegex = /^---\n([\s\S]*?)\n---/;
  const match = content.match(frontmatterRegex);
  
  if (!match) return;
  
  const frontmatter = yaml.load(match[1]);
  
  // Add or update hide configuration
  frontmatter.hide = frontmatter.hide || [];
  if (!frontmatter.hide.includes('navigation')) {
    frontmatter.hide.push('navigation');
  }
  if (!frontmatter.hide.includes('toc')) {
    frontmatter.hide.push('toc');
  }
  
  // Convert back to YAML
  const newFrontmatter = yaml.dump(frontmatter);
  
  // Replace old frontmatter with new
  const newContent = content.replace(frontmatterRegex, `---\n${newFrontmatter}---`);
  
  fs.writeFileSync(filePath, newContent);
  console.log(`Updated ${filePath}`);
}

function processDirectory(dirPath) {
  const items = fs.readdirSync(dirPath);
  
  for (const item of items) {
    const fullPath = path.join(dirPath, item);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory() && !item.startsWith('.')) {
      processDirectory(fullPath);
    } else if (item.endsWith('.md')) {
      updateFrontmatter(fullPath);
    }
  }
}

// Process the growing_corner directory
processDirectory('docs/musings/growing_corner'); 