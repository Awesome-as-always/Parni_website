---
title: The Resonance — KB Conventions
draft: true
coverImage: images/cover.png
---

## The Resonance — KB Conventions

Non-destructive knowledge base for The Resonance — The Saga. All files here are drafts by default and are not rendered by the site.

### General
- Keep `draft: true` until reviewed.
- Use IDs with prefixes: `char-`, `place-`, `tech-`, `concept-`, `evt-`.
- Use kebab-case slugs and filenames.
- Cite source manuscripts via `provenance.source.file` and optional `anchor`.
- When enriching, include a short Summary, a Source excerpt (1–3 lines), and Links (relative KB paths) to make cards browsable and useful.

### Character template
```markdown
---
type: character
draft: true
id: char-<slug>
name: "<Name>"
slug: <slug>
aliases: []
ratings:
  canonStatus: draft
first_appearance:
  file: docs/fiction/the_resonance/the_saga/<file>.md
  anchor:
sources:
  - file: docs/fiction/the_resonance/the_saga/<file>.md
    anchor:
summary: "One-sentence essence."
tags: []
relationships: []
links: []
---
Optional notes.
```

### Place template
```markdown
---
type: place
draft: true
id: place-<slug>
name: "<Place>"
slug: <slug>
ratings:
  canonStatus: draft
first_appearance:
  file: docs/fiction/the_resonance/the_saga/<file>.md
sources:
  - file: docs/fiction/the_resonance/the_saga/<file>.md
summary: "" 
tags: []
---
```

### Technology template
```markdown
---
type: technology
draft: true
id: tech-<slug>
name: "<Tech>"
slug: <slug>
techType:
ratings:
  canonStatus: draft
first_appearance:
  file: docs/fiction/the_resonance/the_saga/<file>.md
sources:
  - file: docs/fiction/the_resonance/the_saga/<file>.md
summary: ""
tags: []
---
```

### Concept template
```markdown
---
type: concept
draft: true
id: concept-<slug>
name: "<Concept>"
slug: <slug>
conceptType:
ratings:
  canonStatus: draft
first_appearance:
  file: docs/fiction/the_resonance/the_saga/<file>.md
sources:
  - file: docs/fiction/the_resonance/the_saga/<file>.md
summary: ""
tags: []
---
```

### Event template (scene-level)
```markdown
---
type: event
draft: true
id: evt-<slug>
title: "<Title>"
timelineId: main
stage: front
category: story
eraId:
arcIds: []
chapter:
time: {}
participants: []
location:
significance: medium
provenance:
  source:
    file: docs/fiction/the_resonance/the_saga/<file>.md
    anchor:
ratings:
  canonStatus: draft
---

Summary
<1–3 sentence prose>

Source excerpt
> <quoted line(s) from manuscript>

Links
- Characters: ../characters/char-<id>.md
- Place: ../places/place-<id>.md
```


