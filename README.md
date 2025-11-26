# Next.js GitHub Markdown Blog

A modern, feature-rich documentation and blog platform that uses GitHub as a CMS. Transform your Markdown files from your docs directory into a beautiful, responsive site with minimal setup. Perfect for developers who want to maintain their documentation alongside their code.

## ✨ Features

### Content Management
- 📝 Write posts in Markdown with full GitHub Flavored Markdown support
- 🎨 Frontmatter for rich metadata and customization
- 📑 Automatic category and tag organization
- 📊 Reading time estimation

### Design & UI
- 🎯 Responsive, mobile-first design
- 🖼️ Optimized image loading with blur placeholders
- 🌙 Smooth animations and transitions
- 📱 Progressive Web App (PWA) ready
- 🎨 Customizable design system via Tailwind CSS

### Performance & SEO
- ⚡ Static Site Generation (SSG) for optimal performance
- 🔍 SEO optimized with meta tags and structured data
- 📱 Mobile performance optimized
- 🖼️ Automatic image optimization
- 🗺️ Automatic sitemap generation

### Social & Sharing
- 🔗 Social media sharing buttons
- 👥 Author profiles and bios
- 📊 Reading progress indicator
- ⬆️ Scroll to top button
- 💬 Related posts suggestions

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm/yarn/bun
- A GitHub account
- A GitHub repository with a `docs` directory containing your Markdown files

### Basic Setup

1. Clone this repository:
```bash
git clone https://github.com/yourusername/nextjs-github-markdown-blog.git
cd nextjs-github-markdown-blog
```

2. Install dependencies:
```bash
npm install   # or yarn install or bun install
```

3. Ensure your GitHub repository has a `docs` directory:
   - Create a `docs` directory in your repository
   - Add your Markdown files to this directory
   - Create a personal access token with `repo` scope
   - Copy the token for the next step

4. Create a `.env.local` file:
```env
# Required
GITHUB_REPO=username/your-repo-name
GITHUB_TOKEN=your_github_token_here
DOCS_DIRECTORY=docs  # The directory containing your Markdown files

# Optional but recommended
NEXT_PUBLIC_SITE_URL=https://your-docs-domain.com
NEXT_PUBLIC_SITE_NAME=Your Documentation
NEXT_PUBLIC_SITE_DESCRIPTION=Your documentation description
NEXT_PUBLIC_TWITTER_HANDLE=@yourusername
```

5. Run the development server:
```bash
npm run dev   # or yarn dev or bun dev
```

### Integrating with Existing Next.js App

1. Copy the required directories to your project:
```
src/
├── components/    # Blog components
├── lib/          # Blog utilities
└── app/
    └── blog/     # Blog pages
```

2. Add required dependencies to your `package.json`:
```json
{
  "dependencies": {
    "gray-matter": "^4.0.3",
    "reading-time": "^1.5.0",
    "rehype": "^13.0.2",
    "rehype-highlight": "^7.0.1",
    "rehype-prism-plus": "2.0.0",
    "rehype-raw": "^7.0.0",
    "rehype-sanitize": "6.0.0",
    "rehype-stringify": "10.0.1",
    "remark": "15.0.1",
    "remark-gfm": "4.0.0",
    "remark-html": "^16.0.1",
    "remark-parse": "11.0.0",
    "remark-rehype": "11.1.1"
  }
}
```

3. Add the blog routes to your `next.config.mjs`:
```javascript
const nextConfig = {
  // ... your existing config
  images: {
    domains: [
      'raw.githubusercontent.com',
      'github.com',
      '**.githubusercontent.com'
    ],
  }
};
```

4. Add the required environment variables mentioned above.

## 🖼️ Image Generation

This project includes an AI-powered image generation utility that can automatically create images based on your Markdown file's alt text descriptions.

### Setup for Image Generation

1. Create a `.env.local` file (if you haven't already) and add your Gemini API key:
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

2. Create style guide files (optional):
   - Global style guide: `docs/global_image_style.txt`
   - Local style guide for specific directories: `docs/your-section/images/image_style.txt`

### Using Image Generation

You can generate images in several ways:

1. Generate images for a single Markdown file:
```bash
npx ts-node src/utils/imageGeneration.ts markdown path/to/your/file.md
```

2. Generate images for all Markdown files in a directory:
```bash
npx ts-node src/utils/imageGeneration.ts markdown path/to/your/directory
```

3. Run a dry run to see what images would be generated without actually creating them:
```bash
npx ts-node src/utils/imageGeneration.ts markdown path/to/your/directory --dry-run
```

### Image Generation Format

To generate images, ensure your Markdown files include the `coverImage` section in the frontmatter:

```markdown
---
title: "Your Post Title"
# ... other frontmatter properties
coverImage:
  url: "./images/your-image-name.png"  # Relative path where the image will be saved
  alt: "A detailed description of what the image should contain" # This is used to generate the image
  caption: "Generated illustration"
---
```

The image generation utility will:
1. Look for Markdown files with coverImage sections
2. Check if the specified image already exists
3. If not, use the alt text as a prompt to generate the image via Gemini API
4. Save the generated image to the specified path
5. Generate multiple variations by default (configurable)

## 📝 Documentation Format

Create your documentation as Markdown files in your repository's `docs` directory. Here's a complete example showing all supported features:

```markdown
---
title: "Introducing Our New Next.js Blogging System with Tailwind CSS"
date: "2024-09-28"
excerpt: "A look at our sleek and efficient new blogging system built with Next.js and Tailwind CSS, designed for fast, responsive, and visually appealing content delivery."
category: "Web Development"
tags: ["Next.js", "Tailwind CSS", "Blogging", "GitHub"]
coverImage: "https://raw.githubusercontent.com/Dicklesworthstone/yto_blog_posts/refs/heads/main/blog_01_banner.webp"
author: "Jeffrey Emanuel"
authorImage: "https://pbs.twimg.com/profile_images/1225476100547063809/53jSWs7z_400x400.jpg"
authorBio: "Software Engineer and Founder of YouTube Transcript Optimizer"
---

# Introducing Our New Next.js Blogging System with Tailwind CSS

## A Sleek and Efficient Way to Share Your Thoughts

![Blog System Banner](https://raw.githubusercontent.com/Dicklesworthstone/yto_blog_posts/refs/heads/main/blog_01_banner.webp)

Hello, fellow developers and tech enthusiasts! Today, I'm excited to introduce our brand new blogging system built with Next.js and styled with Tailwind CSS. This powerful combination allows for a fast, responsive, and visually appealing blog that's easy to maintain and expand.

### Key Features

1. **GitHub-Powered Content**: All our blog posts are stored as Markdown files in a public GitHub repository. This means version control and collaboration are built right in!

2. **Automatic Updates**: The system periodically checks for new Markdown files in the repo, ensuring that new posts are automatically added to the blog without manual intervention.

3. **Responsive Design**: Thanks to Tailwind CSS, our blog looks great on devices of all sizes. From mobile phones to wide-screen desktops, the reading experience is always optimal.

4. **Fast Loading**: Next.js's static site generation capabilities mean that our blog pages load incredibly quickly, providing a smooth user experience.

5. **Rich Markdown Support**: We support GitHub Flavored Markdown, allowing for a wide range of formatting options. Let's test some of them:

   - *Italic* and **bold** text
   - [Links to external sites](https://nextjs.org)
   - Lists (like this one!)
   - And even code blocks:

     ```javascript
     const getBlogPosts = async () => {
       const response = await fetch('https://api.github.com/repos/user/blog-posts/contents');
       const files = await response.json();
       return files.filter(file => file.name.endsWith('.md'));
     };
     ```

6. **SEO Optimized**: Each blog post comes with customizable metadata, ensuring that our content is easily discoverable by search engines.

### How It Works

Our blogging system leverages the power of Next.js's API routes and static site generation. Here's a simplified overview of the process:

1. Markdown files are added to our GitHub repository.
2. Our Next.js app periodically fetches the list of files from the GitHub API.
3. When a new file is detected, the app fetches its content and processes the Markdown.
4. The processed content is then rendered using our custom React components, styled with Tailwind CSS.
5. Next.js generates static pages for each blog post, ensuring fast load times.

### What's Next?

We're constantly working on improving our blogging system. Some features we're considering for future updates include:

- Comment system integration
- Social media sharing buttons
- Dark mode toggle
- RSS feed generation

## Conclusion

This new blogging system represents a significant step forward in our content management capabilities. It combines the simplicity of Markdown with the power of modern web technologies to create a blogging experience that's enjoyable for both writers and readers.

We're excited to use this system for sharing more updates, tutorials, and thoughts with you all. Stay tuned for more posts coming soon!

---

*This post was written in Markdown and automatically rendered by our Next.js blogging system. Pretty cool, huh?*
```

### Frontmatter Fields Explained

The frontmatter section at the top of each Markdown file (between the `---` markers) defines the post's metadata. See `frontmatter_template.yaml` for a complete template with examples.

#### Required Fields
- `title`: The main title of your blog post
- `date`: Publication date in "YYYY-MM-DD" format
- `description`: A brief description used for SEO and previews
- `draft`: Boolean indicating if the post is ready for publication
- `categories`: Array of categories (at least one required)

#### Optional Fields
- `author`: Object containing author details:
  - `name`: Author's full name
  - `title`: Author's role or title
  - `image`: Path to author's profile picture
- `tags`: Array of related topics for granular categorization
- `coverImage`: Object containing image details:
  - `url`: Path to the post's main image
  - `alt`: Accessibility text
  - `caption`: Optional caption text
- `series`: Object for posts in a series:
  - `name`: Series name
  - `order`: Post's order in the series
- `shareBlurbs`: Platform-specific sharing text:
  - `facebook`: Facebook-optimized description
  - `twitter`: Twitter/X message
  - `linkedin`: LinkedIn post content
- `bullets`: Array of key takeaways or highlights
- `excerpt`: Alternative preview text (if different from description)
- `customSlug`: Override default URL slug
- `featured`: Boolean to feature the post
- `weight`: Custom ordering weight

Example:
```yaml
---
title: "Organizations as Code"
date: "2024-02-03"
description: "The Next Evolution to Enable AI-Native Companies"
draft: true
categories:
  - Business
  - Technology
author:
  name: "Ian Derrington"
  image: "/images/authors/i_logo.png"
---
```

### Supported Markdown Features

The blog system supports all standard Markdown features plus GitHub Flavored Markdown (GFM) extensions:

- Headers (H1-H6)
- Bold and italic text
- Ordered and unordered lists
- Code blocks with syntax highlighting
- Tables
- Blockquotes
- Images
- Links
- Task lists
- Strikethrough text
- Emoji shortcodes
- Automatic URL linking
- Footnotes

### Images and Assets

Images can be referenced in two ways:
1. Direct URLs to images hosted anywhere
2. Relative paths to images stored in your blog posts repository

For optimal performance, we recommend:
- Using WebP format for images
- Hosting images in your GitHub repository alongside posts
- Keeping image files under 1MB when possible
- Using descriptive alt text for accessibility

### File Naming Convention

We recommend naming your blog post files using kebab-case with a date prefix:
```
2024-09-28-introducing-nextjs-blog-system.md
```

This helps with:
- Chronological ordering
- URL slugs
- File organization
- Post identification

### File Organization

We recommend organizing your documentation files in the `docs` directory like this:

```
docs/
├── getting-started/
│   ├── installation.md
│   └── configuration.md
├── guides/
│   ├── basic-usage.md
│   └── advanced-features.md
└── api/
    └── reference.md
```

This helps with:
- Logical content organization
- Automatic sidebar generation
- Easy navigation
- Content discovery

## 🎨 Customization

### Design System

Modify `tailwind.config.ts` to customize your design:

```typescript
theme: {
  extend: {
    colors: {
      primary: {
        // Your color palette
      },
    },
    typography: {
      // Your typography scale
    },
    // ... other customizations
  }
}
```

### Components

All components are in `src/components/`. Key components you might want to customize:

- `BlogPost.tsx`: Individual post layout
- `BlogList.tsx`: Post list/grid layout
- `RelatedPosts.tsx`: Related posts section
- `SocialShare.tsx`: Social sharing buttons

### Advanced Configuration

Create a `blog.config.ts` file for additional settings:

```typescript
export default {
  postsPerPage: 10,
  featuredPostsCount: 3,
  defaultAuthor: {
    name: 'Your Name',
    image: '/images/default-avatar.jpg',
    bio: 'Your bio'
  },
  social: {
    twitter: 'yourusername',
    github: 'yourusername',
    linkedin: 'yourusername'
  }
};
```

## 🚀 Deployment

### Vercel (Recommended)
1. Push your code to GitHub
2. Import your repository on Vercel
3. Add environment variables
4. Deploy!

### Other Platforms
The blog supports any platform that can host Next.js applications:

- Netlify
- AWS Amplify
- Digital Ocean
- Self-hosted

## 📈 Analytics Integration

The blog is prepared for various analytics solutions:

```typescript
// Add to src/app/layout.tsx
import { GoogleAnalytics } from '@next/third-parties/google'

export default function RootLayout({ children }) {
  return (
    <html>
      <head>
        <GoogleAnalytics gaId="G-YOUR-ID" />
      </head>
      <body>{children}</body>
    </html>
  )
}
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

MIT - feel free to use this project however you'd like.

## 🙏 Acknowledgments

This project is built with and inspired by:
- [Next.js](https://nextjs.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [React Icons](https://react-icons.github.io/react-icons/)
- And many other open-source projects

# Media Management

## Media Synchronization

This project supports automatic media synchronization with Supabase storage. This allows us to:
1. Keep media files in version control during development
2. Automatically sync media to cloud storage for production
3. Use local media paths in development and remote URLs in production

### Setup

1. Create a Supabase project and get your project URL and anon key
2. Add the following to your `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
   MEDIA_SYNC_BUCKET=media
   ```

### Usage

1. Place media files in your content directories (e.g., `docs/blog/images/`)
2. Reference media in your markdown files using local paths:
   ```yaml
   ---
   coverMedia:
     url: "./images/example.jpg"
     type: "image"
   ---
   ```

3. Run the media sync script:
   ```bash
   # Dry run to see what would be uploaded
   npm run media:sync:dry

   # Actually sync media
   npm run media:sync
   ```

4. The script will:
   - Upload new/changed media to Supabase storage
   - Update markdown frontmatter with remote URLs
   - Generate a list of files that can be safely removed from the repo

### Development vs Production

- In development, the CoverMedia component uses local paths
- In production, it automatically uses remote URLs when available
- This ensures fast local development while optimizing for production

### Media Registry

The media registry at `media/registry/registry.json` tracks:
- File hashes to detect changes
- Local and remote paths
- Sync status

Do not edit this file manually.

## 🎙️ Text-to-Speech (TTS) Integration

This project has been evaluated for text-to-speech integration to enable audio narration of blog posts. Comprehensive research has been conducted on leading TTS providers and a caching API architecture has been designed.

### Folder-Level Configuration

**NEW:** TTS and other frontmatter settings can now be configured at the folder level and inherited by all files in that directory. This eliminates the need to add TTS configuration to every individual file.

See **[Folder-Level Frontmatter Documentation](docs/FOLDER_LEVEL_FRONTMATTER.md)** for:
- Hierarchical configuration inheritance
- Deep merge strategies for nested configs
- Examples and best practices
- Migration guide for existing content

### Research & Design Documentation

Five detailed documents are available:

1. **[TTS Research Report](docs/TTS_RESEARCH_REPORT.md)** - Comprehensive analysis of TTS providers including:
   - Detailed provider comparisons (Commercial & Open Source)
   - Integration strategies with the blog system
   - Cost analysis and performance metrics
   - Hybrid implementation recommendations

2. **[TTS Quick Reference](docs/TTS_QUICK_REFERENCE.md)** - A concise guide featuring:
   - Provider comparison matrices
   - Quick decision tree for provider selection
   - Integration code snippets
   - Cost calculator

3. **[TTS Caching API PRD](docs/TTS_CACHING_API_PRD.md)** - Product requirements for a caching middleware:
   - Problem statement and goals
   - User stories and requirements
   - API specifications
   - Implementation roadmap

4. **[TTS Caching API Technical Guide](docs/TTS_CACHING_API_TECHNICAL_GUIDE.md)** - Implementation details including:
   - Complete code examples
   - Database schemas
   - Deployment configurations
   - Provider implementations

5. **[TTS Caching API Architecture](docs/TTS_CACHING_API_ARCHITECTURE.md)** - Visual architecture overview:
   - System diagrams and data flows
   - Scaling and security strategies
   - Migration path

### Recommended Approach

A hybrid strategy using a TTS Caching API that supports both commercial providers (OpenAI, Cartesia) and open source solutions (Piper, Coqui) for optimal cost, performance, and privacy.

### Key Benefits of the Caching API

- **60-80% cost reduction** through intelligent caching
- **<50ms response times** for cached content  
- **Provider flexibility** with easy switching and failover
- **Privacy compliance** with on-premise options
- **Scalability** to handle millions of requests

The caching API acts as middleware between your applications and TTS providers, offering:
- Unified API regardless of provider
- Multi-tier caching (memory, disk, cloud)
- Content-based routing for optimal provider selection
- Comprehensive monitoring and cost tracking

For detailed implementation guidance and technical specifications, please refer to the documentation linked above.
