export interface MediaFile {
  localPath: string;     // Original path relative to content root
  storagePath: string;   // Flat storage path in Supabase
  hash: string;          // Content hash for change detection
  mimeType: string;      // File MIME type
  size: number;          // File size
  lastModified: Date;    // Last modification time
  needsSync: boolean;    // Whether file needs syncing
  publicUrl?: string;    // Public URL after upload
}

export interface MediaRegistry {
  files: Record<string, MediaFile>;
  lastSync: Date;
  version: string;
}

// CommonJS compatibility
module.exports = {
  MediaFile: null, // TypeScript interface doesn't exist at runtime
  MediaRegistry: null // TypeScript interface doesn't exist at runtime
} 