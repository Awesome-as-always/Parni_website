const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

// Load the site config
const configPath = path.join(process.cwd(), 'docs', '_pages', 'config.yaml');
const config = yaml.load(fs.readFileSync(configPath, 'utf8'));

// Load page contents
const pagesDir = path.join(process.cwd(), 'docs', '_pages');
const pages = fs.readdirSync(pagesDir)
  .filter(file => fs.statSync(path.join(pagesDir, file)).isDirectory());

const pageContents = {};
pages.forEach(page => {
  const contentPath = path.join(pagesDir, page, 'content.yaml');
  if (fs.existsSync(contentPath)) {
    pageContents[page] = yaml.load(fs.readFileSync(contentPath, 'utf8'));
  }
});

// Write to .env.local
const envContent = [
  `NEXT_PUBLIC_SITE_CONFIG='${JSON.stringify(config)}'`,
  ...Object.entries(pageContents).map(([page, content]) => 
    `NEXT_PUBLIC_PAGE_${page.toUpperCase()}='${JSON.stringify(content)}'`
  )
].join('\n');

fs.writeFileSync('.env.local', envContent); 