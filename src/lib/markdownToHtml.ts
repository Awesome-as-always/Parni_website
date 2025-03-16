import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import rehypeSlug from 'rehype-slug';
import rehypeStringify from 'rehype-stringify';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';
import { visit } from 'unist-util-visit';
import remarkMdLinks from './remarkMdLinks';
import path from 'path';

/**
 * Converts markdown content to HTML
 * 
 * @param markdown The markdown content to convert
 * @param filePath The path of the file being processed (for mermaid diagrams)
 * @returns The HTML content
 */
export async function markdownToHtml(markdown: string, filePath: string) {
  const rootDir = process.cwd();
  
  const result = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    // Process .md links before converting to HTML
    .use(remarkMdLinks, { rootDir, currentFilePath: filePath })
    .use(() => (tree) => {
      visit(tree, 'code', (node: any) => {
        if (node.lang === 'mermaid') {
          const fileHash = Buffer.from(filePath).toString('base64').replace(/[/+=]/g, '_');
          const diagramName = `${fileHash}-${node.position?.start.offset}`;
          node.type = 'html';
          node.value = `<img src="/diagrams/${diagramName}.svg" alt="Mermaid diagram" class="my-4 mx-auto" />`;
        } else if (node.lang) {
          node.type = 'html';
          node.value = `<pre><code class="language-${node.lang}">${node.value}</code></pre>`;
        }
      });
    })
    .use(remarkRehype)
    .use(rehypeSlug)
    .use(rehypeStringify)
    .process(markdown);

    const result = await unified()
      .use(remarkParse) // Parse markdown
      .use(remarkGfm) // Support GitHub Flavored Markdown
      .use(() => (tree) => {
        // Process mermaid diagrams and code blocks
        visit(tree, 'code', (node: any) => {
          if (node.lang === 'mermaid') {
            const fileHash = Buffer.from(filePath).toString('base64').replace(/[/+=]/g, '_');
            const diagramName = `${fileHash}-${node.position?.start.offset}`;
            node.type = 'html';
            node.value = `<div class="mermaid-diagram">
              <img src="/diagrams/${diagramName}.svg" alt="Mermaid diagram" class="my-4 mx-auto" />
            </div>`;
          } else if (node.lang) {
            // Enhance code blocks with syntax highlighting
            node.type = 'html';
            node.value = `<pre class="language-${node.lang}"><code class="language-${node.lang}">${escapeHtml(node.value)}</code></pre>`;
          }
        });

        // Process links to make them more robust
        visit(tree, 'link', (node: any) => {
          // Handle relative links
          if (node.url && !node.url.startsWith('http') && !node.url.startsWith('#')) {
            // Convert .md links to proper routes
            if (node.url.endsWith('.md')) {
              node.url = node.url.replace(/\.md$/, '');
            }
          }
        });
      })
      .use(remarkRehype, { allowDangerousHtml: true }) // Convert to HTML, preserving raw HTML
      .use(rehypeRaw) // Parse raw HTML in markdown
      .use(rehypeSanitize) // Sanitize HTML
      .use(rehypeSlug) // Add IDs to headings
      .use(rehypeStringify) // Convert to string
      .process(markdown);

    return result.toString();
  } catch (error) {
    logger.error('Error converting markdown to HTML:', error);
    return `<div class="text-red-500">Error converting markdown to HTML: ${error instanceof Error ? error.message : 'Unknown error'}</div>`;
  }
}

/**
 * Escapes HTML special characters
 */
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
} 