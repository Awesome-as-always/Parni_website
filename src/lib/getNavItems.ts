import path from 'path';

export interface NavItem {
  name: string;
  path: string;
  title: string;
}

/**
 * Reads the docs directory and returns navigation items for the header
 */
export async function getNavItems(): Promise<NavItem[]> {
  try {
    // Use dynamic import for fs to ensure it only runs on the server
    const fs = await import('fs/promises');
    
    const docsDirectory = path.join(process.cwd(), 'docs');
    const entries = await fs.readdir(docsDirectory, { withFileTypes: true });
    
    const navItems: NavItem[] = [];
    
    for (const entry of entries) {
      // Skip hidden files and system files
      if (entry.name.startsWith('.') || 
          entry.name === 'CNAME' || 
          entry.name === 'googlea9a370bba2a5d6db.html' ||
          entry.name === '.DS_Store') {
        continue;
      }
      
      // Skip assets directory as it's not a content section
      if (entry.name === 'assets') {
        continue;
      }
      
      // Format the title (convert snake_case or kebab-case to Title Case)
      const title = entry.name
        .replace(/\.(md|mdx)$/, '') // Remove file extension
        .replace(/_/g, ' ')         // Replace underscores with spaces
        .replace(/-/g, ' ')         // Replace hyphens with spaces
        .split(' ')
        .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
      
      // Create the path
      let itemPath = '';
      if (entry.isDirectory()) {
        itemPath = `/${entry.name}`;
      } else if (entry.name.endsWith('.md') || entry.name.endsWith('.mdx')) {
        // For markdown files at the root, create a direct path
        itemPath = `/${entry.name.replace(/\.(md|mdx)$/, '')}`;
      } else {
        // Skip non-markdown files
        continue;
      }
      
      navItems.push({
        name: entry.name,
        path: itemPath,
        title
      });
    }
    
    // Sort items alphabetically by title
    return navItems.sort((a, b) => a.title.localeCompare(b.title));
  } catch (e) {
    console.error('Error getting navigation items:', e);
    return [];
  }
} 