const { GoogleGenAI } = require("@google/genai");
const fs = require("node:fs");
const path = require("path");
const dotenv = require("dotenv");
const yaml = require('js-yaml');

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

  private getImageStyle(outputDir: string): string {
    let styleGuides: string[] = [];

    // Try to get global style guide
    try {
      const globalStyleFile = path.join(process.cwd(), 'docs', 'global_image_style.txt');
      if (fs.existsSync(globalStyleFile)) {
        const globalStyle = fs.readFileSync(globalStyleFile, 'utf-8');
        styleGuides.push('Global style:\n' + globalStyle.trim());
      }
    } catch (error) {
      console.log('Note: No global style guide found in docs/global_image_style.txt');
    }

    // Try to get local style guide
    try {
      const localStyleFile = path.join(outputDir, 'image_style.txt');
      if (fs.existsSync(localStyleFile)) {
        const localStyle = fs.readFileSync(localStyleFile, 'utf-8');
        styleGuides.push('Local style:\n' + localStyle.trim());
      }
    } catch (error) {
      console.log(`Note: No local style guide found in ${outputDir}`);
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
    if (!fs.existsSync(absoluteOutputDir)) {
      fs.mkdirSync(absoluteOutputDir, { recursive: true });
    }

    // Get style guide if it exists
    const style = this.getImageStyle(absoluteOutputDir);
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
            fs.writeFileSync(filepath, buffer);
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
        if (!fs.existsSync(imagePath)) {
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

  async processMarkdownFiles(directory: string, options: ImageGenerationOptions = {}): Promise<void> {
    const mergedOptions = { ...this.defaultOptions, ...options };
    const { dryRun } = mergedOptions;

    const tasks: ImageGenerationTask[] = [];
    
    // Recursively find all markdown files
    const findMarkdownFiles = (dir: string): string[] => {
      const files: string[] = [];
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory() && !entry.name.startsWith('.') && entry.name !== 'node_modules') {
          files.push(...findMarkdownFiles(fullPath));
        } else if (entry.name.endsWith('.md') || entry.name.endsWith('.mdx')) {
          files.push(fullPath);
        }
      }
      
      return files;
    };

    const files = findMarkdownFiles(directory);
    
    console.log(`\nFound ${files.length} markdown files to process:`);

    for (const file of files) {
      const content = fs.readFileSync(file, 'utf-8');
      const fileTasks = this.findImageTasks(content, file);
      
      // Set output directory to images/ in the same directory as the markdown file
      const fileDir = path.dirname(file);
      const localImagesDir = path.join(fileDir, 'images');
      const localOptions = { 
        ...mergedOptions, 
        outputDir: localImagesDir,
        outputFilename: path.basename(file, path.extname(file))
      };
      
      tasks.push(...fileTasks.map(task => ({
        ...task,
        outputDir: localImagesDir
      })));
      
      console.log(`\nFile: ${file}`);
      if (fileTasks.length === 0) {
        console.log('  No image tasks found');
      } else {
        console.log(`  Found ${fileTasks.length} image task(s):`);
        fileTasks.forEach(task => {
          console.log(`\n  Line ${task.line}: "${task.description}"`);
          console.log(`  Would save to: ${localImagesDir}`);
          console.log('  Context:');
          console.log('  ' + task.context.replace(/\n/g, '\n  '));
        });
      }
    }

    console.log(`\nSummary:`);
    console.log(`Total files to process: ${files.length}`);
    console.log(`Total images to generate: ${tasks.length}`);
    console.log(`Would generate ${mergedOptions.numImages} variations per image`);
    console.log(`Total images that would be generated: ${tasks.length * mergedOptions.numImages!}`);
    
    if (dryRun) {
      return;
    }

    // Ask for confirmation
    const readline = require('readline').createInterface({
      input: process.stdin,
      output: process.stdout
    });

    const answer = await new Promise<string>(resolve => {
      readline.question('\nWould you like to proceed with image generation? (y/N) ', resolve);
    });
    readline.close();

    if (answer.toLowerCase() !== 'y') {
      console.log('Image generation cancelled.');
      return;
    }

    // Process tasks with rate limiting
    const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
    const RATE_LIMIT_DELAY = 15000; // 15 seconds between batches
    const BATCH_SIZE = 3; // Number of images to generate before waiting

    for (let i = 0; i < tasks.length; i++) {
      const task = tasks[i];
      console.log(`\nProcessing image task from ${task.filePath}:${task.line}`);
      console.log(`Description: "${task.description}"`);
      
      try {
        await this.generateImage(task.description, {
          ...mergedOptions,
          outputDir: task.outputDir,
          outputFilename: path.basename(task.filePath, path.extname(task.filePath))
        });

        // If we've processed BATCH_SIZE tasks or it's the last task, wait
        if ((i + 1) % BATCH_SIZE === 0 && i < tasks.length - 1) {
          console.log(`\nWaiting ${RATE_LIMIT_DELAY/1000} seconds to respect rate limits...`);
          await delay(RATE_LIMIT_DELAY);
        }
      } catch (error: any) {
        if (error.message?.includes('429')) {
          console.log(`\nRate limit hit, waiting ${RATE_LIMIT_DELAY/1000} seconds before retrying...`);
          await delay(RATE_LIMIT_DELAY);
          i--; // Retry this task
        } else {
          console.error(`Error processing task:`, error);
        }
      }
    }
  }

  private getFrontmatterImageInfo(filePath: string): FrontmatterImageInfo | null {
    try {
      const content = fs.readFileSync(filePath, 'utf-8');
      const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
      
      if (!frontmatterMatch) {
        return null;
      }

      const frontmatter = yaml.load(frontmatterMatch[1]);
      const fileDir = path.dirname(filePath);
      const fileName = path.basename(filePath, path.extname(filePath));
      const expectedImagePath = `./images/${fileName}.png`;

      return {
        filePath,
        hasCoverImage: !!(frontmatter?.coverImage?.url),
        expectedImagePath
      };
    } catch (error) {
      console.error(`Error processing frontmatter in ${filePath}:`, error);
      return null;
    }
  }

  async auditFrontmatterImages(directory: string): Promise<void> {
    const files = this.findMarkdownFiles(directory);
    const missingImages: FrontmatterImageInfo[] = [];
    
    console.log(`\nAuditing ${files.length} markdown files for frontmatter images:`);
    
    for (const file of files) {
      const info = this.getFrontmatterImageInfo(file);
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
          this.addCoverImageToFrontmatter(info);
        }
        console.log('\nFrontmatter updates complete.');
      }
    }
  }

  private addCoverImageToFrontmatter(info: FrontmatterImageInfo): void {
    try {
      const content = fs.readFileSync(info.filePath, 'utf-8');
      const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
      
      if (!frontmatterMatch) {
        return;
      }

      const frontmatter = yaml.load(frontmatterMatch[1]);
      frontmatter.coverImage = {
        url: info.expectedImagePath,
        alt: `Illustration for ${path.basename(info.filePath, path.extname(info.filePath))}`,
        caption: `Generated illustration`
      };

      const newFrontmatterText = yaml.dump(frontmatter);
      const newContent = content.replace(/^---\n[\s\S]*?\n---/, `---\n${newFrontmatterText}---`);
      
      fs.writeFileSync(info.filePath, newContent, 'utf-8');
      console.log(`Updated frontmatter in ${info.filePath}`);

      // Create images directory if it doesn't exist
      const imagesDir = path.join(path.dirname(info.filePath), 'images');
      if (!fs.existsSync(imagesDir)) {
        fs.mkdirSync(imagesDir, { recursive: true });
      }
    } catch (error) {
      console.error(`Error updating frontmatter in ${info.filePath}:`, error);
    }
  }

  private findMarkdownFiles(dir: string): string[] {
    const files: string[] = [];
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    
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

    generator.processMarkdownFiles(directory, { numImages, dryRun: isDryRun })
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