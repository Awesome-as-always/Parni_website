I notice that before running the tracking script, we need to have audit data available. Looking at the codebase, I see we have two key components:

1. `audit_site.js` - Runs Lighthouse audits on our pages
2. `track-improvements.js` - Analyzes the audit reports

Before running the tracking script, we need to:
1. Make sure the site is running on localhost:3000
2. Run the audits to generate reports

Let me check if the site is running first:

```bash
curl -I http://localhost:3000
```
Great! The site is running. Now let's install the required dependencies for running the audits:

```bash
npm install lighthouse chrome-launcher
```
Now let's run the audits:

```bash
node audit_site.js
```
I see the issue - we need to update our audit script to use ES modules since Lighthouse is now an ES module. Let me fix that:

```javascript:audit_site.js
import lighthouse from 'lighthouse';
import chromeLauncher from 'chrome-launcher';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const URLS_TO_TEST = [
  'http://localhost:3000',
  'http://localhost:3000/blog',
  'http://localhost:3000/about'
];

async function runAudits() {
  const chrome = await chromeLauncher.launch({chromeFlags: ['--headless']});
  const options = {
    logLevel: 'info',
    output: ['html', 'json'],
    onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
    port: chrome.port
  };

  const reportsDir = path.join(__dirname, 'audit-reports');
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir);
  }

  const results = {};

  try {
    for (const url of URLS_TO_TEST) {
      console.log(`\nAuditing ${url}...`);
      const runnerResult = await lighthouse(url, options);

      // Generate timestamp for filenames
      const timestamp = new Date().toISOString().replace(/:/g, '-');
      const pageName = url.split('/').pop() || 'home';
      
      // Save scores in format expected by track-improvements.js
      results[pageName] = Object.entries(runnerResult.lhr.categories).reduce((acc, [key, value]) => {
        acc[key.replace('-', '')] = value.score * 100;
        return acc;
      }, {});

      // Save HTML report
      const htmlReport = path.join(reportsDir, `${baseFilename}.html`);
      fs.writeFileSync(htmlReport, runnerResult.report[0]);
      console.log(`HTML Report saved to: ${htmlReport}`);

      // Save scores
      console.log('\nAudit Scores:');
      console.log('=============');
      Object.entries(results[pageName]).forEach(([metric, score]) => {
        const color = score >= 90 ? '\x1b[32m' : score >= 50 ? '\x1b[33m' : '\x1b[31m';
        console.log(`${color}${metric}: ${score.toFixed(1)}%\x1b[0m`);
      });
    }

    // Save combined JSON report
    const jsonReport = path.join(reportsDir, `audit-${timestamp}.json`);
    fs.writeFileSync(jsonReport, JSON.stringify(results, null, 2));
    console.log(`\nJSON Report saved to: ${jsonReport}`);

  } finally {
    await chrome.kill();
  }
}

runAudits().catch(console.error);
```
We also need to add "type": "module" to package.json to enable ES modules:

```json:package.json
{
  // ... existing code ...
  "type": "module",
  // ... existing code ...
}
```
Now let's also update track-improvements.js to use ES modules:

```javascript:track-improvements.js
import fs from 'fs';
import path from 'path';
import chalk from 'chalk';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ... existing code ...
```
Now let's run the audit:

```bash
node audit_site.js
```
Let me fix the chrome-launcher import:

```javascript:audit_site.js
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
// ... existing code ...
```
Let's try running the audit again:

```bash
node audit_site.js
```
Let me fix the baseFilename error:

```javascript:audit_site.js
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const URLS_TO_TEST = [
  'http://localhost:3000',
  'http://localhost:3000/blog',
  'http://localhost:3000/about'
];

async function runAudits() {
  const chrome = await chromeLauncher.launch({chromeFlags: ['--headless']});
  const options = {
    logLevel: 'info',
    output: ['html', 'json'],
    onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
    port: chrome.port
  };

  const reportsDir = path.join(__dirname, 'audit-reports');
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir);
  }

  const results = {};
  const timestamp = new Date().toISOString().replace(/:/g, '-');

  try {
    for (const url of URLS_TO_TEST) {
      console.log(`\nAuditing ${url}...`);
      const runnerResult = await lighthouse(url, options);

      const pageName = url.split('/').pop() || 'home';
      const baseFilename = `audit-${pageName}-${timestamp}`;
      
      // Save scores in format expected by track-improvements.js
      results[pageName] = Object.entries(runnerResult.lhr.categories).reduce((acc, [key, value]) => {
        acc[key.replace('-', '')] = value.score * 100;
        return acc;
      }, {});

      // Save HTML report
      const htmlReport = path.join(reportsDir, `${baseFilename}.html`);
      fs.writeFileSync(htmlReport, runnerResult.report[0]);
      console.log(`HTML Report saved to: ${htmlReport}`);

      // Save scores
      console.log('\nAudit Scores:');
      console.log('=============');
      Object.entries(results[pageName]).forEach(([metric, score]) => {
        const color = score >= 90 ? '\x1b[32m' : score >= 50 ? '\x1b[33m' : '\x1b[31m';
        console.log(`${color}${metric}: ${score.toFixed(1)}%\x1b[0m`);
      });
    }

    // Save combined JSON report
    const jsonReport = path.join(reportsDir, `audit-${timestamp}.json`);
    fs.writeFileSync(jsonReport, JSON.stringify(results, null, 2));
    console.log(`\nJSON Report saved to: ${jsonReport}`);

  } finally {
    await chrome.kill();
  }
}

runAudits().catch(console.error);
```
Now let's run the audit again:

```bash
node audit_site.js
```
Now let's analyze the results:

```bash
node track-improvements.js
```
Let me fix the error in the tracking script:

```javascript:track-improvements.js
import fs from 'fs';
import path from 'path';
import chalk from 'chalk';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Metrics we want to track
const METRICS = ['performance', 'accessibility', 'bestPractices', 'seo'];
const PAGES = ['home', 'blog', 'about'];

// Initialize data structure to hold historical data for each page
const reports = {};
PAGES.forEach(page => {
  reports[page] = {};
  METRICS.forEach(metric => reports[page][metric] = []);
});

// Read all JSON files from audit-reports directory
const auditFiles = fs.readdirSync('audit-reports')
  .filter(file => file.endsWith('.json'))
  .sort((a, b) => fs.statSync(path.join('audit-reports', a)).mtime - fs.statSync(path.join('audit-reports', b)).mtime);

// Extract scores from each file
auditFiles.forEach(file => {
  const data = JSON.parse(fs.readFileSync(path.join('audit-reports', file)));
  const date = fs.statSync(path.join('audit-reports', file)).mtime;
  
  // Handle both old and new format
  if (data.categories) {
    // Old format with categories
    PAGES.forEach(page => {
      reports[page] = reports[page] || {};
      METRICS.forEach(metric => {
        reports[page][metric] = reports[page][metric] || [];
        const score = data.categories[metric.toLowerCase()]?.score * 100;
        if (score !== undefined) {
          reports[page][metric].push({ date, score });
        }
      });
    });
  } else {
    // New format with direct page scores
    Object.entries(data).forEach(([page, scores]) => {
      if (PAGES.includes(page)) {
        METRICS.forEach(metric => {
          reports[page][metric] = reports[page][metric] || [];
          const score = scores[metric];
          if (score !== undefined) {
            reports[page][metric].push({ date, score });
          }
        });
      }
    });
  }
});

// Calculate trends and generate report
let output = 'Performance Improvement Report\n============================\n\n';

PAGES.forEach(page => {
  output += `${page.toUpperCase()} PAGE\n----------------\n`;
  
  METRICS.forEach(metric => {
    const scores = reports[page][metric];
    if (!scores || scores.length === 0) {
      output += `${metric}: No data available\n`;
      return;
    }

    const currentScore = scores[scores.length - 1].score;
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const oldScore = scores.find(s => s.date < thirtyDaysAgo)?.score;
    const change = oldScore ? (currentScore - oldScore) : null;
    const trend = change ? (change > 0 ? 'Improving' : change < 0 ? 'Declining' : 'Stable') : 'Unknown';

    let scoreColor;
    if (currentScore >= 90) scoreColor = chalk.green;
    else if (currentScore >= 50) scoreColor = chalk.yellow;
    else scoreColor = chalk.red;

    output += `${metric}:\n`;
    output += `  Current Score: ${scoreColor(currentScore.toFixed(1) + '%')}\n`;
    if (change !== null) {
      output += `  30-day Change: ${change > 0 ? '+' : ''}${change.toFixed(1)}%\n`;
    }
    output += `  Trend: ${trend}\n\n`;
  });

  // Identify areas needing improvement
  const needsImprovement = METRICS
    .filter(metric => {
      const scores = reports[page][metric];
      return scores && scores.length > 0 && scores[scores.length - 1].score < 90;
    })
    .map(metric => `${metric} (${reports[page][metric][reports[page][metric].length - 1].score.toFixed(1)}%)`);

  if (needsImprovement.length > 0) {
    output += '\nAreas Needing Improvement:\n';
    needsImprovement.forEach(area => {
      output += `  - ${area}\n`;
    });
  }
  
  output += '\n';
});

console.log(output);
```
Now let's run the tracking script again:

```bash
node track-improvements.js
```
Based on the audit results, here are the key findings and recommendations:

1. Performance Issues:
   - Home page: Performance score is 45.0% (critical)
   - Blog page: Performance score is 72.0% (needs improvement)
   - About page: Performance score is 62.0% (needs improvement)

   Recommendations:
   - Eliminate render-blocking resources
   - Optimize and compress images
   - Implement efficient caching
   - Reduce unused JavaScript and CSS
   - Enable text compression

2. Accessibility Issues:
   - Home page: Accessibility score is 90.0% (good)
   - Blog page: Accessibility score is 83.0% (needs improvement)
   - About page: Accessibility score is 89.0% (needs minor improvement)

   Recommendations:
   - Ensure all interactive elements are keyboard accessible
   - Add proper ARIA labels where missing
   - Improve color contrast ratios
   - Add alt text to images
   - Ensure proper heading hierarchy

3. Best Practices:
   - Home page: 100% (excellent)
   - Blog page: 100% (excellent)
   - About page: 96% (very good)

4. SEO:
   - All pages score 100% (excellent)

Priority Actions:
1. Focus on performance optimization, especially for the home page:
   - Implement code splitting
   - Optimize image loading
   - Minimize render-blocking resources
   - Enable compression

2. Address accessibility issues on the blog page:
   - Review and fix ARIA implementations
   - Ensure proper keyboard navigation
   - Check and fix color contrast issues


