'use client';

// Client-side config - hardcoded defaults
// This prevents 'fs' module errors in the browser
const config = {
  site: {
    title: "Ian Derrington",
    description: "Personal blog and research insights",
    url: "https://ian.ceo",
    language: "en",
    favicon: "/favicon.ico",
    copyright: "All rights reserved"
  },
  author: {
    name: "Ian Derrington",
    email: "ianderrington@gmail.com",
    link: "/about",
    social: {
      twitter: "https://twitter.com/ianderrington",
      github: "https://github.com/ianderrington",
      bluesky: "https://bsky.app/profile/sentienti.bsky.social",
      threads: "https://www.threads.net/@supernalai"
    }
  },
  rss: {
    title: "Ian Derrington's Blog",
    description: "Latest posts from Ian Derrington on research, technology, and insights",
    categories: ["Technology", "Research", "Science"],
    ttl: 60
  }
} as const;

export default config;
  