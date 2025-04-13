import { SupabaseClient } from '@supabase/supabase-js'
import { MediaAsset, MediaSyncConfig, MediaSyncStatus, MediaSyncReport } from '../types/media'
import { promises as fs } from 'fs'
import path from 'path'
import crypto from 'crypto'
import mime from 'mime-types'

export class MediaSyncService {
  private client: SupabaseClient
  private config: MediaSyncConfig
  private status: MediaSyncStatus = {
    inProgress: false,
    lastSync: null,
    errors: []
  }

  constructor(client: SupabaseClient, config: MediaSyncConfig) {
    this.client = client
    this.config = config
  }

  private async calculateFileHash(filePath: string): Promise<string> {
    const fileBuffer = await fs.readFile(filePath)
    return crypto.createHash('sha256').update(fileBuffer).digest('hex')
  }

  private getStoragePath(contentRoot: string, filePath: string): string {
    // Get the relative path from content root, preserving the exact folder structure
    return path.relative(contentRoot, filePath)
  }

  private async updateFrontmatterWithRemoteUrl(mdFilePath: string, localPath: string, remoteUrl: string): Promise<void> {
    try {
      const content = await fs.readFile(mdFilePath, 'utf-8')
      const updatedContent = content.replace(
        new RegExp(`(url:\\s*["']?)${localPath.replace('./', '')}(["']?)`, 'g'),
        `$1${localPath}$2\n  remote_url: "${remoteUrl}"`
      )
      await fs.writeFile(mdFilePath, updatedContent)
    } catch (error) {
      console.error(`Failed to update frontmatter in ${mdFilePath}:`, error)
    }
  }

  private async findAssociatedMarkdownFiles(contentRoot: string, mediaPath: string): Promise<string[]> {
    const mdFiles: string[] = []
    const dir = path.dirname(mediaPath)
    const entries = await fs.readdir(dir, { withFileTypes: true })
    
    for (const entry of entries) {
      if (entry.isFile() && entry.name.endsWith('.md')) {
        const mdPath = path.join(dir, entry.name)
        const content = await fs.readFile(mdPath, 'utf-8')
        if (content.includes(path.basename(mediaPath))) {
          mdFiles.push(mdPath)
        }
      }
    }
    
    return mdFiles
  }

  async syncFile(contentRoot: string, filePath: string): Promise<MediaAsset> {
    const stats = await fs.stat(filePath)
    const mimeType = mime.lookup(filePath) || ''
    
    if (stats.size > this.config.maxFileSize) {
      throw new Error(`File size exceeds maximum allowed size of ${this.config.maxFileSize} bytes`)
    }

    const isVideo = mimeType.startsWith('video/')
    const allowedTypes = isVideo ? this.config.allowedVideoTypes : this.config.allowedImageTypes
    
    if (!allowedTypes.includes(mimeType)) {
      throw new Error(`Unsupported file type: ${mimeType}`)
    }

    const hash = await this.calculateFileHash(filePath)
    const storagePath = this.getStoragePath(contentRoot, filePath)
    
    const { data, error } = await this.client.storage
      .from(this.config.bucket)
      .upload(storagePath, await fs.readFile(filePath), {
        contentType: mimeType,
        upsert: true
      })

    if (error) {
      throw error
    }

    const { data: { publicUrl } } = this.client.storage
      .from(this.config.bucket)
      .getPublicUrl(storagePath)

    // Find and update associated markdown files with the remote URL
    const mdFiles = await this.findAssociatedMarkdownFiles(contentRoot, filePath)
    for (const mdFile of mdFiles) {
      await this.updateFrontmatterWithRemoteUrl(mdFile, `./${path.relative(path.dirname(mdFile), filePath)}`, publicUrl)
    }

    return {
      id: data.path,
      hash,
      filename: path.basename(filePath),
      path: storagePath,
      publicUrl,
      mimeType,
      size: stats.size,
      lastModified: stats.mtime
    }
  }

  private async findMediaFiles(dir: string): Promise<string[]> {
    const mediaFiles: string[] = []
    const entries = await fs.readdir(dir, { withFileTypes: true })

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name)
      
      if (entry.isDirectory()) {
        // Skip node_modules, .git, and other system directories
        if (!entry.name.startsWith('.') && entry.name !== 'node_modules') {
          const subDirFiles = await this.findMediaFiles(fullPath)
          mediaFiles.push(...subDirFiles)
        }
      } else {
        const mimeType = mime.lookup(fullPath) || ''
        if (mimeType.startsWith('image/') || mimeType.startsWith('video/')) {
          mediaFiles.push(fullPath)
        }
      }
    }

    return mediaFiles
  }

  async syncDirectory(contentRoot: string): Promise<MediaSyncReport> {
    const report: MediaSyncReport = {
      startTime: new Date(),
      endTime: null,
      totalFiles: 0,
      successfulUploads: 0,
      failedUploads: 0,
      errors: []
    }

    this.status.inProgress = true

    try {
      const mediaFiles = await this.findMediaFiles(contentRoot)
      report.totalFiles = mediaFiles.length

      for (const filePath of mediaFiles) {
        try {
          await this.syncFile(contentRoot, filePath)
          report.successfulUploads++
        } catch (error) {
          report.failedUploads++
          report.errors.push({
            file: path.relative(contentRoot, filePath),
            error: error instanceof Error ? error.message : String(error)
          })
        }
      }

      return {
        ...report,
        endTime: new Date()
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred'
      return {
        ...report,
        endTime: new Date(),
        errors: [...report.errors, {
          file: 'unknown',
          error: errorMessage
        }]
      }
    } finally {
      this.status.inProgress = false
      this.status.lastSync = new Date()
    }
  }

  getStatus(): MediaSyncStatus {
    return { ...this.status }
  }
} 