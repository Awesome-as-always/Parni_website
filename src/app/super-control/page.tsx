import { getBlogPosts } from '@/lib/getBlogPosts';
import { notFound } from 'next/navigation';

export default async function SuperControlPage() {
  const posts = await getBlogPosts();
  
  // Find the super_control post
  const post = posts.find(p => p.slug === 'blog/posts/fiction/super_control');
  
  if (!post) {
    console.error('Super Control post not found');
    return notFound();
  }
  
  console.log(`Found Super Control post: ${post.slug}`);
  
  return (
    <div className="max-w-4xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6">{post.title}</h1>
      <div className="prose prose-lg" dangerouslySetInnerHTML={{ __html: post.htmlContent }} />
    </div>
  );
} 