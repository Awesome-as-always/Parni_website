const { GoogleGenAI } = require("@google/genai");
const fs = require("node:fs");
const path = require("path");
const dotenv = require("dotenv");

// Load environment variables
dotenv.config({ path: '.env.local' });

class GeminiImageGenerator {
  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY not found in environment variables");
    }
    this.ai = new GoogleGenAI({ apiKey });
    this.defaultOptions = {
      outputDir: "generated_images",
      outputFilename: "gemini-image", 
      numImages: 3,
      dryRun: false,
      force: false
    };
  }

  async generateImage(prompt, options = {}) {
    const mergedOptions = { ...this.defaultOptions, ...options };
    const { outputDir, outputFilename, numImages, dryRun, force } = mergedOptions;

    if (dryRun) {
      console.log(`[DRY RUN] Would generate ${numImages} images for prompt: "${prompt}"`);
      console.log(`[DRY RUN] Would save to directory: ${outputDir}`);
      console.log(`[DRY RUN] Would use filename pattern: ${outputFilename}-N.png`);
      return [];
    }

    // Ensure output directory exists
    const absoluteOutputDir = path.isAbsolute(outputDir) ? outputDir : path.resolve(outputDir);
    if (!fs.existsSync(absoluteOutputDir)) {
      fs.mkdirSync(absoluteOutputDir, { recursive: true });
      console.log(`📁 Created directory: ${absoluteOutputDir}`);
    }

    // Check for existing files unless force is true
    if (!force) {
      const existingFiles = [];
      for (let i = 1; i <= numImages; i++) {
        const filename = `${outputFilename}-${i}.png`;
        const filepath = path.join(absoluteOutputDir, filename);
        if (fs.existsSync(filepath)) {
          existingFiles.push(filepath);
        }
      }
      
      if (existingFiles.length > 0) {
        console.log(`⚠️  Existing images found:`);
        existingFiles.forEach(file => console.log(`  - ${file}`));
        console.log(`\n❌ Skipping generation to avoid overwriting existing files.`);
        console.log(`   Use --force to overwrite existing images.`);
        return existingFiles;
      }
    }

    console.log(`🎨 Generating ${numImages} image variations...`);
    console.log(`📂 Output directory: ${absoluteOutputDir}`);
    console.log(`📝 Filename pattern: ${outputFilename}-N.png`);

    const generatedFiles = [];

    for (let i = 0; i < numImages; i++) {
      try {
        console.log(`Generating image ${i + 1}/${numImages}...`);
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
            if (force || !fs.existsSync(filepath)) {
              fs.writeFileSync(filepath, buffer);
              generatedFiles.push(filepath);
              console.log(`✓ Image saved as ${filepath}`);
            } else {
              console.log(`⚠️  Skipped existing file: ${filepath}`);
            }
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
}

// Command line interface
if (require.main === module) {
  const args = process.argv.slice(2);
  const generator = new GeminiImageGenerator();

  if (args.length === 0) {
    console.log("Usage:");
    console.log("  Generate images from prompt:");
    console.log("    node imageGeneration.js prompt <text> [numImages] [--dir=path] [--filename=name] [--dry-run] [--force]");
    console.log("  Examples:");
    console.log("    node imageGeneration.js prompt 'A futuristic interface' 3");
    console.log("    node imageGeneration.js prompt 'Developer with code' 3 --dir=docs/musings/building_code/images --filename=vibe_interfaces");
    console.log("    node imageGeneration.js prompt 'Update existing' 3 --force  # Overwrites existing files");
    process.exit(1);
  }

  const command = args[0];
  const isDryRun = args.includes('--dry-run');
  const isForce = args.includes('--force');
  
  // Parse custom options
  const dirArg = args.find(arg => arg.startsWith('--dir='));
  const filenameArg = args.find(arg => arg.startsWith('--filename='));
  
  const customDir = dirArg ? dirArg.split('=')[1] : undefined;
  const customFilename = filenameArg ? filenameArg.split('=')[1] : undefined;
  
  const cleanArgs = args.filter(arg => !arg.startsWith('--'));
  
  if (command === "prompt") {
    const prompt = cleanArgs[1];
    const numImages = parseInt(cleanArgs[2] || "3");
    
    if (!prompt) {
      console.error("Please provide a prompt");
      process.exit(1);
    }

    const options = { 
      numImages, 
      dryRun: isDryRun,
      force: isForce,
      ...(customDir && { outputDir: customDir }),
      ...(customFilename && { outputFilename: customFilename })
    };

    generator.generateImage(prompt, options)
      .then((files) => {
        console.log("\n🎉 Image generation complete");
        if (files.length > 0) {
          console.log(`Generated ${files.length} images:`);
          files.forEach(file => console.log(`  - ${file}`));
        }
      })
      .catch(console.error);
  } else {
    console.error("Unknown command. Use 'prompt'");
    process.exit(1);
  }
}

module.exports = GeminiImageGenerator; 