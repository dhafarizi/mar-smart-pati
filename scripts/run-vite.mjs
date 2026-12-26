import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const cwd = process.cwd();
const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const guardScriptPath = path.join(scriptDir, 'esbuild-guard.cjs');
const viteBinRel = path.join('node_modules', 'vite', 'bin', 'vite.js');

const ROOT_SYNC_FILES = [
  'index.html',
  'package.json',
  'vite.config.ts',
  'tailwind.config.js',
  'postcss.config.js',
  'tsconfig.json',
  'tsconfig.node.json',
];

function resolveNativeEsbuildBinary(baseDir) {
  if (process.platform === 'win32') {
    const archPkg =
      process.arch === 'arm64'
        ? 'win32-arm64'
        : process.arch === 'ia32'
        ? 'win32-ia32'
        : 'win32-x64';
    const candidate = path.join(baseDir, 'node_modules', '@esbuild', archPkg, 'esbuild.exe');
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return undefined;
}

function runVite(workingDir, preserveSymlinks, extraEnv, cleanup) {
  const baseNodeArgs = fs.existsSync(guardScriptPath) ? ['--require', guardScriptPath] : [];
  if (preserveSymlinks) {
    baseNodeArgs.push('--preserve-symlinks', '--preserve-symlinks-main');
  }
  const nodeArgs = [...baseNodeArgs, path.join(workingDir, viteBinRel), ...args];

  const child = spawn(process.execPath, nodeArgs, {
    cwd: workingDir,
    stdio: 'inherit',
    env: { ...process.env, ...extraEnv },
  });

  const finish = (code) => {
    if (cleanup) cleanup();
    process.exit(code ?? 0);
  };

  child.on('exit', (code) => finish(code));
  child.on('error', (err) => {
    console.error(err);
    finish(1);
  });

  for (const sig of ['SIGINT', 'SIGTERM']) {
    process.on(sig, () => {
      try {
        child.kill(sig);
      } catch {
        // ignore
      }
    });
  }
}

function syncFileIfChanged(src, dest) {
  try {
    if (!fs.existsSync(src)) return;
    if (fs.existsSync(dest)) {
      try {
        const srcBuf = fs.readFileSync(src);
        const destBuf = fs.readFileSync(dest);
        if (srcBuf.equals(destBuf)) {
          return; // Byte-identical: avoid touching mtime so running dev servers do not restart
        }
      } catch {
        // Proceed to copy below
      }
    }
    fs.copyFileSync(src, dest);
  } catch {
    try {
      if (fs.existsSync(dest)) fs.unlinkSync(dest);
      fs.linkSync(src, dest);
    } catch {
      // ignore if locked
    }
  }
}

function linkDir(src, dest) {
  try {
    if (fs.existsSync(dest)) {
      try {
        const realSrc = fs.realpathSync(src);
        const realDest = fs.realpathSync(dest);
        if (realSrc.toLowerCase() === realDest.toLowerCase()) {
          return; // Junction already points to target; reuse safely without EBUSY
        }
      } catch {
        // Broken symlink/junction; recreate below
      }
      const stat = fs.lstatSync(dest);
      if (stat.isSymbolicLink()) fs.unlinkSync(dest);
      else fs.rmSync(dest, { recursive: true, force: true });
    }
    fs.symlinkSync(src, dest, process.platform === 'win32' ? 'junction' : 'dir');
  } catch (err) {
    if (fs.existsSync(dest)) return;
    throw err;
  }
}

function resolveWorkBaseDir(hash) {
  // Prefer user home directory over %TEMP% so Windows Defender does not interrupt child binaries in Temp
  try {
    const homeWork = path.join(os.homedir(), '.marsmart-vite-work', hash);
    fs.mkdirSync(homeWork, { recursive: true });
    return homeWork;
  } catch {
    const tempWork = path.join(os.tmpdir(), `marsmart-vite-work-${hash}`);
    fs.mkdirSync(tempWork, { recursive: true });
    return tempWork;
  }
}

const esbuildBin = resolveNativeEsbuildBinary(cwd);
const baseExtraEnv = esbuildBin && !process.env.ESBUILD_BINARY_PATH
  ? { ESBUILD_BINARY_PATH: esbuildBin }
  : {};

if (!cwd.includes('#')) {
  runVite(cwd, false, baseExtraEnv, null);
} else {
  const hash = crypto.createHash('md5').update(cwd).digest('hex').slice(0, 8);
  const isBuildOrPreview = args.includes('build') || args.includes('preview');
  let workDir;
  let watchers = [];

  try {
    workDir = resolveWorkBaseDir(hash);
    fs.mkdirSync(path.join(cwd, 'dist'), { recursive: true });

    // Junction directories back to workspace (zero duplication, live HMR, build outputs straight to workspace/dist)
    for (const dirName of ['src', 'public', 'node_modules', 'dist']) {
      const target = path.join(cwd, dirName);
      if (fs.existsSync(target)) {
        linkDir(target, path.join(workDir, dirName));
      }
    }

    // Sync root config & HTML files only when contents differ
    for (const fileName of ROOT_SYNC_FILES) {
      syncFileIfChanged(path.join(cwd, fileName), path.join(workDir, fileName));
    }

    // Keep root HTML/config edits synced live during `npm run dev`
    if (!isBuildOrPreview) {
      for (const fileName of ROOT_SYNC_FILES) {
        const srcFile = path.join(cwd, fileName);
        if (fs.existsSync(srcFile)) {
          try {
            const watcher = fs.watch(srcFile, { persistent: false }, () => {
              syncFileIfChanged(srcFile, path.join(workDir, fileName));
            });
            watchers.push(watcher);
          } catch {
            // ignore watch error
          }
        }
      }
    }
  } catch (err) {
    console.error(
      `[MAR-SMART] Folder proyek mengandung karakter "#" (${cwd}). Silakan ganti nama folder tanpa "#" agar Vite berjalan normal.`,
      err
    );
    process.exit(1);
  }

  const cacheDir = path.join(workDir, isBuildOrPreview ? '.vite-cache-build' : '.vite-cache-dev');
  const cleanup = () => {
    for (const w of watchers) {
      try {
        w.close();
      } catch {
        // ignore
      }
    }
  };

  runVite(
    workDir,
    true,
    {
      ...baseExtraEnv,
      MARSMART_VITE_CACHE_DIR: cacheDir,
    },
    cleanup
  );
}
