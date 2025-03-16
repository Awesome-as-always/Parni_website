import { BlogPostProps, DocTree } from './getBlogPosts';

/**
 * Builds a tree structure from an array of blog posts
 */
export function buildDocTree(posts: BlogPostProps[]): DocTree {
  const tree: DocTree = {};
  
  // First pass: add all posts to the tree
  for (const post of posts) {
    // Skip drafts
    if (post.draft) continue;
    
    // Handle root index separately
    if (post.slug === 'index') {
      if (!tree['']) {
        tree[''] = { children: {} };
      }
      tree[''].post = post;
      continue;
    }
    
    // Split the slug into path segments
    const segments = post.slug.split('/');
    let currentNode = tree;
    
    // Create path in tree
    for (let i = 0; i < segments.length; i++) {
      const segment = segments[i];
      
      if (!currentNode[segment]) {
        currentNode[segment] = { children: {} };
      }
      
      // If this is the last segment, add the post
      if (i === segments.length - 1) {
        currentNode[segment].post = post;
      }
      
      // Move to next level
      currentNode = currentNode[segment].children;
    }
  }
  
  return tree;
} 