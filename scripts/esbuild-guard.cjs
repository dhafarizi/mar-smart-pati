'use strict';

/**
 * Preload guard for Vite's esbuild service on Windows (Node 18–24+, including --preserve-symlinks):
 * 1. Strips "--ping" from esbuild's long-lived service child process arguments so
 *    Windows sleep/hibernate or antivirus scans never cause esbuild.exe to self-terminate.
 * 2. Listens for unexpected termination/pipe errors on the spawned esbuild service process and
 *    automatically invokes esbuild.stop() to clear the dead `longLivedService` singleton, so the
 *    very next Vite transform seamlessly spawns a fresh esbuild.exe instead of throwing EPIPE.
 */
const childProcess = require('node:child_process');
const Module = require('node:module');
const path = require('node:path');

const esbuildModules = new Set();

function collectEsbuildModule(candidateDir) {
  try {
    const req = Module.createRequire(path.join(candidateDir, 'package.json'));
    const mod = req('esbuild');
    if (mod && typeof mod.stop === 'function') {
      esbuildModules.add(mod);
    }
  } catch {
    // ignore
  }
}

const origLoad = Module._load;
Module._load = function patchedModuleLoad(request) {
  const loaded = origLoad.apply(this, arguments);
  if (loaded && typeof loaded === 'object' && typeof loaded.stop === 'function' && typeof loaded.transform === 'function') {
    esbuildModules.add(loaded);
  }
  return loaded;
};

let activeServiceChild = null;

const origSpawn = childProcess.spawn;
childProcess.spawn = function patchedSpawn(command, args, options) {
  const isEsbuildService =
    Array.isArray(args) && args.some((a) => typeof a === 'string' && a.startsWith('--service='));

  if (isEsbuildService && args.includes('--ping')) {
    args = args.filter((a) => a !== '--ping');
  }

  const child = origSpawn.call(this, command, args, options);

  if (isEsbuildService) {
    activeServiceChild = child;
    if (options && typeof options.cwd === 'string') {
      collectEsbuildModule(options.cwd);
    }
    collectEsbuildModule(process.cwd());

    let cleaned = false;
    const resetDeadSingleton = () => {
      if (cleaned) return;
      cleaned = true;
      setImmediate(() => {
        if (activeServiceChild !== child) return;
        activeServiceChild = null;
        for (const mod of esbuildModules) {
          try {
            mod.stop();
          } catch {
            // ignore
          }
        }
      });
    };

    child.once('exit', resetDeadSingleton);
    child.once('error', resetDeadSingleton);
    if (child.stdin) {
      child.stdin.on('error', resetDeadSingleton);
    }
    if (child.stdout) {
      child.stdout.once('end', resetDeadSingleton);
    }
  }

  return child;
};
