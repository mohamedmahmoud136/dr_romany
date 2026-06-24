#!/usr/bin/env node
/**
 * Check that pnpm is being used as the package manager
 * Prevents accidental npm/yarn installs in a pnpm monorepo
 */

const userAgent = process.env.npm_config_user_agent;

if (!userAgent) {
  console.error('❌ Unable to determine package manager. Please use pnpm.');
  process.exit(1);
}

if (!userAgent.startsWith('pnpm/')) {
  console.error('❌ This workspace requires pnpm.');
  console.error(`   You used: ${userAgent}`);
  console.error('   Please run: npm install -g pnpm');
  console.error('   Then run: pnpm install');
  process.exit(1);
}

console.log('✓ Package manager verified: pnpm');
