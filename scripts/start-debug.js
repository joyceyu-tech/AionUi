/**
 * 启动 AionUi 并捕获未处理的异常，便于排查 "Preparing webpack bundles" 后退出问题
 * Run npm run start:debug to see full error output
 */
const path = require('path');
const { spawnSync } = require('child_process');

const projectRoot = path.resolve(__dirname, '..');
const env = {
  ...process.env,
  FORGE_SKIP_NATIVE_REBUILD: process.platform === 'win32' ? 'true' : process.env.FORGE_SKIP_NATIVE_REBUILD,
  // 输出 Forge/Webpack 的调试日志
  DEBUG: (process.env.DEBUG || '') + (process.env.DEBUG ? ',' : '') + 'electron-forge:*',
  // 未处理的 Promise 拒绝时抛出，便于在控制台看到
  NODE_OPTIONS: (process.env.NODE_OPTIONS || '') + ' --unhandled-rejections=strict',
};

const forgeCli = path.resolve(projectRoot, 'node_modules', '@electron-forge', 'cli', 'dist', 'electron-forge.js');

console.log('[start-debug] Project:', projectRoot);
console.log('[start-debug] Forge CLI:', forgeCli);
console.log('[start-debug] DEBUG=', env.DEBUG);
console.log('');

const result = spawnSync(process.execPath, [forgeCli, 'start'], {
  cwd: projectRoot,
  stdio: 'inherit',
  env,
  shell: false,
});

if (result.status !== 0) {
  console.error('\n[start-debug] Process exited with code:', result.status);
}
process.exit(result.status ?? 0);
