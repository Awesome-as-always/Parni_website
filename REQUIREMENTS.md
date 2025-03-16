# Blog Requirements

## Content Structure

1. **Section Organization**
   - Content is organized in sections, each represented by a top-level folder in `docs/`
   - Each section appears as a main navigation item in the header menu
   - Examples: `blog`, `fiction`, `musings`, `projects`, `about`

2. **Content Files**
   - All content is written in Markdown (`.md` or `.mdx` files)
   - Most sections have a `posts/` subdirectory containing individual posts
   - Some sections may have content directly in the section directory

3. **Index Files**
   - Each section should have an `index.md` file that represents the main content at the top of the section landing page
   - For sections with a `posts/` subdirectory, the index file should be at `docs/<section>/index.md`
   - For sections without a `posts/` subdirectory, the index file should be at `docs/<section>/index.md`
   - If no index file exists, a default header should be generated
   - Index files are used for collection-level posts and should not appear in the aggregated blog view

4. **Recursive Directory Structure**
   - Content can be organized in a hierarchical, recursive folder structure
   - Each subfolder can contain its own `index.md` file and additional content files
   - The folder structure directly maps to the URL structure
   - Example: `docs/blog/physics_and_physics/index.md` maps to `/blog/physics-and-physics`
   - Folders with underscores in names should be converted to hyphens in URLs

## URL Structure

1. **Section URLs**
   - Each section is accessible at `/<section>` (e.g., `/blog`, `/fiction`)
   - The section URL should display the index content and a list of posts in that section

2. **Post URLs**
   - Individual posts are accessible at `/<section>/<post-slug>` (e.g., `/blog/my-first-post`)
   - For nested content, URLs follow the path structure: `/<section>/<category>/<post-slug>`
   - Folders in the content structure map directly to URL segments
   - Example: A post at `docs/blog/category/subcategory/post.md` is accessible at `/blog/category/subcategory/post`

3. **Slug Generation**
   - Slugs are generated from file paths, normalized to lowercase with spaces replaced by hyphens
   - Special characters are removed or replaced with hyphens
   - Underscores in directory or file names are converted to hyphens in URLs
   - Index files should use their parent folder's path as their slug
   - Example: `docs/blog/category/index.md` has the slug `blog/category` (not `blog/category/index`)

4. **Index File URLs**
   - Index files should be accessible both with and without the `/index` suffix
   - Example: Both `/blog/category` and `/blog/category/index` should render the same content
   - The canonical URL should be without the `/index` suffix

## Page Components

1. **Section Landing Pages**
   - Display the section's index content at the top
   - Show a list of post cards below the index content
   - Include filtering options by tags/categories if available
   - Each card should show the post title, excerpt, date, and categories

2. **Post Pages**
   - Display the full post content
   - Include metadata like author, date, reading time
   - Show related posts from the same section
   - Include navigation for next/previous posts
   - Provide social sharing options

3. **Navigation**
   - Main navigation in the header shows all sections
   - Mobile navigation is available for smaller screens
   - Breadcrumb navigation shows the current location in the site hierarchy

4. **Blog Aggregation View**
   - The blog section displays posts from all other sections in chronological order
   - Index.md files are excluded as they represent collection-level content, not individual contributions
   - Posts can be filtered by tags, categories, and sections
   - Each post card shows which section it belongs to
   - Pagination or infinite scroll is used for browsing through posts

## Special Features

1. **Frontmatter Support**
   - Posts can include YAML frontmatter with metadata
   - Supported fields: title, date, description, categories, tags, author, etc.
   - **Social Sharing Blurbs**: Include platform-specific sharing text in frontmatter
     - Format: `shareBlurbs` object with `facebook`, `linkedin`, and `twitter` properties
     - LinkedIn blurbs should be longer (2-3 paragraphs) and professional in tone
     - Facebook blurbs should be conversational and engaging (1-2 paragraphs)
     - Twitter blurbs should be concise and include relevant hashtags
     - Example:
       ```yaml
       shareBlurbs:
         facebook: "Engaging Facebook-optimized blurb about this content. Keep it conversational and intriguing."
         linkedin: "Professional LinkedIn-optimized blurb highlighting the value and insights in this content. 
         
         Include relevant hashtags and multiple paragraphs for better engagement.
         
         End with a thought-provoking question or call to action."
         twitter: "Concise Twitter-optimized blurb with the most compelling point. Include relevant hashtags. #YourHashtag"
       ```

2. **Content Formatting**
   - Support for standard Markdown syntax
   - Special handling for code blocks, images, and tables
   - Support for `<!--more-->` tag to create excerpts

3. **Responsive Design**
   - All pages should be fully responsive and work on mobile devices
   - Mobile-specific navigation and layout adjustments

4. **Filtering and Search**
   - Posts can be filtered by tags, categories, and sections
   - Search functionality allows finding posts by keywords

## Technical Requirements

1. **Performance**
   - Content should be statically generated at build time
   - Revalidation should occur periodically (e.g., every hour)
   - File system operations should be cached to avoid redundant reads

2. **Error Handling**
   - Graceful handling of missing files or sections
   - Proper 404 pages for non-existent content
   - Fallback content for malformed Markdown

3. **SEO**
   - Proper metadata for all pages
   - Canonical URLs
   - OpenGraph and Twitter card support 