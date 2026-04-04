/**
 * Environment variable validation for development
 * Provides clear error messages when required env vars are missing
 */

const REQUIRED_ENVS = [
  'NEXT_PUBLIC_CDP_BASE_RPC_ENDPOINT',
  'NEXT_PUBLIC_CDP_BASE_SEPOLIA_RPC_ENDPOINT',
];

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
 * Prints formatted validation results
 * @param {Object} result - Validation result from validateEnv()
 */
function printValidationResults(result) {
  if (result.errors.length > 0) {
    console.error('\n❌ Environment Variable Errors:\n');
    result.errors.forEach((error, index) => {
      console.error(`  ${index + 1}. ${error.message}`);
      console.error(`     Fix: ${error.fix}\n`);
    });
    console.error('📖 See .env.local.example for all required variables.\n');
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

module.exports = {
  validateEnv,
  printValidationResults,
  REQUIRED_ENVS,
  OPTIONAL_ENVS,
};
