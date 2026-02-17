/**
 * System utilities for checking dependencies and environment
 */

const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);

async function checkIflowInstallation() {
  try {
    const { stdout, stderr } = await execPromise('iflow --version', { timeout: 5000 });
    if (stderr) {
      console.warn('iFlow version check stderr:', stderr);
    }
    return {
      installed: true,
      version: stdout.trim()
    };
  } catch (error) {
    return {
      installed: false,
      error: error.message
    };
  }
}

async function checkNodeVersion() {
  const version = process.version;
  const major = parseInt(version.split('.')[0].replace('v', ''));
  return {
    version,
    supported: major >= 16
  };
}

module.exports = {
  checkIflowInstallation,
  checkNodeVersion
};