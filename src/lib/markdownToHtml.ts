import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import rehypeSlug from 'rehype-slug';
import rehypeStringify from 'rehype-stringify';
import remarkGfm from 'remark-gfm';
import { visit } from 'unist-util-visit';
import remarkMdLinks from './remarkMdLinks';
import path from 'path';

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

  return result.toString();
} 