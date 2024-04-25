const process = require('process');
const cp = require('child_process');
const fs = require('fs');
const path = require('path');

process.env['INPUT_DRY_RUN'] = 'true';
const cmd = 'node';
const args = [path.join(__dirname, 'index.js')];
const cwd = path.join(__dirname, 'tests');
const distributiveTestFile = path.join(cwd, 'distributive.json');
const distributiveData = {
  core: {
    path: '',
    list: [
      {
        id: 'ATMInstaller',
        type: 'installer',
        script: 'ATMInstaller.js',
        name: 'Auto Telegram Menu Installer',
        version: '1.0.1',
        downgradableTo: '1.0.1',
        author: 'Peter Voronov',
        description: 'This script is used to install the Auto Telegram Menu script'
      }
    ],
  },
  locales: {
    path: 'locales',
  },
  extensions: {
    path: 'extensions',
    list: [
      {
        id: 'testFunction',
        type: 'function',
        external: false,
        path: 'testFunction',
        script: 'ATMExtensionTestFunction.js',
        name: 'ATM Extension Test Function',
        version: '1.0.0',
        icon: '🖥️',
        mainScriptVersion: '0.9.5',
        downgradableTo: '1.0.0',
        author: 'Peter Voronov',
        description: 'ATM Extension Test Function.',
      },
    ],
  },
};
let result = '';
let compare = false;
let otherErrorsCount = 0;
try {
  fs.writeFileSync(distributiveTestFile, JSON.stringify(distributiveData, null, 2));
  result = cp.execFileSync(cmd, args, {cwd, env: process.env}).toString();
  console.log(result);
  if (fs.existsSync(distributiveTestFile)) {
    try {
      const distributiveTestRaw = fs.readFileSync(distributiveTestFile);
      const distributiveTestData = JSON.parse(distributiveTestRaw);
      if (
        distributiveTestData.hasOwnProperty('core') &&
        Array.isArray(distributiveTestData.core?.list) &&
        distributiveTestData.core.list.length === 2 &&
        distributiveTestData.hasOwnProperty('extensions') &&
        Array.isArray(distributiveTestData.extensions?.list) &&
        distributiveTestData.extensions?.list?.length === 2
      ) {
        compare = true;
        console.log('Result of tests is fully successful!');
      } else {
        otherErrorsCount++;
        console.error('Wrong result!');
      }
    } catch (error) {
      otherErrorsCount++;
      console.error(`Can't read or parse file'${distributiveTestFile}'! Error is ${JSON.stringify(error)}.`);
    }
  } else {
    otherErrorsCount++;
    console.error(`Transformed file'${distributiveTestFile}' is not created!`);
  }
} catch (error) {
  console.error(`Can't create test distributive file '${distributiveTestFile}'! Error is ${JSON.stringify(error)}.`);
}

// shows how the runner will run a javascript action with env / stdout protocol
test('Code runs', () => {
  expect(result.includes('is_dry_run_successful::true')).toBeTruthy();
});

test('Check result', () => {
  expect(compare).toBeTruthy();
});

test('Other checks', () => {
  expect(otherErrorsCount).toEqual(0);
});
