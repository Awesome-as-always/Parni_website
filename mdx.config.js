const remarkGfm = require('remark-gfm');
const rehypeHighlight = require('rehype-highlight');
const rehypeSlug = require('rehype-slug');
const rehypeAutolinkHeadings = require('rehype-autolink-headings');

/** @type {import('mdx/types').MDXOptions} */
const options = {
  remarkPlugins: [remarkGfm],
  rehypePlugins: [
    rehypeSlug,
    [rehypeAutolinkHeadings, { behavior: 'wrap' }],
    rehypeHighlight,
  ],
  format: 'mdx',
};

module.exports = options; 