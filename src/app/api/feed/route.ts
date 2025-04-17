import { Feed } from 'feed';
import { NextResponse, type NextRequest } from 'next/server';
import { getAllPosts, type Post } from '@/lib/posts';
import { siteConfig } from '@/config/site';

function generateHtmlView(feedContent: string, feedType: string) {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${siteConfig.rss.title} - ${feedType} Feed</title>
  <style>
    body {
      font-family: system-ui, -apple-system, sans-serif;
      line-height: 1.5;
      max-width: 800px;
      margin: 0 auto;
      padding: 2rem;
      background: #f5f5f5;
    }
    pre {
      background: white;
      padding: 1rem;
      overflow: auto;
      border-radius: 4px;
      border: 1px solid #ddd;
    }
    .container {
      background: white;
      padding: 2rem;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .header {
      margin-bottom: 2rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid #eee;
    }
    .feed-url {
      padding: 1rem;
      background: #f8f8f8;
      border-radius: 4px;
      font-family: monospace;
      word-break: break-all;
    }
    .copy-button {
      margin-top: 1rem;
      padding: 0.5rem 1rem;
      background: #0070f3;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
    }
    .copy-button:hover {
      background: #0051cc;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${siteConfig.rss.title} - ${feedType} Feed</h1>
      <p>${siteConfig.rss.description}</p>
    </div>
    <div>
      <p>Feed URL:</p>
      <div class="feed-url" id="feedUrl">${siteConfig.site.url}/api/feed${feedType !== 'RSS' ? `?format=${feedType.toLowerCase()}` : ''}</div>
      <button class="copy-button" onclick="navigator.clipboard.writeText(document.getElementById('feedUrl').textContent)">
        Copy Feed URL
      </button>
    </div>
    <h2>Raw Feed Content:</h2>
    <pre><code>${feedContent.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></pre>
  </div>
</body>
</html>`;
}

export async function GET(request: NextRequest) {
  const { site, author, rss } = siteConfig;
  
  const feed = new Feed({
    title: rss.title,
    description: rss.description,
    id: site.url,
    link: site.url,
    language: site.language,
    favicon: `${site.url}${site.favicon}`,
    copyright: `${site.copyright} ${new Date().getFullYear()}`,
    author: {
      name: author.name,
      email: author.email,
      link: `${site.url}${author.link}`
    },
    feedLinks: {
      rss2: `${site.url}/api/feed`,
      json: `${site.url}/api/feed.json`,
      atom: `${site.url}/api/feed.atom`
    }
  });

  // Add categories
  rss.categories.forEach(category => {
    feed.addCategory(category);
  });

  const posts = await getAllPosts();

  posts.forEach((post: Post) => {
    const url = `${site.url}/blog/${post.slug}`;
    feed.addItem({
      title: post.title,
      id: url,
      link: url,
      description: post.description,
      content: post.content,
      author: [
        {
          name: post.author || author.name,
          email: author.email,
          link: `${site.url}${author.link}`
        }
      ],
      date: new Date(post.date),
      image: post.image ? `${site.url}${post.image}` : undefined,
    });
  });

  // Get format from query param or Accept header
  const accept = request.headers.get('accept') || '';
  const searchParams = request.nextUrl.searchParams;
  const format = searchParams.get('format') || '';
  const wantsHtml = accept.includes('text/html') && !format;

  // Handle different formats
  if (format === 'atom' || (!wantsHtml && accept.includes('application/atom+xml'))) {
    const atomFeed = feed.atom1();
    return wantsHtml
      ? new NextResponse(generateHtmlView(atomFeed, 'Atom'), {
          headers: { 'Content-Type': 'text/html' },
        })
      : new NextResponse(atomFeed, {
          headers: {
            'Content-Type': 'application/atom+xml',
            'Cache-Control': `public, max-age=${rss.ttl * 60}`,
          },
        });
  }

  if (format === 'json' || (!wantsHtml && accept.includes('application/json'))) {
    const jsonFeed = feed.json1();
    return wantsHtml
      ? new NextResponse(generateHtmlView(jsonFeed, 'JSON'), {
          headers: { 'Content-Type': 'text/html' },
        })
      : new NextResponse(jsonFeed, {
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': `public, max-age=${rss.ttl * 60}`,
          },
        });
  }

  // Default to RSS 2.0
  const rssFeed = feed.rss2();
  return wantsHtml
    ? new NextResponse(generateHtmlView(rssFeed, 'RSS'), {
        headers: { 'Content-Type': 'text/html' },
      })
    : new NextResponse(rssFeed, {
        headers: {
          'Content-Type': 'application/xml',
          'Cache-Control': `public, max-age=${rss.ttl * 60}`,
        },
      });
} 