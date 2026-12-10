import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import { createWriteStream } from 'node:fs';
import { mkdir, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { loadEnvFile } from 'node:process';

const repoRoot = process.cwd();
const tempDir = resolve(repoRoot, '.tmp', 'e2e');
const uploadDir = resolve(tempDir, 'uploads');
const workerLogPath = resolve(tempDir, 'worker.log');

function run(command: string, args: string[], env: NodeJS.ProcessEnv): void {
  const result = spawnSync(command, args, {
    cwd: repoRoot,
    stdio: 'inherit',
    env,
    shell: process.platform === 'win32',
  });
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(' ')} failed with exit ${result.status ?? 'null'}`);
  }
}

function stopProcessTree(child: ChildProcess): void {
  if (!child.pid) {
    return;
  }
  if (process.platform === 'win32') {
    spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
    return;
  }
  try {
    process.kill(-child.pid, 'SIGTERM');
  } catch {
    child.kill('SIGTERM');
  }
}

async function startWorker(env: NodeJS.ProcessEnv): Promise<ChildProcess> {
  const child = spawn('pnpm', ['--filter', '@bigsale/worker', 'dev'], {
    cwd: repoRoot,
    env,
    shell: process.platform === 'win32',
    stdio: ['ignore', 'pipe', 'pipe'],
    detached: process.platform !== 'win32',
  });

  const log = createWriteStream(workerLogPath, { flags: 'w' });
  let output = '';
  const ready = new Promise<void>((resolveReady, rejectReady) => {
    const timeout = setTimeout(() => {
      rejectReady(new Error(`Worker did not become ready in 90 s:\n${output}`));
    }, 90_000);

    const onData = (chunk: Buffer): void => {
      const text = chunk.toString();
      output += text;
      log.write(text);
      if (output.includes('Worker ready')) {
        clearTimeout(timeout);
        resolveReady();
      }
    };

    child.stdout?.on('data', onData);
    child.stderr?.on('data', onData);
    child.on('exit', (code) => {
      if (!output.includes('Worker ready')) {
        clearTimeout(timeout);
        rejectReady(new Error(`Worker exited (${code}) before ready:\n${output}`));
      }
    });
  });

  await ready;
  return child;
}

export default async function globalSetup(): Promise<() => Promise<void>> {
  try {
    loadEnvFile(resolve(repoRoot, '.env'));
  } catch {
    // CI provides variables directly.
  }

  const testDatabaseUrl = process.env.TEST_DATABASE_URL;
  if (!testDatabaseUrl) {
    throw new Error('TEST_DATABASE_URL is required for E2E tests');
  }

  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? 'admin@bigsale.local';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? 'bigsale-demo-admin-2026';
  const sessionSecret = 'e2e-only-hmac-key-0123456789abcdef0123456789';

  await rm(uploadDir, { recursive: true, force: true });
  await mkdir(uploadDir, { recursive: true });
  await mkdir(tempDir, { recursive: true });

  const baseEnv = {
    ...process.env,
    NODE_ENV: 'development',
    APP_ENV: 'development',
    DATABASE_URL: testDatabaseUrl,
    TEST_DATABASE_URL: testDatabaseUrl,
    SESSION_SECRET: sessionSecret,
    AI_ENABLED: 'false',
  };

  run('pnpm', ['db:test:prepare'], baseEnv);
  run('pnpm', ['db:test:reset'], baseEnv);
  run('pnpm', ['--filter', '@bigsale/db', 'seed:admin'], {
    ...baseEnv,
    SEED_ADMIN_EMAIL: adminEmail,
    SEED_ADMIN_PASSWORD: adminPassword,
  });

  const worker = await startWorker({
    ...baseEnv,
    LOG_LEVEL: 'info',
    UPLOAD_DIR: uploadDir,
  });

  return async () => {
    stopProcessTree(worker);
    await new Promise((resolveDelay) => setTimeout(resolveDelay, 500));
  };
}
