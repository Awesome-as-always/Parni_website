# Media Synchronization Plan

## Overview
This plan outlines the strategy for maintaining synchronized media assets between local development and Supabase storage, ensuring consistent URLs and availability across environments.

## Directory Structure
```
/docs                    # Content root directory
  ├── blog/             # Blog posts with local media
  ├── fiction/          # Fiction with local media
  └── ...               # Other content directories

/media
  ├── registry/         # Media tracking
  │   └── registry.json # Registry of synced files
  └── scripts/         # Synchronization scripts
      ├── sync.ts      # Main sync utility
      └── types.ts     # Type definitions
```

## Implementation Steps

1. **Setup Storage Structure**
   - Create Supabase storage bucket:
     - `media` - For all media assets (flat structure)
   - Configure appropriate CORS and security policies

2. **Create Type Definitions**
   ```typescript
   // media/scripts/types.ts
   interface MediaFile {
     localPath: string;     // Original path relative to content root
     storagePath: string;   // Flat storage path in Supabase
     hash: string;          // Content hash for change detection
     mimeType: string;      // File MIME type
     size: number;          // File size
     lastModified: Date;    // Last modification time
     needsSync: boolean;    // Whether file needs syncing
     publicUrl?: string;    // Public URL after upload
   }
   ```

3. **Implement Sync Utility**
   - Features:
     - Dry run capability with files_to_upload.md
     - Flat storage structure using hashed filenames
     - Registry tracking of synced files
     - YAML frontmatter updates with remote_url
     - Removable files list generation

4. **Integration with Content**
   - Use local paths in content files
   - Support remote_url in frontmatter:
     ```yaml
     coverMedia:
       url: "./images/video.mp4"
       remote_url: "https://..."
     ```

## Scripts

1. **Sync Script**
   ```bash
   # Dry run to see what would be synced
   npm run media:sync -- --dry-run

   # Sync all media
   npm run media:sync

   # Clean up local files after sync
   npm run media:clean
   ```

## Configuration

1. **Environment Variables**
   ```env
   SUPABASE_URL=your_project_url
   SUPABASE_ANON_KEY=your_anon_key
   CONTENT_ROOT=./docs
   MEDIA_REGISTRY_PATH=./media/registry/registry.json
   ```

## Usage Guidelines

1. **Adding New Media**
   - Place files alongside content in appropriate directory
   - Run sync with dry-run first to verify
   - Run full sync
   - Use local paths in content, remote_url will be added automatically

2. **Development Workflow**
   - Keep media files local during development
   - Run sync before deployment
   - Remove local files using generated removable_files.md list

3. **Production**
   - Use remote_url when available
   - Fallback to local path for development
   - Registry tracks all synced files

## Security Considerations

1. **Access Control**
   - Public read-only access to media
   - Write access restricted to CI/CD
   - Hash-based filenames prevent enumeration

## Future Enhancements

1. **Content Sync**
   - Extend system to sync markdown content
   - Maintain content versioning
   - Handle content dependencies

2. **Optimization**
   - Image optimization pipeline
   - Video transcoding
   - Thumbnail generation

3. **Cleanup**
   - Orphaned media detection
   - Automatic cleanup of unused files
   - Version pruning

## Monitoring

1. **Storage Usage**
   - Track registry size
   - Monitor bandwidth
   - Alert on quota limits

2. **Sync Status**
   - Log all operations
   - Track failed syncs
   - Monitor registry consistency 