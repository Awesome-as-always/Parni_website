# Add LinkedIn Link to Ian.ceo Footer

## Task Description
Add LinkedIn link to the ian.ceo website footer alongside existing social links.

## Requirements
- LinkedIn URL: https://www.linkedin.com/in/ian-derrington/
- Should open in new tab
- Match existing styling and hover effects
- Maintain consistent spacing and alignment

## Implementation Details

### Files Modified
1. `src/components/Footer.tsx` - Added LinkedIn link between GitHub and Bluesky

### Changes Made
- Added LinkedIn social link with proper styling
- Used `target="_blank"` and `rel="noopener noreferrer"` for security
- Added blue hover effect to match LinkedIn branding
- Used official LinkedIn SVG icon
- Positioned between GitHub and Bluesky for logical flow

### Configuration
LinkedIn URL was already configured in `docs/site.config.yaml` as:
```yaml
social:
  linkedin: "https://www.linkedin.com/in/ian-derrington"
```

## Status
✅ **COMPLETED** - LinkedIn link successfully added to footer with proper styling and functionality.

## Notes
- The LinkedIn configuration was already present in the site config
- Footer component dynamically reads from the configuration
- Link opens in new tab as requested
- Styling matches existing social links pattern