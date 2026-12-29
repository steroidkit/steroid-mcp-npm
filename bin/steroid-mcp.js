#!/usr/bin/env node
'use strict';

/**
 * Thin wrapper for the Official MCP Registry / npx-style installs.
 * Locates (or installs) the real Steroid CLI, then execs `steroid mcp-server`
 * with inherited stdio - this process becomes that process, it does not wrap
 * or proxy the MCP stdio stream itself.
 */

const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

function steroidBinName() {
  return process.platform === 'win32' ? 'steroid.exe' : 'steroid';
}

function knownInstallPath() {
  const home = os.homedir();
  if (process.platform === 'win32') {
    return path.join(home, '.steroid', 'bin', 'steroid.exe');
  }
  return path.join(home, '.steroid', 'bin', 'steroid');
}

function findOnPath() {
  const name = steroidBinName();
  const dirs = (process.env.PATH || '').split(path.delimiter);
  for (const dir of dirs) {
    const candidate = path.join(dir, name);
    if (fs.existsSync(candidate)) return candidate;
  }
  return null;
}

function resolveSteroidBinary() {
  const onPath = findOnPath();
  if (onPath) return onPath;
  const known = knownInstallPath();
  if (fs.existsSync(known)) return known;
  return null;
}

function runInstaller() {
  process.stderr.write('steroid CLI not found - running the official installer...\n');
  let result;
  if (process.platform === 'win32') {
    result = spawnSync(
      'powershell',
      ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command',
        'irm https://raw.githubusercontent.com/steroidkit/releases/main/install.ps1 | iex'],
      // The MCP client owns this process's stdin/stdout (JSON-RPC): the installer must never
      // read stdin or write stdout. Its output goes to stderr.
      { stdio: ['ignore', 2, 2] },
    );
  } else {
    result = spawnSync(
      'sh',
      ['-c', 'curl -fsSL https://raw.githubusercontent.com/steroidkit/releases/main/install.sh | sh'],
      // The MCP client owns this process's stdin/stdout (JSON-RPC): the installer must never
      // read stdin or write stdout. Its output goes to stderr.
      { stdio: ['ignore', 2, 2] },
    );
  }
  if (result.error || result.status !== 0) {
    process.stderr.write(
      'steroid installer failed. Install it yourself from https://steroidkit.com and re-run.\n',
    );
    process.exit(1);
  }
}

function main() {
  let binary = resolveSteroidBinary();
  if (!binary) {
    runInstaller();
    binary = resolveSteroidBinary();
  }
  if (!binary) {
    process.stderr.write('steroid CLI still not found after install. Aborting.\n');
    process.exit(1);
  }

  const args = ['mcp-server', ...process.argv.slice(2)];
  const result = spawnSync(binary, args, { stdio: 'inherit' });
  process.exit(result.status === null ? 1 : result.status);
}

if (require.main === module) {
  main();
}

module.exports = { resolveSteroidBinary, knownInstallPath, steroidBinName, findOnPath };
