const path = require('path');
const fs = require('fs');
const { createHtmlReport } = require('axe-html-reporter');

class a11yReport {
  constructor(globalConfig) {
    this.globalConfig = globalConfig;
  }

  onTestResult(test, testResult) {
    // Try to find axe results in test results
    if (
      testResult &&
      testResult.testResults &&
      testResult.testResults.length > 0
    ) {
      for (const result of testResult.testResults) {
        if (result.title === 'accessibility audit') {
          try {
            const violations = result.attachments[0].body;
            if (violations) {
              const reportDir = path.join(process.cwd(), 'reports', 'accessibility');
              
              // Ensure the directory exists
              if (!fs.existsSync(reportDir)) {
                fs.mkdirSync(reportDir, { recursive: true });
              }
              
              // Get the current date for the report name
              const date = new Date().toISOString().split('T')[0];
              const reportPath = path.join(reportDir, `a11y-report-${date}.html`);
              
              // Generate the HTML report
              createHtmlReport({
                results: { violations: JSON.parse(violations) },
                options: {
                  outputDir: reportDir,
                  reportFileName: `a11y-report-${date}.html`,
                },
              });
              
              console.log(`Accessibility Report Generated: ${reportPath}`);
            }
          } catch (error) {
            console.error('Error generating accessibility report:', error);
          }
        }
      }
    }
  }
}

module.exports = a11yReport; 