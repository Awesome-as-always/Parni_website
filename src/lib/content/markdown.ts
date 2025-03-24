import matter from 'gray-matter';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import rehypeStringify from 'rehype-stringify';
import remarkGfm from 'remark-gfm';
import rehypeSlug from 'rehype-slug';
import { logger } from '../logger';
import path from 'path';
import remarkGithubBetaBlockquoteAdmonitions from 'remark-github-beta-blockquote-admonitions';
import { StoryConfig } from '@/types/story-config';

export interface PostMetadata {
  title: string;
  date: string;
  description?: string;
  categories?: string[];
  tags?: string[];
  draft?: boolean;
  image?: string;
  shareBlurbs?: {
    facebook?: string;
    twitter?: string;
    linkedin?: string;
    medium?: string;
    substack?: string;
  };
  author?: string;
  authorUrl?: string;
  authorImage?: string;
  authorBio?: string;
  coverImage?: string;
  readingTime?: string;
  bullets?: string[];
  key_points?: string[];
  show_bullets?: boolean;
  hide?: string[];
  displayStyle?: string;
  render_as?: 'normal' | 'chat';
  storyConfig?: Partial<StoryConfig>;
  // Home page specific fields
  features?: Array<{
    title: string;
    description: string;
    icon: string;
  }>;
  cta?: {
    title: string;
    description: string;
    button: {
      text: string;
      link: string;
    };
  };
}

/**
 * Parse frontmatter from markdown content
 * @param content The markdown content to parse
 * @returns The parsed frontmatter and content
 */
export function parseFrontmatter(content: string): {
  metadata: PostMetadata;
  content: string;
} {
  try {
    const { data, content: markdownContent } = matter(content);
    
    // Ensure required fields have default values
    const metadata: PostMetadata = {
      title: data.title || 'Untitled',
      date: data.date || new Date().toISOString().split('T')[0],
      description: data.description || '',
      categories: Array.isArray(data.categories) ? data.categories : 
                 data.categories ? [data.categories] : [],
      tags: Array.isArray(data.tags) ? data.tags : 
           data.tags ? [data.tags] : [],
      draft: data.draft || false,
      image: data.image || '',
      shareBlurbs: data.shareBlurbs || {},
      author: data.author || 'Ian Derrington',
      authorUrl: data.authorUrl || '/about',
      authorImage: data.authorImage || '',
      authorBio: data.authorBio || '',
      coverImage: data.coverImage || '',
      bullets: Array.isArray(data.bullets) ? data.bullets : [],
      key_points: Array.isArray(data.key_points) ? data.key_points : [],
      show_bullets: data.show_bullets || false,
      hide: Array.isArray(data.hide) ? data.hide : [],
      displayStyle: data.displayStyle || 'default',
      render_as: data.render_as === 'chat' ? 'chat' : 'normal',
      storyConfig: data.storyConfig || {},
      features: Array.isArray(data.features) ? data.features : [],
      cta: data.cta || {},
    };
    
    return { metadata, content: markdownContent };
  } catch (error) {
    logger.error(`Error parsing frontmatter: ${error}`);
    return {
      metadata: {
        title: 'Error',
        date: new Date().toISOString().split('T')[0],
      },
      content: 'Error parsing frontmatter',
    };
  }
}

/**
 * Convert markdown to HTML
 * @param content The markdown content to convert
 * @param filePath Optional file path to determine if special handling is needed
 * @returns The HTML content
 */
export async function markdownToHtml(content: string, filePath?: string): Promise<string> {
  try {
    const processor = unified()
      .use(remarkParse)
      .use(remarkGfm)
      .use(remarkGithubBetaBlockquoteAdmonitions)
      .use(remarkRehype, { allowDangerousHtml: true })
      .use(rehypeRaw)
      .use(rehypeSlug)
      .use(rehypeSanitize, {
        ...defaultSchema,
        attributes: {
          ...defaultSchema.attributes,
          div: [
            ...(defaultSchema.attributes?.div || []),
            'class',
            'id',
            'data-type'
          ],
          blockquote: [
            ...(defaultSchema.attributes?.blockquote || []),
            'class',
            'data-type'
          ],
          p: [
            ...(defaultSchema.attributes?.p || []),
            'class'
          ]
        }
      })
      .use(rehypeStringify);
    
    const result = await processor.process(content);
    return result.toString();
  } catch (error) {
    logger.error(`Error converting markdown to HTML: ${error}`);
    return `<p>Error converting markdown to HTML: ${error}</p>`;
  }
}

/**
 * Generate an excerpt from markdown content
 * @param content The markdown content to generate an excerpt from
 * @param maxLength The maximum length of the excerpt
 * @param filePath Optional file path to determine if special handling is needed
 * @returns The generated excerpt
 */
export async function generateExcerpt(content: string, maxLength: number = 160, filePath?: string): Promise<string> {
  // Check for the more tag (handle both formats: <!--more--> and <!-- more -->)
  let moreTagIndex = content.indexOf('<!--more-->');
  if (moreTagIndex === -1) {
    moreTagIndex = content.indexOf('<!-- more -->');
  }
  
  let excerptMarkdown = '';
  
  if (moreTagIndex !== -1) {
    // Get the content before the more tag
    excerptMarkdown = content.slice(0, moreTagIndex).trim();
  } else {
    // Otherwise, use the first paragraph or a portion of it
    const firstParagraphMatch = content.match(/^(.*?)(?:\n\n|$)/);
    if (firstParagraphMatch && firstParagraphMatch[1]) {
      const firstParagraph = firstParagraphMatch[1].trim();
      
      // Remove any markdown formatting for length calculation
      const plainText = firstParagraph
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Remove links
        .replace(/[*_~`]/g, '') // Remove emphasis markers
        .replace(/#+\s/g, '') // Remove headings
        .trim();
      
      if (plainText.length <= maxLength) {
        excerptMarkdown = firstParagraph; // Return with markdown intact
      } else {
        // For longer content, we'll need to truncate
        // This is more complex with markdown, so we'll just return a truncated plain text
        excerptMarkdown = plainText.slice(0, maxLength - 3) + '...';
      }
    }
  }
  
  // Convert the excerpt markdown to HTML
  if (excerptMarkdown) {
    try {
      return await markdownToHtml(excerptMarkdown, filePath);
    } catch (error) {
      logger.error(`Error converting excerpt to HTML: ${error}`);
      return excerptMarkdown; // Fallback to the markdown if conversion fails
    }
  }
  
  // Fallback to empty excerpt
  return '';
}

/**
 * Split HTML content by horizontal rules for chat-like rendering
 * @param html The HTML content to split
 * @returns An array of HTML segments
 */
export function splitContentByHorizontalRule(html: string): string[] {
  // Split by <hr> tags (horizontal rules)
  // This regex matches both <hr> and <hr /> formats
  const segments = html.split(/<hr\s*\/?>/i);
  
  // Filter out empty segments and trim whitespace
  return segments
    .map(segment => segment.trim())
    .filter(segment => segment.length > 0);
} 