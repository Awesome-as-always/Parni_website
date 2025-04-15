import { GoogleGenAI } from "@google/genai";
import * as fs from 'fs/promises';
import path from 'path';
import dotenv from "dotenv";
import yaml from 'js-yaml';
import matter from 'gray-matter';
import { readdirSync } from 'fs';
import type { Stats } from 'fs';

// Load environment variables
dotenv.config();

interface ImageGenerationOptions {
  outputDir?: string;
  outputFilename?: string;
  numImages?: number;
  dryRun?: boolean;
}

interface ImageGenerationTask {
  filePath: string;
  description: string;
  line: number;
  context: string;
  outputDir: string;
}

interface FrontmatterImageInfo {
  filePath: string;
  frontmatter: Record<string, unknown>;
  hasCoverImage: boolean;
  expectedImagePath: string;
}

class GeminiImageGenerator {
  private ai: any;
  private defaultOptions: ImageGenerationOptions = {
    outputDir: "generated_images",
    outputFilename: "gemini-image",
    numImages: 3,
    dryRun: false
  };

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY not found in environment variables");
    }
    this.ai = new GoogleGenAI({ apiKey });
  }

  private async getImageStyle(outputDir: string): Promise<string> {
    const styleGuides: string[] = [];

    try {
      const globalStyleFile = path.join(process.cwd(), 'docs', 'global_image_style.txt');
      try {
        await fs.access(globalStyleFile);
        const globalStyle = await fs.readFile(globalStyleFile, 'utf-8');
        styleGuides.push('Global style:\n' + globalStyle.trim());
      } catch (error) {
        // File doesn't exist, skip
      }
    } catch (error) {
      console.warn('Error reading global style:', error);
    }

    try {
      const localStyleFile = path.join(outputDir, 'image_style.txt');
      try {
        await fs.access(localStyleFile);
        const localStyle = await fs.readFile(localStyleFile, 'utf-8');
        styleGuides.push('Local style:\n' + localStyle.trim());
      } catch (error) {
        // File doesn't exist, skip
      }
    } catch (error) {
      console.warn('Error reading local style:', error);
    }

    if (styleGuides.length > 0) {
      console.log('Using style guides:');
      if (styleGuides[0]) console.log('- Global style from docs/global_image_style.txt');
      if (styleGuides[1]) console.log(`- Local style from ${outputDir}/image_style.txt`);
    }

    return styleGuides.join('\n\n');
  }

  async generateImage(prompt: string, options: ImageGenerationOptions = {}): Promise<string[]> {
    const mergedOptions = { ...this.defaultOptions, ...options };
    const { outputDir, outputFilename, numImages, dryRun } = mergedOptions;

    if (dryRun) {
      console.log(`[DRY RUN] Would generate ${numImages} images for prompt: "${prompt}"`);
      console.log(`[DRY RUN] Would save to directory: ${outputDir}`);
      console.log(`[DRY RUN] Would use filename pattern: ${outputFilename}-N.png`);
      return [];
    }

    // Ensure output directory exists
    const absoluteOutputDir = path.isAbsolute(outputDir!) ? outputDir! : path.resolve(outputDir!);
    if (!await fs.access(absoluteOutputDir).then(stats => stats.isDirectory())) {
      await fs.mkdir(absoluteOutputDir, { recursive: true });
    }

    // Get style guide if it exists
    const style = await this.getImageStyle(absoluteOutputDir);
    const fullPrompt = style ? `${prompt}\n\nStyle guide:\n${style}` : prompt;

    if (style) {
      console.log(`Using style guide from ${absoluteOutputDir}/image_style.txt`);
    }

    const generatedFiles: string[] = [];

    for (let i = 0; i < numImages!; i++) {
      try {
        const response = await this.ai.models.generateContent({
          model: "gemini-2.0-flash-exp-image-generation",
          contents: fullPrompt,
          config: {
            responseModalities: ["Text", "Image"],
          },
        });

        if (!response.candidates?.[0]?.content?.parts) {
          console.error('No content parts in response');
          continue;
        }

        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData?.data) {
            const imageData = part.inlineData.data;
            const buffer = Buffer.from(imageData, "base64");
            const filename = `${outputFilename}-${i + 1}.png`;
            const filepath = path.join(absoluteOutputDir, filename);
            await fs.writeFile(filepath, buffer);
            generatedFiles.push(filepath);
            console.log(`Image saved as ${filepath}`);
          } else if (part.text) {
            console.log(`Generation info: ${part.text}`);
          }
        }
      } catch (error) {
        console.error(`Error generating image ${i + 1}:`, error);
      }
    }

    return generatedFiles;
  }

  private findImageTasks(content: string, filePath: string): ImageGenerationTask[] {
    const tasks: ImageGenerationTask[] = [];
    
    // First check for coverImage in frontmatter using regex
    const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
    if (frontmatterMatch) {
      const frontmatterContent = frontmatterMatch[1];
      const coverImageMatch = frontmatterContent.match(/coverImage:\s*\n\s*url:\s*([^\n]+)\s*\n\s*alt:\s*([^\n]+)/);
      
      if (coverImageMatch) {
        const imageUrl = coverImageMatch[1].trim();
        const imageAlt = coverImageMatch[2].trim();
        
        // Get absolute path to where image should be
        const fileDir = path.dirname(filePath);
        const imagePath = path.join(fileDir, imageUrl);
        
        // Check if image exists
        if (!fs.access(imagePath).then(stats => stats.isFile())) {
          tasks.push({
            filePath,
            description: imageAlt,
            line: 1, // Frontmatter is always at start
            context: `Frontmatter coverImage: ${imageAlt}`,
            outputDir: path.dirname(imagePath)
          });
        }
      }
    }

    // Match various image patterns in the content
    const patterns = [
      {
        // Standard markdown image
        regex: /!\[([^\]]+)\]\(([^\)]*)\)/g,
        extract: (match: RegExpMatchArray) => ({ alt: match[1], src: match[2] })
      },
      {
        // HTML img tag
        regex: /<img[^>]*alt="([^"]*)"[^>]*(?:src="([^"]*)")?[^>]*>/g,
        extract: (match: RegExpMatchArray) => ({ alt: match[1], src: match[2] || '' })
      },
      {
        // MDX image component
        regex: /<Image[^>]*alt="([^"]*)"[^>]*(?:src="([^"]*)")?[^>]*>/g,
        extract: (match: RegExpMatchArray) => ({ alt: match[1], src: match[2] || '' })
      },
      {
        // Markdown reference style images
        regex: /!\[([^\]]+)\]\[([^\]]*)\]/g,
        extract: (match: RegExpMatchArray) => ({ alt: match[1], src: '' })
      }
    ];

    const lines = content.split('\n');
    
    lines.forEach((line, index) => {
      for (const pattern of patterns) {
        const matches = line.matchAll(pattern.regex);
        for (const match of matches) {
          const { alt, src } = pattern.extract(match);
          
          // If the alt text looks like a path, skip it
          if (alt && (alt.includes('/') || alt.endsWith('.png') || alt.endsWith('.jpg') || 
              alt.endsWith('.jpeg') || alt.endsWith('.gif') || alt.endsWith('.webp') || 
              alt.endsWith('.svg'))) {
            continue;
          }

          // If we have a meaningful alt text and no source (or empty source)
          if (alt && (!src || src.trim() === '')) {
            // Get some context by including surrounding lines
            const contextStart = Math.max(0, index - 2);
            const contextEnd = Math.min(lines.length, index + 3);
            const context = lines.slice(contextStart, contextEnd).join('\n');
            
            tasks.push({
              filePath,
              description: alt,
              line: index + 1,
              context,
              outputDir: ""
            });
          }
        }
      }

      // Also check for bare image descriptions in code blocks or comments that might need visualization
      const imageDescriptionPatterns = [
        /```mermaid\s+([\s\S]*?)```/g,  // Mermaid diagrams
        /```plantuml\s+([\s\S]*?)```/g,  // PlantUML diagrams
        /```diagram\s+([\s\S]*?)```/g,   // Generic diagrams
        /<!--\s*image:\s*([^>]*?)-->/g,  // HTML comments with image descriptions
      ];

      for (const pattern of imageDescriptionPatterns) {
        const matches = line.matchAll(pattern);
        for (const match of matches) {
          const description = match[1]?.trim();
          if (description) {
            tasks.push({
              filePath,
              description,
              line: index + 1,
              context: `Diagram/Image Description: ${description}`,
              outputDir: ""
            });
          }
        }
      }
    });

    return tasks;
  }

  private extractFrontmatter(content: string): Record<string, any> | null {
    try {
      const { data } = matter(content);
      return data;
    } catch (error) {
      console.error('Error extracting frontmatter:', error);
      return null;
    }
  }

  private async processMarkdownFile(filePath: string): Promise<void> {
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      const frontmatter = this.extractFrontmatter(content);
      if (!frontmatter) {
        console.warn(`No frontmatter found in ${filePath}`);
        return;
      }
      
      const fileTasks = this.findImageTasks(content, filePath);
      for (const task of fileTasks) {
        await this.generateImage(task.description, {
          ...this.defaultOptions,
          outputDir: task.outputDir,
          outputFilename: path.basename(filePath, path.extname(filePath))
        });
      }
    } catch (error) {
      console.error(`Error processing markdown file ${filePath}:`, error);
      throw error;
    }
  }

  public async processMarkdownFiles(target: string): Promise<void> {
    try {
      const stats: Stats = await fs.stat(target);
      if (stats.isDirectory()) {
        const entries = await fs.readdir(target, { withFileTypes: true });
        for (const entry of entries) {
          const fullPath = path.join(target, entry.name);
          if (entry.isDirectory()) {
            await this.processMarkdownFiles(fullPath);
          } else if (entry.isFile() && entry.name.endsWith('.md')) {
            await this.processMarkdownFile(fullPath);
          }
        }
      } else if (target.endsWith('.md')) {
        await this.processMarkdownFile(target);
      }
    } catch (error) {
      console.error(`Error processing ${target}:`, error);
      throw error;
    }
  }

  private async getFrontmatterImageInfo(filePath: string): Promise<FrontmatterImageInfo | null> {
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
      
      if (frontmatterMatch) {
        const frontmatterContent = frontmatterMatch[1];
        const frontmatter = yaml.load(frontmatterContent) as Record<string, unknown>;
        const hasCoverImage = 'coverImage' in frontmatter;
        
        return {
          filePath,
          frontmatter,
          hasCoverImage,
          expectedImagePath: hasCoverImage ? frontmatter.coverImage as string : ''
        };
      }
    } catch (error) {
      console.error(`Error reading frontmatter from ${filePath}:`, error);
    }
    return null;
  }

  async auditFrontmatterImages(directory: string): Promise<void> {
    const files = this.findMarkdownFiles(directory);
    const missingImages: FrontmatterImageInfo[] = [];
    
    console.log(`\nAuditing ${files.length} markdown files for frontmatter images:`);
    
    for (const file of files) {
      const info = await this.getFrontmatterImageInfo(file);
      if (info && !info.hasCoverImage) {
        missingImages.push(info);
        console.log(`\nFile: ${file}`);
        console.log(`  Missing coverImage in frontmatter`);
        console.log(`  Expected: ${info.expectedImagePath}`);
      }
    }
    
    console.log(`\nSummary:`);
    console.log(`Total files checked: ${files.length}`);
    console.log(`Files missing coverImage: ${missingImages.length}`);
    
    if (missingImages.length > 0) {
      const readline = require('readline').createInterface({
        input: process.stdin,
        output: process.stdout
      });

      const answer = await new Promise<string>(resolve => {
        readline.question('\nWould you like to add the missing coverImage fields? (y/N) ', resolve);
      });
      readline.close();

      if (answer.toLowerCase() === 'y') {
        for (const info of missingImages) {
          await this.addCoverImageToFrontmatter(info);
        }
        console.log('\nFrontmatter updates complete.');
      }
    }
  }

  private async addCoverImageToFrontmatter(info: FrontmatterImageInfo): Promise<void> {
    try {
      const content = await fs.readFile(info.filePath, 'utf-8');
      const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
      
      if (!frontmatterMatch) {
        throw new Error('No frontmatter found');
      }

      const frontmatterContent = frontmatterMatch[1];
      const frontmatter = yaml.load(frontmatterContent) as Record<string, unknown>;
      
      // Add cover image path
      const imagesDir = 'images';
      const imageFilename = `cover.png`;
      frontmatter.coverImage = path.join(imagesDir, imageFilename);
      
      // Convert back to YAML
      const newFrontmatterText = yaml.dump(frontmatter);
      const newContent = content.replace(/^---\n[\s\S]*?\n---/, `---\n${newFrontmatterText}---`);
      
      await fs.writeFile(info.filePath, newContent, 'utf-8');
      console.log(`Updated frontmatter in ${info.filePath}`);

      // Create images directory if it doesn't exist
      const imagesDirPath = path.join(path.dirname(info.filePath), 'images');
      try {
        await fs.access(imagesDirPath);
      } catch {
        await fs.mkdir(imagesDirPath, { recursive: true });
      }
    } catch (error) {
      console.error(`Error updating frontmatter in ${info.filePath}:`, error);
      throw error;
    }
  }

  private findMarkdownFiles(dir: string): string[] {
    const files: string[] = [];
    const entries = readdirSync(dir, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory() && !entry.name.startsWith('.') && entry.name !== 'node_modules') {
        files.push(...this.findMarkdownFiles(fullPath));
      } else if (entry.name.endsWith('.md') || entry.name.endsWith('.mdx')) {
        files.push(fullPath);
      }
    }
    
    return files;
  }

  public async findMissingCoverImages(directory: string): Promise<FrontmatterImageInfo[]> {
    const missingImages: FrontmatterImageInfo[] = [];
    
    try {
      const entries = await fs.readdir(directory, { withFileTypes: true });
      
      for (const entry of entries) {
        const fullPath = path.join(directory, entry.name);
        
        if (entry.isDirectory() && !entry.name.startsWith('.') && entry.name !== 'node_modules') {
          const subDirResults = await this.findMissingCoverImages(fullPath);
          missingImages.push(...subDirResults);
        } else if (entry.name.endsWith('.md') || entry.name.endsWith('.mdx')) {
          const content = await fs.readFile(fullPath, 'utf-8');
          const frontmatter = this.extractFrontmatter(content);
          const hasCoverImage = frontmatter && frontmatter.coverImage && typeof frontmatter.coverImage === 'string';
          
          if (!hasCoverImage) {
            missingImages.push({
              filePath: fullPath,
              frontmatter: frontmatter || {},
              hasCoverImage: false,
              expectedImagePath: path.join(path.dirname(fullPath), 'images', path.basename(fullPath, path.extname(fullPath)) + '.png')
            });
          }
        }
      }
    } catch (error) {
      console.error('Error finding missing cover images:', error);
      throw error;
    }
    
    return missingImages;
  }
}

// Export the class
module.exports = GeminiImageGenerator;

// Command line interface
if (require.main === module) {
  const args = process.argv.slice(2);
  const generator = new GeminiImageGenerator();

  if (args.length === 0) {
    console.log("Usage:");
    console.log("  Generate images from prompt:");
    console.log("    node imageGeneration.js prompt <text> [numImages] [--dry-run]");
    console.log("  Process markdown files:");
    console.log("    node imageGeneration.js markdown <directory> [numImages] [--dry-run]");
    console.log("  Audit frontmatter images:");
    console.log("    node imageGeneration.js audit <directory>");
    process.exit(1);
  }

  const command = args[0];
  const isDryRun = args.includes('--dry-run');
  // Remove --dry-run from args if present
  const cleanArgs = args.filter(arg => arg !== '--dry-run');
  
  if (command === "prompt") {
    const prompt = cleanArgs[1];
    const numImages = parseInt(cleanArgs[2] || "3");
    
    if (!prompt) {
      console.error("Please provide a prompt");
      process.exit(1);
    }

    generator.generateImage(prompt, { numImages, dryRun: isDryRun })
      .then(() => console.log("Image generation complete"))
      .catch(console.error);
  } else if (command === "markdown") {
    const directory = cleanArgs[1];
    const numImages = parseInt(cleanArgs[2] || "3");
    
    if (!directory) {
      console.error("Please provide a directory");
      process.exit(1);
    }

    generator.processMarkdownFiles(directory)
      .then(() => console.log("Markdown processing complete"))
      .catch(console.error);
  } else if (command === "audit") {
    const directory = cleanArgs[1];
    
    if (!directory) {
      console.error("Please provide a directory");
      process.exit(1);
    }

    generator.auditFrontmatterImages(directory)
      .then(() => console.log("Audit complete"))
      .catch(console.error);
  } else {
    console.error("Unknown command. Use 'prompt', 'markdown', or 'audit'");
    process.exit(1);
  }
} 