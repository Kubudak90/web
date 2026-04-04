/**
 * Environment variable validation for development
 * Provides clear error messages when required env vars are missing
 */

const path = require('path');

// Required environment variables for the app to function
const REQUIRED_ENVS = [
  'NEXT_PUBLIC_CDP_BASE_RPC_ENDPOINT',
  'NEXT_PUBLIC_CDP_BASE_SEPOLIA_RPC_ENDPOINT',
];

// Optional environment variables (warn but don't fail)
const OPTIONAL_ENVS = [
  'NEYNAR_API_KEY',
  'PINATA_API_KEY',
  'NEXT_PUBLIC_PINATA_GATEWAY_KEY',
  'CDP_KEY_NAME',
  'CDP_KEY_SECRET',
];

/**
 * Validates environment variables and returns helpful error messages
 * @returns {Object} Validation result with errors array
 */
function validateEnv() {
  const errors = [];
  const warnings = [];

  // Check required env vars
  for (const envVar of REQUIRED_ENVS) {
    if (!process.env[envVar]) {
      errors.push({
        variable: envVar,
        message: `Missing required environment variable: ${envVar}`,
        fix: `Add ${envVar} to your .env.local file. See .env.local.example for reference.`,
      });
    }
  }

  // Check optional env vars (warn but don't fail)
  for (const envVar of OPTIONAL_ENVS) {
    if (!process.env[envVar]) {
      warnings.push({
        variable: envVar,
        message: `Optional environment variable not set: ${envVar}`,
        impact: 'Some features may be limited without this variable.',
      });
    }
  }

  return { errors, warnings, valid: errors.length === 0 };
}

/**
 * Prints formatted validation results and exits if there are errors
 * @param {Object} result - Validation result from validateEnv()
 * @returns {boolean} True if valid, false otherwise
 */
function printValidationResults(result) {
  if (result.errors.length > 0) {
    console.error('\n❌ Environment Variable Errors:\n');
    result.errors.forEach((error, index) => {
      console.error(`  ${index + 1}. ${error.message}`);
      console.error(`     💡 Fix: ${error.fix}\n`);
    });
    console.error('📖 See .env.local.example for all required variables.\n');
    console.error('🚀 To start the dev server:\n');
    console.error('   1. cp .env.local.example .env.local');
    console.error('   2. Fill in the required values in .env.local');
    console.error('   3. npm run dev\n');
    return false;
  }

  if (result.warnings.length > 0) {
    console.warn('\n⚠️  Environment Variable Warnings:\n');
    result.warnings.forEach((warning, index) => {
      console.warn(`  ${index + 1}. ${warning.message}`);
      console.warn(`     Impact: ${warning.impact}\n`);
    });
  }

  if (result.valid && result.warnings.length === 0) {
    console.log('✅ All environment variables configured correctly.\n');
  }

  return result.valid;
}

/**
 * Main validation function - call this at startup
 * Exits the process if validation fails in development
 */
function validateAndExit() {
  // Only validate in development mode
  if (process.env.NODE_ENV === 'production') {
    return;
  }

  const result = validateEnv();
  
  if (!printValidationResults(result)) {
    console.error('⛔ Dev server cannot start due to missing environment variables.\n');
    process.exit(1);
  }
}

module.exports = {
  validateEnv,
  printValidationResults,
  validateAndExit,
  REQUIRED_ENVS,
  OPTIONAL_ENVS,
};
