const { GoogleGenAI } = require("@google/genai");
const fs = require("node:fs");
const path = require("path");
const dotenv = require("dotenv");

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

    const generatedFiles: string[] = [];

    for (let i = 0; i < numImages!; i++) {
      try {
        const response = await this.ai.models.generateContent({
          model: "gemini-2.0-flash-exp-image-generation",
          contents: prompt,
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
    const lines = content.split('\n');
    
    // First check for frontmatter
    let inFrontmatter = false;
    let frontmatterContent = '';
    let frontmatterImagePaths = new Set<string>();
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line === '---') {
        if (!inFrontmatter) {
          inFrontmatter = true;
          continue;
        } else {
          // Process frontmatter content
          const imageFields = ['image', 'thumbnail', 'hero', 'cover', 'featured_image'];
          const frontmatterLines = frontmatterContent.split('\n');
          
          for (const fLine of frontmatterLines) {
            for (const field of imageFields) {
              if (fLine.toLowerCase().startsWith(`${field}:`)) {
                const value = fLine.split(':')[1].trim().replace(/['"]/g, '');
                if (value && value.includes('/') || value.endsWith('.png') || value.endsWith('.jpg') || 
                    value.endsWith('.jpeg') || value.endsWith('.gif') || value.endsWith('.webp') || 
                    value.endsWith('.svg')) {
                  frontmatterImagePaths.add(value);
                }
              }
            }
          }
          inFrontmatter = false;
          frontmatterContent = '';
          continue;
        }
      }
      if (inFrontmatter) {
        frontmatterContent += line + '\n';
        continue;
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

    lines.forEach((line, index) => {
      for (const pattern of patterns) {
        const matches = line.matchAll(pattern.regex);
        for (const match of matches) {
          const { alt, src } = pattern.extract(match);
          
          // If this is a path we found in frontmatter, skip it
          if (frontmatterImagePaths.has(src)) {
            continue;
          }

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
  } else {
    console.error("Unknown command. Use 'prompt' or 'markdown'");
    process.exit(1);
  }
} 