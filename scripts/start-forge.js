const { spawnSync } = require('child_process');

const env = { ...process.env };
if (process.platform === 'win32') {
  env.FORGE_SKIP_NATIVE_REBUILD = 'true';
}
// 提高 Node 堆内存上限，避免 webpack 编译时 "JavaScript heap out of memory"
const heapSize = process.env.NODE_OPTIONS_MAX_OLD_SPACE_SIZE || '4096';
env.NODE_OPTIONS = [env.NODE_OPTIONS, `--max-old-space-size=${heapSize}`].filter(Boolean).join(' ');

const extraArgs = process.argv.slice(2);
const args = ['start'];
if (extraArgs.length > 0) {
  args.push('--', ...extraArgs);
}

// 在 Windows 上通过 cmd 执行，避免 PowerShell 将 stderr 当作 RemoteException 导致进程中断
// On Windows use cmd so PowerShell does not treat stderr as fatal
const spawnOptions = {
  stdio: 'inherit',
  env,
  cwd: process.cwd(),
};

// Windows 上统一用 cmd 执行，避免 PowerShell 将 webpack/ts-checker 的 stderr 当作 RemoteException
// 在 cmd 内显式 set 变量，确保 electron-forge 子进程能拿到，从而跳过 better-sqlite3 等原生模块的 node-gyp 重建
let result;
if (process.platform === 'win32') {
  const cmd = `set FORGE_SKIP_NATIVE_REBUILD=true && npx electron-forge ${args.join(' ')}`;
  result = spawnSync('cmd', ['/c', cmd], { ...spawnOptions, shell: false });
} else {
  result = spawnSync('electron-forge', args, { ...spawnOptions, shell: true });
}

process.exit(result.status ?? 0);
