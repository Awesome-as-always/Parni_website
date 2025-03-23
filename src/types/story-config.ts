import { z } from 'zod';

export const StoryConfigSchema = z.object({
  autoPlay: z.boolean().default(false),
  defaultSpeed: z.number().min(0.25).max(2).default(1),
  initialSegments: z.number().min(1).default(1),
  theme: z.enum(['dark', 'light', 'system']).default('system'),
  transitionSpeed: z.number().min(100).max(1000).default(300),
  controls: z.object({
    position: z.enum(['top-right', 'bottom-right']).default('top-right'),
    showOnHover: z.boolean().default(true),
    mobileTimeout: z.number().min(1000).max(10000).default(3000),
  }).default({}),
  progress: z.object({
    showSectionNumbers: z.boolean().default(true),
    showPercentage: z.boolean().default(true),
  }).default({}),
});

export type StoryConfig = z.infer<typeof StoryConfigSchema>;

export const DEFAULT_CONFIG: StoryConfig = {
  autoPlay: false,
  defaultSpeed: 1,
  initialSegments: 1,
  theme: 'system',
  transitionSpeed: 300,
  controls: {
    position: 'top-right',
    showOnHover: true,
    mobileTimeout: 3000,
  },
  progress: {
    showSectionNumbers: true,
    showPercentage: true,
  },
}; 