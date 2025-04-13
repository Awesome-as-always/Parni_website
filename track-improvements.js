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