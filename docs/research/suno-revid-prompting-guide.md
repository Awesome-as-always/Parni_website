# Suno & Revid AI Prompting Guide for The Fundaments

## Overview

This guide provides best practices for creating effective prompts for both Suno AI (music generation) and Revid AI (video generation) specifically for The Fundaments children's educational content.

---

## SUNO AI - Music Generation Best Practices

### Core Principles

#### 1. **Use Specific Genre and Style Details**
- Be specific rather than broad
- Specify the genre to ensure Suno produces music that aligns with your vision
- Use decades to refine sound—"80s synth-pop" produces dramatically different results than "2020s synth-pop"

#### 2. **Balance Descriptor Count**
- **Sweet spot: 4–7 descriptors**
- Too few descriptors = generic output
- Too many descriptors = confused output

#### 3. **Focus on Mood and Emotion**
- Suno responds better to emotions and vibes than music theory
- Define emotional states like "nostalgic," "energizing," or "melancholic"
- Help AI compose harmonies and dynamics that fit storytelling

#### 4. **Provide Clear Instrumentation Guidance**
- Specify elements like "acoustic guitars," "orchestral strings," or "analog synths"
- Help align the sound palette with genre conventions

#### 5. **Write Intent-Based Prompts**
- Describe both emotion and purpose
- ❌ BAD: "make a chill song"
- ✅ GOOD: "create an ambient electronic track for an introspective moment in a short film"

#### 6. **Use Negative Prompts**
- Tell the model what to avoid
- Filter out unwanted instruments, rhythms, or behaviors that clash with your vision

#### 7. **Separate Style and Lyrics**
- Keep the style prompt about sound
- Keep the lyrics prompt about lyrics and structure
- Works best in Suno AI custom mode

#### 8. **Iterative Refinement**
- Never settle on your first output
- Ask Suno AI to adjust instrument balance, extend choruses, or modify tempo
- Iterative improvement is one of the most valuable practices

---

### Suno Prompt Structure for The Fundaments

For children's educational music, use this structure:

```
[GENRE]: [Primary Genre] with [Secondary influences]
[MOOD]: [Emotional tone], [Energy level]
[TEMPO]: [BPM range or description]
[INSTRUMENTATION]: [4-6 specific instruments]
[VOCAL STYLE]: [Description of vocal approach]
[AGE TARGET]: [Age range]
[PURPOSE]: [Educational goal]
```

---

### Example Suno Prompts for The Fundaments

#### For "I'm Solidic" (Matterics - Solid State)
```
GENRE: Upbeat children's pop with educational elements
MOOD: Confident, strong, steady, reassuring
TEMPO: Moderate 110-120 BPM, marching feel
INSTRUMENTATION: Piano, xylophone, drums, bass guitar, light orchestral strings
VOCAL STYLE: Clear, friendly child or young adult voice, bright and encouraging
AGE TARGET: Ages 5-10
PURPOSE: Teach properties of solid matter through memorable character
NEGATIVE: No heavy metal, no aggressive sounds, no complex harmonies
```

#### For "LiQuo's Flow" (Matterics - Liquid State)
```
GENRE: Smooth children's pop with flowing rhythms
MOOD: Flexible, adaptive, gentle, playful
TEMPO: Medium-slow 90-100 BPM, flowing feel
INSTRUMENTATION: Soft synthesizers, harp, water sounds, light percussion, bass
VOCAL STYLE: Smooth, flowing vocals, gentle and warm
AGE TARGET: Ages 5-10
PURPOSE: Teach properties of liquid matter through flowing melodies
NEGATIVE: No harsh sounds, no staccato rhythms, no abrupt changes
```

#### For "Aiery's Freedom" (Matterics - Gas State)
```
GENRE: Energetic children's pop with airy, spacious production
MOOD: Free, energetic, expansive, exciting
TEMPO: Fast 130-140 BPM, bouncy feel
INSTRUMENTATION: Light synthesizers, wind chimes, flute, tambourine, light drums
VOCAL STYLE: Energetic, breathy vocals, light and playful
AGE TARGET: Ages 5-10
PURPOSE: Teach properties of gas matter through energetic, spacious sound
NEGATIVE: No heavy bass, no grounded sounds, no slow sections
```

#### For "We're All the Same" (Phase Changes)
```
GENRE: Educational children's pop with dynamic transitions
MOOD: Transformative, educational, united, wonder
TEMPO: Variable 100-120 BPM, transitions between sections
INSTRUMENTATION: Piano, strings, synthesizers, drums, acoustic guitar
VOCAL STYLE: Three distinct character voices (solid=steady, liquid=smooth, gas=energetic) coming together in harmony
AGE TARGET: Ages 5-10
PURPOSE: Teach phase changes and molecular behavior through musical transformation
NEGATIVE: No confusing transitions, no jarring key changes, no dissonance
```

---

### Style Keywords for Different Fundaments Kingdoms

#### Matterix Fundaments (Matter-based)
- **Solidic types**: March, steady, strong, grounded, structural, rock-solid
- **Liquidic types**: Flowing, smooth, adaptive, wave-like, fluid
- **Aiery types**: Airy, spacious, light, bouncy, floating, expansive
- **Plasmo types**: Electric, energetic, powerful, pulsing, charged

#### Fieldix Fundaments (Field-based)
- **Wave types**: Oscillating, rippling, harmonic, resonant
- **Light spectrum**: Colorful, bright, spectral, prismatic
- **Electromagnetic**: Buzzing, magnetic, attractive, charged

#### Forcix Fundaments (Force-based)
- **Gravity**: Pulling, attracting, centering, inevitable
- **Strong/Weak**: Binding, connecting, releasing
- **Friction/Tension**: Resistant, stretching, pushing

#### Spacetimix Fundaments (Geometry-based)
- **Space/Time**: Expansive, flowing, eternal, cosmic
- **Curvature**: Bending, warping, curved, dimensional

---

## REVID AI - Video Generation Best Practices

### Core Principles

#### 1. **Be Descriptive and Specific**
- Include details about:
  - Setting
  - Characters (if any)
  - Actions
  - Colors
  - Overall mood (e.g., 'upbeat,' 'mysterious,' 'futuristic')
  - Desired visual style (e.g., 'photorealistic,' 'cartoonish,' 'cinematic')
- The more information you provide, the more accurately AI generates video matching your vision

#### 2. **Provide Clear, Actionable Instructions**
- Structure prompts with specific details
- Give the AI the guardrails it needs
- Example format: "Act as a [role]. Generate [specific output] for [audience]. [Requirements]."

#### 3. **Use Short, Punctuated Sentences for Voiceovers**
- Helps AI deliver more natural-sounding speech
- Appropriate pauses and intonation

#### 4. **Include Scene and Style Details**
- Specify whether aiming for realism or stylized animation
- Specify desired style, mood, and even camera angles
- Provides significantly more control over final output

#### 5. **Add the Human Touch**
- AI creates about 80% perfect first draft
- Add final 20% human touch that makes it yours
- Polish language to match brand voice

#### 6. **Consider Quality Tiers**
- **Base tier**: 1 credit per image, most cost-effective
- **Pro tier**: 4 credits per image, good prompt adherence and quality
- **Ultra tier**: 16 credits per image, professional-grade results

---

### Revid Prompt Structure for The Fundaments

For children's educational videos, use this structure:

```
[ROLE]: Act as a children's educational content creator
[STYLE]: Bright, colorful, [animation style] animation
[CHARACTERS]: [Character names and descriptions]
[SETTING]: [Environment description]
[ACTION]: [What happens in the scene]
[MOOD]: [Emotional tone]
[CAMERA]: [Camera angles/movements]
[TEXT OVERLAYS]: [Key educational points to highlight]
[AUDIO]: [Voiceover style and any sound effects]
[LENGTH]: [Target duration]
[AGE TARGET]: Ages 5-10
```

---

### Example Revid Prompts for The Fundaments

#### For "I'm Solidic" Character Introduction
```
ROLE: Act as a children's science educator creating an engaging character introduction.

STYLE: Bright, colorful, 3D cartoon animation with clean, friendly aesthetics. Think Pixar-style but simpler for young children.

CHARACTERS: Solidic - a cube-shaped character with a friendly face, strong and steady appearance, blue color with crystalline texture. Arms and legs are geometric and structured. Big expressive eyes.

SETTING: A clean, simple background that transitions from plain white to showing examples of solid objects (ice cube, rock, wooden block, metal cube).

ACTION: Solidic stands confidently center frame. Waves hello. Flexes to show strength. Shows examples of staying in one shape - tries to move but maintains form. Close-up of molecular structure inside showing tightly packed particles vibrating in place. Solidic demonstrates being reliable and consistent.

MOOD: Confident, friendly, reassuring, educational but fun

CAMERA: Start with medium shot, zoom to close-up for molecular view, pull back to wide shot showing Solidic with real-world solid examples

TEXT OVERLAYS:
- "I'm Solidic!"
- "My molecules are packed tight"
- "I keep my shape"
- "Strong and steady!"

AUDIO: Upbeat children's music, clear friendly voiceover matching the "I'm Solidic" lyrics, sound effects for structure/strength

LENGTH: 30-45 seconds for SHORT version, 2-3 minutes for LONG version

AGE TARGET: Ages 5-10

NEGATIVE: No scary imagery, no complex scientific terminology, no dark colors, no confusing transitions
```

#### For "We're All the Same" Full Song
```
ROLE: Act as a children's science educator creating a comprehensive educational music video about states of matter.

STYLE: Bright, colorful, 3D cartoon animation with smooth transitions between scenes. Pixar-inspired but age-appropriate simplicity.

CHARACTERS:
- Solidic (blue cube, strong stance)
- LiQuo (aqua-colored rounded blob, fluid movements)
- Aiery (light purple misty cloud, energetic and bouncy)
All have friendly faces and expressive movements

SETTING: Split into three sections that eventually merge:
1. Solidic's zone: Geometric, structured environment (ice palace, rock formations)
2. LiQuo's zone: Fluid environment (rivers, waterfalls, containers)
3. Aiery's zone: Open sky environment (clouds, open air, balloons)

ACTION:
- Each character introduces themselves in their zone
- Show molecular behavior for each state (tight for solid, flowing for liquid, spread out for gas)
- Characters begin to notice they're similar
- Add heat source: Solidic melts into LiQuo
- Add more heat: LiQuo evaporates into Aiery
- Remove heat: Reverse transformations
- All three unite, showing they're the same molecules in different states
- Finale shows water cycle as real-world example

MOOD: Wonder, discovery, educational, unity, celebration of science

CAMERA:
- Dynamic movement between characters
- Close-ups for molecular views
- Wide shots for transformations
- Rotating camera for finale celebration

TEXT OVERLAYS:
- Character names as they appear
- "Same molecules, different phases"
- "Add heat → transform"
- "Remove heat → reverse"
- Temperature indicators during transitions
- "We're all the same!"

AUDIO: Full "We're All the Same" song with three distinct vocal characters, transition sound effects (melting, evaporating), subtle background music that matches each state's energy

LENGTH: 2-3 minutes (full song)

AGE TARGET: Ages 5-10

NEGATIVE: No scary imagery, no confusing science jargon, no harsh color contrasts, no rapid cuts that confuse young viewers
```

#### For "Phase Change" Educational Moment
```
ROLE: Act as a science teacher demonstrating a specific phase change.

STYLE: Clean, bright educational animation with simple, clear visuals

CHARACTERS: Solidic transforming into LiQuo

SETTING: Laboratory-style background with thermometer visible, heat source (sun or flame) below

ACTION:
- Start: Solidic standing still, molecules vibrating slightly in place
- Heat is added: Thermometer rises, molecules vibrate more
- Melting point reached: Solidic's edges start to soften and round
- Transformation: Solidic smoothly morphs into LiQuo
- LiQuo flows and adapts to show new properties
- Molecular view shows particles now sliding past each other

MOOD: Educational, clear, magical transformation, scientific wonder

CAMERA: Static or slow zoom, clear view of entire transformation, cut to molecular close-up during key moment

TEXT OVERLAYS:
- "Adding heat..."
- "Melting point reached!"
- "Solid → Liquid"
- "Molecules now slide and flow"

AUDIO: Simple, clear narration. Gentle transformation sound effect. Light background music.

LENGTH: 15-30 seconds

AGE TARGET: Ages 5-10

NEGATIVE: No complex terminology, no fast movements that obscure the transformation, no distracting background elements
```

---

### Visual Style Guide for Different Fundaments

#### Matterix Fundaments
- **Solidic types**: Geometric shapes, crystalline textures, strong poses, structured movements
- **Liquidic types**: Rounded, blob-like, flowing animations, adaptive shapes, translucent effects
- **Aiery types**: Misty, cloud-like, particle effects, bouncy movements, expansive gestures
- **Plasmo types**: Glowing, electric effects, pulsing energy, lightning-like tendrils

#### Fieldix Fundaments
- **Wave types**: Oscillating patterns, ripple effects, harmonic visuals
- **Light spectrum**: Rainbow colors, prismatic effects, beam of light representations
- **Electromagnetic**: Magnetic field lines, attraction/repulsion animations

#### Forcix Fundaments
- **Gravity**: Pulling effects, curved space around objects, attraction lines
- **Forces**: Arrows showing direction, impact effects, push/pull animations

#### Spacetimix Fundaments
- **Space/Time**: Grid-based backgrounds, warping effects, cosmic visuals
- **Curvature**: Bending space grids, Einstein-style fabric of spacetime

---

## Color Palette for The Fundaments

### Matterix Kingdom
- **Solidic**: Deep blue (#2E5CFF), crystalline white accents
- **LiQuo**: Aqua blue (#00D4FF), transparent effects
- **Aiery**: Light purple/lavender (#B794F6), misty white
- **Plasmo**: Electric purple (#9333EA), yellow-white glow (#FEF08A)
- **Gelia**: Jiggly green (#4ADE80)
- **Superflo**: Ultra-cool silver-blue (#60A5FA)

### Fieldix Kingdom
- **Gravi-Field**: Dark grey with purple undertones (#6B7280)
- **E-Field**: Bright yellow (#FCD34D)
- **Mag-Field**: Red and blue (#EF4444, #3B82F6)
- **Light Spectrum**: Full rainbow

### Forcix Kingdom
- **Gravito**: Deep purple-grey (#7C3AED)
- **Electromago**: Yellow-blue gradient
- **Strongy**: Bright red (#DC2626)
- **Weakly**: Soft blue (#60A5FA)

### Spacetimix Kingdom
- **Spaceo**: Deep space blue-black (#0F172A)
- **Tempo**: Golden-white (#FDE047)
- **Curvo**: Rippling purple (#A78BFA)

---

## Template Frontmatter Structure

```yaml
---
title: "[Story/Song Title]"
series: "The Fundaments"
kingdom: "[Matterix/Fieldix/Forcix/Spacetimix]"
category: "[Matterics/Wavelics/Atomics/etc]"
characters: ["Character1", "Character2"]
age_target: "5-10"
educational_goal: "[What this teaches]"
format: "[Song/Story/Educational Moment]"
duration: "[30sec/2-3min/etc]"

# Production Prompts
suno_prompt: |
  GENRE: [Genre description]
  MOOD: [Mood descriptors]
  TEMPO: [BPM and feel]
  INSTRUMENTATION: [List instruments]
  VOCAL STYLE: [Voice description]
  AGE TARGET: Ages 5-10
  PURPOSE: [Educational purpose]
  NEGATIVE: [What to avoid]

revid_prompt: |
  ROLE: [Content creator role]
  STYLE: [Animation style]
  CHARACTERS: [Character descriptions]
  SETTING: [Environment]
  ACTION: [What happens]
  MOOD: [Emotional tone]
  CAMERA: [Camera work]
  TEXT OVERLAYS: [Key points]
  AUDIO: [Audio description]
  LENGTH: [Duration]
  AGE TARGET: Ages 5-10
  NEGATIVE: [What to avoid]

# Metadata
date_created: "YYYY-MM-DD"
status: "[Draft/Ready/Published]"
version: "1.0"
---
```

---

## Quick Reference: Descriptor Banks

### Music Moods (Suno)
**Energetic**: bouncy, upbeat, exciting, lively, dynamic
**Calm**: soothing, gentle, peaceful, relaxed, tranquil
**Strong**: powerful, confident, bold, steady, grounded
**Playful**: fun, whimsical, lighthearted, cheerful, bouncy
**Wonder**: magical, curious, discovering, amazed, enchanted
**Educational**: clear, structured, memorable, rhythmic, sing-along

### Visual Styles (Revid)
**Animation**: 3D cartoon, 2D flat, Pixar-style, anime-inspired, claymation-like
**Mood**: bright, colorful, pastel, vibrant, warm, friendly
**Movement**: smooth, bouncy, flowing, rigid, energetic, gentle
**Camera**: static, slow zoom, pan, rotating, close-up, wide shot
**Effects**: particle, glow, sparkle, ripple, transformation, morph

---

## Resources & References

### Suno AI Resources
- [Complete List of Prompts & Styles for Suno AI Music (2026)](https://travisnicholson.medium.com/complete-list-of-prompts-styles-for-suno-ai-music-2024-33ecee85f180)
- [AI Music Prompts Guide 2026: Suno & ElevenLabs Best Practices](https://musicsmith.ai/blog/ai-music-generation-prompts-best-practices)
- [How to Write Effective Prompts for Suno AI Music Generation](https://www.soundverse.ai/blog/article/how-to-write-effective-prompts-for-suno-ai-music-generation-0957)
- [Suno Prompts: 100+ Examples & Complete Guide (2026)](https://musci.io/blog/suno-prompts)
- [How to Use Suno AI More Effectively: A Complete Guide for 2026](https://www.soundverse.ai/blog/article/how-to-use-suno-ai-more-effectively-0417)

### Revid AI Resources
- [Prompt to Video | Create Videos from Text Prompts](https://www.revid.ai/tools/prompt-to-video)
- [Revid AI - Official Site](https://www.revid.ai)
- [Extensive Guide for Revid AI](https://www.revid.ai/blog/how-to-revid-ai)
- [How to Create Videos with AI for Beginners](https://www.revid.ai/blog/how-to-create-videos-with-ai)
- [How to Create AI Videos: Expert Strategies](https://www.revid.ai/blog/how-to-create-ai-videos)

---

## Tips for The Fundaments Specifically

### Music Creation
1. **Each character should have a sonic signature**
   - Solidic: Low, grounded, steady rhythm
   - LiQuo: Mid-range, flowing, smooth transitions
   - Aiery: High, airy, spacious, energetic

2. **Use musical transformations to teach science**
   - Tempo changes = energy changes
   - Instrument additions = complexity
   - Key changes = phase changes

3. **Keep it simple and memorable**
   - Repetitive chorus for learning
   - Clear character themes
   - Easy-to-sing melodies

### Video Creation
1. **Consistent character design across all videos**
   - Same shapes, colors, expressions
   - Build character recognition

2. **Show don't just tell**
   - Molecular views
   - Transformation animations
   - Real-world examples

3. **Use visual metaphors**
   - Tight huddle = solid molecules
   - Holding hands while moving = liquid molecules
   - Spread far apart bouncing = gas molecules

---

**Last Updated**: 2026-02-08
**Version**: 1.0
**For**: The Fundaments Educational Series
