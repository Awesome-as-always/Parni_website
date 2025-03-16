import { visit } from 'unist-util-visit';
import fs from 'fs';
import path from 'path';
import { logger } from './logger';
import { Plugin } from 'unified';
import { Root } from 'mdast';

interface RemarkMdLinksOptions {
  rootDir: string;
  currentFilePath: string;
}

/**
 * A remark plugin that finds and replaces .md links in markdown files with .html links,
 * and provides warnings for missing files.
 */
const remarkMdLinks: Plugin<[RemarkMdLinksOptions], Root> = function(options) {
  const { rootDir, currentFilePath } = options;
  
  return (tree) => {
    // Get the directory of the current file
    const currentDir = path.dirname(currentFilePath);
    
    // Visit all link nodes in the markdown AST
    visit(tree, 'link', (node: any) => {
      // Only process relative links that end with .md
      if (node.url && node.url.endsWith('.md') && !node.url.startsWith('http') && !node.url.startsWith('/')) {
        // Get the absolute path of the referenced markdown file
        const relativePath = node.url;
        const absolutePath = path.resolve(currentDir, relativePath);
        
        // Check if the file exists
        const fileExists = fs.existsSync(absolutePath);
        
        if (!fileExists) {
          // Log a warning if the file doesn't exist
          logger.error(`[WARNING] Missing markdown file: ${relativePath} referenced in ${currentFilePath}`);
        }
        
        // Replace .md with .html in the URL
        node.url = node.url.replace(/\.md$/, '.html');
      }
    });
  };
};

export default remarkMdLinks; 