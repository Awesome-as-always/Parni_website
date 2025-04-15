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
import { z } from 'zod';
import { MediaConfig } from '@/lib/types/media';

// Add Author interface
interface Author {
  name: string;
  title?: string;
  image?: string;
  bio?: string;
}

export type ChatSegmentType = 
  | 'warning'    // Any warning or alert message
  | 'narrative'  // Story narrative
  | 'dialogue'   // Character dialogue
  | 'system'     // System messages
  | 'header';    // Section headers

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
  coverMedia?: MediaConfig;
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
  chatSegments?: ChatSegment[];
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
      coverMedia: data.coverMedia || undefined,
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
      
      // Calculate length without markdown formatting for length check only
      const plainText = firstParagraph
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Keep link text
        .replace(/[*_~`#]/g, ''); // Remove markdown markers for length calculation only
      
      if (plainText.length <= maxLength) {
        excerptMarkdown = firstParagraph; // Use full markdown paragraph
      } else {
        // Find a good breaking point in the original markdown
        let currentLength = 0;
        let breakIndex = firstParagraph.length;
        let inMarkdown = false;
        let markdownBuffer = '';
        
        for (let i = 0; i < firstParagraph.length; i++) {
          const char = firstParagraph[i];
          
          if (char === '[' || char === '*' || char === '_' || char === '`') {
            inMarkdown = true;
            markdownBuffer += char;
            continue;
          }
          
          if (inMarkdown) {
            markdownBuffer += char;
            if (char === ']' || char === '*' || char === '_' || char === '`') {
              inMarkdown = false;
              // Only count the actual text length, not the markdown
              currentLength += markdownBuffer.replace(/[\[\]_*`]/g, '').length;
              markdownBuffer = '';
            }
            continue;
          }
          
          currentLength++;
          if (currentLength > maxLength - 3) {
            // Find the last space before this point
            const lastSpace = firstParagraph.lastIndexOf(' ', i);
            if (lastSpace !== -1) {
              breakIndex = lastSpace;
            } else {
              breakIndex = i;
            }
            break;
          }
        }
        
        excerptMarkdown = firstParagraph.slice(0, breakIndex).trim() + '...';
      }
    }
  }
  
  // Return the markdown directly instead of converting to HTML
  return excerptMarkdown || '';
}

// Define Zod schema for ChatSegmentMetadata
const ChatSegmentMetadataSchema = z.object({
  delay: z.number().optional(),          // Delay before starting this segment
  speed: z.number().optional(),          // Custom speed for this segment
  pause: z.boolean().optional(),         // Whether to pause after this segment
  type: z.enum(['warning', 'narrative', 'dialogue', 'system', 'header']).optional(), // Type of chat segment
  style: z.object({
    background: z.string().optional(),
    textColor: z.string().optional(),
    fadeIn: z.boolean().optional(),
  }).optional(),
  transition: z.object({
    type: z.enum(['fade', 'slide', 'type']).optional(),
    duration: z.number().optional(),
  }).optional(),
  storyControl: z.object({
    action: z.enum(['stop', 'pause', 'continue']).optional(),
    duration: z.number().optional(),
  }).optional(),
  sound: z.string().url().optional(), // Add sound property
}).passthrough(); // Allow other properties

// Define type from schema
export type ChatSegmentMetadata = z.infer<typeof ChatSegmentMetadataSchema>;

export class ChatSegment {
  content: string; // Processed HTML content
  metadata: ChatSegmentMetadata;
  index: number;

  constructor(content: string, index: number, metadata: ChatSegmentMetadata = {}) {
    this.content = content;
    this.index = index;
    this.metadata = metadata;
  }

  static parseMetadata(jsonString: string): ChatSegmentMetadata {
    try {
      const rawData = JSON.parse(jsonString);
      const parsed = ChatSegmentMetadataSchema.safeParse(rawData);
      if (parsed.success) {
        return parsed.data;
      } else {
        logger.warn(`Invalid chat segment metadata format: ${jsonString}. Errors: ${parsed.error.message}`);
        return {}; // Return default empty metadata on parse failure
      }
    } catch (error) {
      // Combine error into the message string
      logger.warn(`Error parsing chat segment metadata JSON: ${jsonString}. Error: ${error instanceof Error ? error.message : String(error)}`); 
      return {}; // Return default empty metadata on JSON parse error
    }
  }
}

// Interface for the raw segment before HTML conversion
interface RawMarkdownSegment {
  rawMarkdown: string;
  metadata: ChatSegmentMetadata;
  index: number;
}

/**
 * Splits markdown content by horizontal rules (--- or --- { ... }) 
 * and parses metadata associated with each segment.
 * @param markdownContent The raw markdown content after frontmatter.
 * @returns An array of RawMarkdownSegment objects.
 */
export function splitMarkdownIntoSegments(markdownContent: string): RawMarkdownSegment[] {
  // Normalize line endings
  const normalizedContent = markdownContent.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  // Regex to match the separator line globally
  const separatorRegex = /^---\s*({.*})?\s*$/gm;

  // Find all separators and their metadata first
  const separators: { index: number; metadata: ChatSegmentMetadata }[] = [];
  let match;
  while ((match = separatorRegex.exec(normalizedContent)) !== null) {
    let metadata: ChatSegmentMetadata = {};
    if (match[1]) { // JSON part captured
      metadata = ChatSegment.parseMetadata(match[1]);
    }
    separators.push({ index: match.index, metadata });
     // Explicitly reset lastIndex if the match was zero-length (though unlikely here)
     if (match.index === separatorRegex.lastIndex) {
        separatorRegex.lastIndex++;
    }
  }

  const segments: RawMarkdownSegment[] = [];
  let currentSegmentStart = 0;
  let segmentIndex = 0;

  // Add segment before the first separator (if any content exists)
  const firstSeparatorIndex = separators.length > 0 ? separators[0].index : normalizedContent.length;
  const firstSegmentText = normalizedContent.substring(currentSegmentStart, firstSeparatorIndex).trim();
  if (firstSegmentText) {
      segments.push({
          rawMarkdown: firstSegmentText,
          metadata: {}, // No metadata before the first separator
          index: segmentIndex++
      });
  }

  // Process segments between separators
  for (let i = 0; i < separators.length; i++) {
      const separator = separators[i];
      // Find the start of the text *after* the current separator line
      // We need to find the newline character after the separator's starting index
      const endOfSeparatorLine = normalizedContent.indexOf('\n', separator.index);
      const segmentStart = endOfSeparatorLine === -1 ? normalizedContent.length : endOfSeparatorLine + 1;

      const nextSeparatorIndex = (i + 1 < separators.length) ? separators[i + 1].index : normalizedContent.length;

      const segmentText = normalizedContent.substring(segmentStart, nextSeparatorIndex).trim();

      // Only add a segment if there's actual text content.
      // The metadata from the *current* separator applies to the *following* segment text.
      if (segmentText) {
          segments.push({
              rawMarkdown: segmentText,
              metadata: separator.metadata, // Metadata from the preceding separator
              index: segmentIndex++
          });
      } else if (Object.keys(separator.metadata).length > 0) {
          // If there's no text but there *is* metadata, create a segment for the metadata action
           segments.push({
              rawMarkdown: "", // Empty markdown
              metadata: separator.metadata,
              index: segmentIndex++
          });
      }
  }

  return segments;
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