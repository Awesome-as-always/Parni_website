import { getBlogPosts } from '@/lib/getBlogPosts';
import Link from 'next/link';
import BlogList from '@/components/BlogList';

export default async function TestPage() {
  const posts = await getBlogPosts();
  
  // Find the super_control post
  const superControlPost = posts.find(p => p.slug === 'blog/posts/fiction/super_control');
  
  if (superControlPost) {
    return (
      <BlogList 
        posts={[superControlPost]} 
        rootIndex={superControlPost}
      />
    );
  }
  
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">Blog Posts Test Page</h1>
      
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">All Posts</h2>
        <ul className="space-y-2">
          {posts.map(post => (
            <li key={post.slug} className="border p-4 rounded">
              <div><strong>Slug:</strong> {post.slug}</div>
              <div><strong>Title:</strong> {post.title}</div>
              <div>
                <strong>Links:</strong>
                <ul className="ml-4">
                  <li>
                    <Link href={`/blog/${post.slug.replace('blog/posts/', '')}`} className="text-blue-500 hover:underline">
                      Normal Link
                    </Link>
                  </li>
                  <li>
                    <Link href={`/blog/${post.slug.replace('blog/posts/', '').replace(/_/g, '-')}`} className="text-blue-500 hover:underline">
                      URL-friendly Link
                    </Link>
                  </li>
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </div>
      
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Fiction Posts</h2>
        <ul className="space-y-2">
          {posts
            .filter(post => post.slug.includes('fiction'))
            .map(post => (
              <li key={post.slug} className="border p-4 rounded">
                <div><strong>Slug:</strong> {post.slug}</div>
                <div><strong>Title:</strong> {post.title}</div>
                <div>
                  <strong>Links:</strong>
                  <ul className="ml-4">
                    <li>
                      <Link href={`/blog/${post.slug.replace('blog/posts/', '')}`} className="text-blue-500 hover:underline">
                        Normal Link
                      </Link>
                    </li>
                    <li>
                      <Link href={`/blog/${post.slug.replace('blog/posts/', '').replace(/_/g, '-')}`} className="text-blue-500 hover:underline">
                        URL-friendly Link
                      </Link>
                    </li>
                  </ul>
                </div>
              </li>
            ))}
        </ul>
      </div>
      
      <div>
        <h2 className="text-xl font-semibold mb-4">Direct Links</h2>
        <ul className="space-y-2">
          <li className="border p-4 rounded">
            <Link href="/blog/fiction/super-control" className="text-blue-500 hover:underline">
              /blog/fiction/super-control
            </Link>
          </li>
          <li className="border p-4 rounded">
            <Link href="/blog/fiction/super_control" className="text-blue-500 hover:underline">
              /blog/fiction/super_control
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
} 