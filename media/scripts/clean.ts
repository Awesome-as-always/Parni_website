import { promises as fs } from 'fs';
import * as path from 'path';
require('dotenv').config({ path: '.env.local' })

const registryPath = process.env.MEDIA_REGISTRY_PATH || './media/registry/registry.json'
const contentRoot = process.env.CONTENT_ROOT || './docs'

async function loadRegistry() {
  try {
    const data = await fs.readFile(registryPath, 'utf-8')
    return JSON.parse(data)
  } catch {
    throw new Error('Registry file not found. Please run media:sync first.')
  }
}

async function generateRemovableFilesList() {
  const registry = await loadRegistry()
  const removableFiles = Object.entries(registry.files)
    .filter(([_, file]) => file.publicUrl && !file.needsSync)
    .map(([localPath]) => path.join(contentRoot, localPath))

  await fs.writeFile(
    'removable_files.md',
    '# Files Safe to Remove\nThe following files have been synced to Supabase storage and can be safely removed:\n\n' +
    removableFiles.map(f => `- ${f}`).join('\n')
  )

  console.log(`Generated removable_files.md with ${removableFiles.length} files`)
}

// CLI handling
if (require.main === module) {
  generateRemovableFilesList().catch(console.error)
}

module.exports = { generateRemovableFilesList } 