const lighthouse = require('lighthouse');
const chromeLauncher = require('chrome-launcher');
const fs = require('fs');
const path = require('path');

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

  try {
    for (const url of URLS_TO_TEST) {
      console.log(`\nAuditing ${url}...`);
      const runnerResult = await lighthouse(url, options);

      // Generate timestamp for filenames
      const timestamp = new Date().toISOString().replace(/:/g, '-');
      const pageName = url.split('/').pop() || 'home';
      const baseFilename = `audit-${pageName}-${timestamp}`;

      // Save HTML report
      const htmlReport = path.join(reportsDir, `${baseFilename}.html`);
      fs.writeFileSync(htmlReport, runnerResult.report[0]);
      console.log(`HTML Report saved to: ${htmlReport}`);

      // Save JSON report
      const jsonReport = path.join(reportsDir, `${baseFilename}.json`);
      fs.writeFileSync(jsonReport, runnerResult.report[1]);
      console.log(`JSON Report saved to: ${jsonReport}`);

      // Log scores
      const scores = Object.entries(runnerResult.lhr.categories).reduce((acc, [key, value]) => {
        acc[key] = value.score * 100;
        return acc;
      }, {});

      console.log('\nAudit Scores:');
      console.log('=============');
      Object.entries(scores).forEach(([metric, score]) => {
        const color = score >= 90 ? '\x1b[32m' : score >= 50 ? '\x1b[33m' : '\x1b[31m';
        console.log(`${color}${metric}: ${score.toFixed(1)}%\x1b[0m`);
      });
    }
  } finally {
    await chrome.kill();
  }
}

runAudits().catch(console.error); 