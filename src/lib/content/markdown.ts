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
import { visit } from 'unist-util-visit';

// Add Author interface
interface Author {
  name: string;
  title?: string;
  image?: string;
}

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
  author?: Author | string;
  authors?: string;
  authorUrl?: string;
  authorImage?: string;
  authorBio?: string;
  coverImage?: {
    url: string;
    alt?: string;
    caption?: string;
  } | string;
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
  breadcrumbs?: boolean;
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
    
    // Handle coverImage conversion
    let coverImage = data.coverImage;
    if (coverImage && typeof coverImage === 'object') {
      if (coverImage.url) {
        // New format - keep as is
        coverImage = {
          url: coverImage.url,
          alt: coverImage.alt || '',
          caption: coverImage.caption || ''
        };
      } else if (coverImage.path) {
        // Legacy format - convert path to url
        coverImage = {
          url: coverImage.path,
          alt: coverImage.alt || '',
          caption: coverImage.caption || ''
        };
      } else {
        // If we can't determine the format, try to extract a string
        coverImage = Object.values(coverImage)[0] || '';
      }
    }
    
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
      authors: data.authors || data.author || 'Ian Derrington',
      authorUrl: data.authorUrl || '/about',
      authorImage: data.authorImage || '',
      authorBio: data.authorBio || '',
      coverImage: coverImage || '',
      bullets: Array.isArray(data.bullets) ? data.bullets : [],
      key_points: Array.isArray(data.key_points) ? data.key_points : [],
      show_bullets: data.show_bullets || false,
      hide: Array.isArray(data.hide) ? data.hide : [],
      displayStyle: data.displayStyle || 'default',
      render_as: data.render_as === 'chat' ? 'chat' : 'normal',
      storyConfig: data.storyConfig || {},
      features: Array.isArray(data.features) ? data.features : [],
      cta: data.cta || {},
      breadcrumbs: data.breadcrumbs || false,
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

// Add warning type handling
const warningTypes = ['default', 'ferromagnetic', 'hazard', 'neural'] as const;
type WarningType = typeof warningTypes[number];

function isValidWarningType(type: string): type is WarningType {
  return warningTypes.includes(type as WarningType);
}

/**
 * Process blockquotes with warning styles from frontmatter
 */
function remarkProcessWarnings() {
  return (tree: any, file: any) => {
    visit(tree, 'blockquote', (node: any) => {
      // Check if there's a paragraph as the first child
      const firstChild = node.children[0];
      if (firstChild?.type === 'paragraph' && firstChild.children[0]?.type === 'text') {
        const text = firstChild.children[0].value;
        
        // Check for warning style syntax [!warning-type]
        const match = text.match(/^\[!(.*?)\]/);
        if (match) {
          const type = match[1].toLowerCase();
          if (isValidWarningType(type)) {
            // Remove the [!type] prefix from the text
            firstChild.children[0].value = text.replace(/^\[!.*?\]\s*/, '');
            
            // Add warning type to blockquote data
            node.data = node.data || {};
            node.data.hProperties = node.data.hProperties || {};
            node.data.hProperties['data-warning-type'] = type;
          }
        }
      }
    });
  };
}

/**
 * Convert markdown to HTML
 * @param content The markdown content to convert
 * @param filePath Optional file path to determine if special handling is needed
 * @returns The HTML content
 */
export async function markdownToHtml(content: string, filePath?: string): Promise<string> {
  try {
    const result = await unified()
      .use(remarkParse)
      .use(remarkGfm)
      .use(remarkRehype, { allowDangerousHtml: true })
      .use(rehypeRaw)
      .use(rehypeSlug)
      .use(rehypeSanitize, {
        ...defaultSchema,
        tagNames: [
          ...(defaultSchema.tagNames || []),
          'script'
        ],
        attributes: {
          ...defaultSchema.attributes,
          div: [
            ...(defaultSchema.attributes?.div || []),
            'className',
            'data-type',
            'data-warning-type',
            'id'
          ],
          blockquote: [
            ...(defaultSchema.attributes?.blockquote || []),
            'class',
            'data-type'
          ],
          code: [
            ...(defaultSchema.attributes?.code || []),
            ['className']
          ],
          span: [
            ...(defaultSchema.attributes?.span || []),
            ['className']
          ],
          script: [
            'src',
            'type',
            'charset',
            'async',
            'defer'
          ]
        }
      })
      .use(rehypeStringify)
      .process(content);

    const html = result.toString();
    return html;
  } catch (error) {
    return `<div class="error">Error converting markdown to HTML</div>`;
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
      return await markdownToHtml(excerptMarkdown);
    } catch (error) {
      logger.error(`Error converting excerpt to HTML: ${error}`);
      return excerptMarkdown; // Fallback to the markdown if conversion fails
    }
  }
  
  // Fallback to empty excerpt
  return '';
}

interface ChatSegmentMetadata {
  delay?: number;          // Delay before starting this segment
  speed?: number;          // Custom speed for this segment
  pause?: boolean;         // Whether to pause after this segment
  style?: {               // Visual styling for this segment
    background?: string;
    textColor?: string;
    fadeIn?: boolean;
  };
  transition?: {          // Transition effects
    type: 'fade' | 'slide' | 'type';
    duration: number;
  };
}

export class ChatSegment {
  content: string;
  metadata: ChatSegmentMetadata;
  index: number;
  
  constructor(content: string, index: number, metadata: ChatSegmentMetadata = {}) {
    this.content = content.trim();
    this.metadata = metadata;
    this.index = index;
  }

  // Extract metadata from HTML comments in content
  static parseMetadata(content: string): ChatSegmentMetadata {
    const metadataRegex = /<!--\s*@chat\s*({[^}]+})\s*-->/;
    const match = content.match(metadataRegex);
    if (match) {
      try {
        const metadata = JSON.parse(match[1]);
        // Remove the metadata comment from content
        content = content.replace(metadataRegex, '').trim();
        return metadata;
      } catch (e) {
        console.warn('Invalid chat metadata format:', match[1]);
      }
    }
    return {};
  }
}

export function splitContentByHorizontalRule(html: string): ChatSegment[] {
  // Split by <hr> tags, markdown horizontal rules, and control templates (--- {type})
  const segments = html
    // First replace all control templates and horizontal rules with <hr> tags
    .replace(/[\n\s]*---+\s+[^\n]+\n/g, '\n<hr>\n')  // Handle any control template (--- followed by text)
    .replace(/[\n\s]*---+[\n\s]*/g, '\n<hr>\n')      // Handle regular horizontal rules
    // Then split by <hr> tags
    .split(/<hr\s*\/?>/i);
  
  return segments
    .map((content, index) => {
      const trimmedContent = content.trim();
      if (trimmedContent.length === 0) return null;
      
      // Extract metadata from content if present
      const metadata = ChatSegment.parseMetadata(trimmedContent);
      return new ChatSegment(trimmedContent, index, metadata);
    })
    .filter((segment): segment is ChatSegment => segment !== null);
}

// Example usage in markdown:
/*
First segment content
<!-- @chat {"speed": 1.5, "delay": 1000} -->

---
Second segment with custom speed
<!-- @chat {"pause": true, "style": {"background": "dark"}} -->

---
Final segment
*/ 