# Content Humanization Process

This document outlines the workflow for humanizing content by removing AI-sounding language and making it more natural and accessible.

## Purpose

Many AI-written or AI-influenced texts contain certain patterns and words that make them sound unnatural or "AI-like". The goal of this humanization process is to:

1. Identify common AI patterns and words in our content
2. Replace them with more natural, simpler alternatives
3. Make our content more accessible and relatable to readers

## Files and Resources

### Analysis Files

All analysis files are stored in `scripts/humanization/output/`:

- **to_humanize.txt**: Complete list of all files containing AI words, with detailed counts for each word
- **to_humanize_filtered.txt**: Filtered list that removes files with only basic/common words
- **to_humanize_significant.txt**: Files with 5+ significant AI words
- **to_humanize_priority.md**: Markdown-formatted list of the top 20 files to prioritize, ranked by AI word count

### Reference Files

- **scripts/humanization/reference/replacements.md**: Comprehensive guide with simple alternatives for each AI word
- **scripts/humanization/GUIDE.md**: Quick reference guide for content editors
- **scripts/humanization/reference/humanization.md**: Master list of banned/discouraged words and phrases

### Scripts

All scripts are located in the `scripts/humanization/` directory:

- **run_full_analysis.sh**: One-step solution that runs all analysis steps in sequence
- **file_humanization_report.sh**: Main script that generates the original report of AI words
- **filter_ai_words.sh**: Filters to_humanize.txt to remove Navigation in front matter and basic words
- **filter_ai_words_significant.sh**: Creates list of files with 5+ significant AI words
- **summarize_significant.sh**: Generates a report of the most significant files
- **check_progress.sh**: Tracks humanization progress over time

To run the complete analysis in one step:
```bash
./scripts/humanization/run_full_analysis.sh
```

To check your humanization progress, run:
```bash
./scripts/humanization/check_progress.sh
```

## Priority Files

The top 10 files to humanize first are:

1. docs/fiction/the_resonance/resonance_7.md (20 AI words)
2. docs/musings/the_future/intelligent_organizations/self_reproducing_ai.md (14 AI words)
3. docs/musings/existence_physics_and_life/love_and_hate.md (13 AI words)
4. docs/musings/moloch/molochian_ai.md (13 AI words)
5. docs/musings/the_future/intelligent_organizations/distributed_super_intelligence.md (13 AI words)
6. docs/musings/growing_corner/responsibility.md (12 AI words)
7. docs/musings/moloch/the_rise_of_molochian_ai.md (12 AI words)
8. docs/fiction/in_the_beginning.md (10 AI words)
9. docs/musings/existence_physics_and_life/timescales_of_intelligence.md (10 AI words)
10. docs/musings/lightbulb_in_a_closet.md (10 AI words)

See `scripts/humanization/output/to_humanize_priority.md` for the complete list of high-priority files.

## Humanization Guidelines

When replacing AI-sounding words:

1. Use simpler, more direct alternatives
2. Aim for a vocabulary a 2nd grader could understand
3. Avoid technical jargon when possible
4. Remove flowery, pretentious language
5. Make the text sound more conversational and natural

### Context Matters

Not all identified words need to be replaced. Consider:

- **Appropriateness**: Is the word contextually appropriate? (e.g., "Fusion" in a story about fusion technology)
- **Specificity**: Is the word the most precise term for the concept? If so, it may be worth keeping
- **Frequency**: Words used repeatedly in close proximity should be varied, even if they're appropriate
- **Audience**: More technical/specialized vocabulary can be appropriate for expert audiences

Focus your efforts on words that genuinely make the content sound unnatural or overly formal rather than trying to eliminate every flagged word.

## Adding New Words to Watch

If you identify new AI-sounding words or phrases that should be avoided:

1. Add them to `scripts/humanization/reference/humanization.md`
2. Re-run the analysis scripts to update the reports

## Workflow for Humanizing Content

1. Start with the highest priority files in `scripts/humanization/output/to_humanize_priority.md`
2. For each file:
   - Check the list of AI words found in the file
   - Refer to `scripts/humanization/reference/replacements.md` for replacement options
   - Edit the file to replace the identified words
   - Adjust surrounding text as needed to maintain flow and meaning
3. Move to the next priority file
4. Periodically re-run the analysis to track progress

## Implementation Notes

The scripts search for exact word matches, so they might miss:
- Words with different capitalization (though most searches are case-insensitive)
- Words with pluralization or different tenses
- Words that are part of larger compound words

When humanizing, look for these variations as well. 