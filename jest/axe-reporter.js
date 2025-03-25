const { createHtmlReport } = require('axe-html-reporter');
const fs = require('fs');
const path = require('path');

class AxeHtmlReporter {
  constructor(globalConfig, options) {
    this._globalConfig = globalConfig;
    this._options = options;
    
    // Create the output directory if it doesn't exist
    const outputDir = path.resolve(process.cwd(), 'reports/accessibility');
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
  }

  onRunComplete(contexts, results) {
    try {
      // Format results into the structure expected by axe-html-reporter
      const accessibilityViolations = [];
      
      // Create a dummy axe results object if we don't have actual axe results
      // This is a placeholder until we integrate a proper axe-core scanner
      const dummyAxeResults = {
        violations: accessibilityViolations,
        passes: [],
        incomplete: [],
        inapplicable: [],
        testEngine: { version: '1.0.0' },
        testRunner: { name: 'jest' },
        testEnvironment: { userAgent: 'react-native' },
        timestamp: new Date().toISOString(),
        url: 'react-native-app'
      };
      
      const reportOptions = {
        results: dummyAxeResults,
        options: {
          outputDir: 'reports/accessibility',
          reportFileName: `a11y-report-${new Date().toISOString().split('T')[0]}.html`,
          doNotCreateReportFile: false,
        },
      };
      
      // Create the report
      createHtmlReport(reportOptions);
      
      console.log('Accessibility HTML report generated in reports/accessibility directory');
    } catch (error) {
      console.error('Error generating accessibility report:', error);
    }
  }
}

module.exports = AxeHtmlReporter; 