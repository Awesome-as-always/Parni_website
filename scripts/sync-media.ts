import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import path from 'path';
import fs from 'fs/promises';
import { createHash } from 'crypto';
import mime from 'mime-types';
import yaml from 'js-yaml';
import { Command } from 'commander';

// Load environment variables
config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface MediaFile {
  localPath: string;
  storagePath: string;
  hash: string;
  mimeType: string;
  size: number;
  lastModified: Date;
  needsSync: boolean;
  publicUrl?: string;
}

interface MediaRegistry {
  version: string;
  lastSync: Date | null;
  files: Record<string, MediaFile>;
}

const REGISTRY_PATH = './media/registry/registry.json';
const CONTENT_ROOT = './docs';
const BUCKET_NAME = process.env.MEDIA_SYNC_BUCKET || 'media';

async function loadRegistry(): Promise<MediaRegistry> {
  try {
    const data = await fs.readFile(REGISTRY_PATH, 'utf-8');
    return JSON.parse(data);
  } catch {
    return {
      version: '1.0',
      lastSync: null,
      files: {}
    };
  }
}

async function saveRegistry(registry: MediaRegistry): Promise<void> {
  await fs.writeFile(REGISTRY_PATH, JSON.stringify(registry, null, 2));
}

async function calculateFileHash(filePath: string): Promise<string> {
  const content = await fs.readFile(filePath);
  return createHash('sha256').update(content).digest('hex');
}

async function findMediaFiles(dir: string): Promise<MediaFile[]> {
  const mediaFiles: MediaFile[] = [];
  const registry = await loadRegistry();

  async function processFile(filePath: string): Promise<MediaFile | null> {
    const mimeType = mime.lookup(filePath) || '';
    if (!mimeType.startsWith('image/') && !mimeType.startsWith('video/')) {
      return null;
    }

    const hash = await calculateFileHash(filePath);
    const stats = await fs.stat(filePath);
    const storagePath = `${hash}${path.extname(filePath)}`;
    const existing = registry.files[filePath];

    return {
      localPath: filePath,
      storagePath,
      hash,
      mimeType,
      size: stats.size,
      lastModified: stats.mtime,
      needsSync: !existing || existing.hash !== hash
    };
  }

  async function walk(currentDir: string) {
    const entries = await fs.readdir(currentDir, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        if (!entry.name.startsWith('.')) {
          await walk(fullPath);
        }
      } else {
        const mediaFile = await processFile(fullPath);
        if (mediaFile) {
          mediaFiles.push(mediaFile);
        }
      }
    }
  }

  await walk(dir);
  return mediaFiles;
}

async function updateFrontmatter(mdFile: string, localPath: string, remoteUrl: string) {
  try {
    const content = await fs.readFile(mdFile, 'utf-8');
    const [frontmatter, ...contentParts] = content.split('---\\n');
    
    if (!frontmatter || contentParts.length === 0) return;

    const data = yaml.load(frontmatter) as Record<string, any>;
    let updated = false;

    // Update coverMedia if it exists
    if (data.coverMedia?.url === localPath) {
      data.coverMedia.remote_url = remoteUrl;
      updated = true;
    }

    // Update coverImage if it exists
    if (data.coverImage?.url === localPath) {
      data.coverImage.remote_url = remoteUrl;
      updated = true;
    }

    if (updated) {
      const updatedFrontmatter = yaml.dump(data);
      await fs.writeFile(mdFile, `---\\n${updatedFrontmatter}---\\n${contentParts.join('---\\n')}`);
    }
  } catch (error) {
    console.error(`Error updating frontmatter in ${mdFile}:`, error);
  }
}

async function findAssociatedMarkdownFiles(contentRoot: string, mediaPath: string): Promise<string[]> {
  const mdFiles: string[] = [];
  const dir = path.dirname(mediaPath);
  const entries = await fs.readdir(dir, { withFileTypes: true });
  
  for (const entry of entries) {
    if (entry.isFile() && entry.name.endsWith('.md')) {
      const mdPath = path.join(dir, entry.name);
      const content = await fs.readFile(mdPath, 'utf-8');
      if (content.includes(path.basename(mediaPath))) {
        mdFiles.push(mdPath);
      }
    }
  }
  
  return mdFiles;
}

async function syncMedia(dryRun = false) {
  try {
    const registry = await loadRegistry();
    const filesToSync = await findMediaFiles(CONTENT_ROOT);
    const removableFiles: string[] = [];

    console.log(`Found ${filesToSync.length} media files`);
    console.log(`${filesToSync.filter(f => f.needsSync).length} files need syncing`);

    if (dryRun) {
      await fs.writeFile(
        'files_to_upload.md',
        `# Files to Upload\n\n${filesToSync.filter(f => f.needsSync).map(f => f.localPath).join('\n')}`
      );
      return;
    }

    for (const file of filesToSync) {
      if (!file.needsSync) {
        removableFiles.push(file.localPath);
        continue;
      }

      try {
        const { data, error } = await supabase.storage
          .from(BUCKET_NAME)
          .upload(file.storagePath, await fs.readFile(file.localPath), {
            contentType: file.mimeType,
            upsert: true
          });

        if (error) {
          console.error(`Error uploading ${file.localPath}:`, error);
          continue;
        }

        const { data: { publicUrl } } = supabase.storage
          .from(BUCKET_NAME)
          .getPublicUrl(file.storagePath);

        registry.files[file.localPath] = {
          ...file,
          publicUrl,
          needsSync: false
        };

        // Update markdown files
        const mdFiles = await findAssociatedMarkdownFiles(CONTENT_ROOT, file.localPath);
        for (const mdFile of mdFiles) {
          await updateFrontmatter(
            mdFile,
            `./${path.relative(path.dirname(mdFile), file.localPath)}`,
            publicUrl
          );
        }

        console.log(`Synced ${file.localPath}`);
      } catch (error) {
        console.error(`Error processing ${file.localPath}:`, error);
      }
    }

    registry.lastSync = new Date();
    await saveRegistry(registry);

    if (removableFiles.length > 0) {
      await fs.writeFile(
        'removable_files.md',
        `# Files Safe to Remove\nThese files have been synced to storage and can be removed from the repository:\n\n${removableFiles.join('\n')}`
      );
    }
  } catch (error) {
    console.error('Error during sync:', error);
    process.exit(1);
  }
}

const program = new Command();

program
  .name('sync-media')
  .description('Synchronize media files with Supabase storage')
  .option('-d, --dry-run', 'Show what would be uploaded without actually uploading', false)
  .action(async (options) => {
    try {
      await syncMedia(options.dryRun);
    } catch (error) {
      console.error('Error:', error);
      process.exit(1);
    }
  });

program.parse(); 