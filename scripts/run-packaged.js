/**
 * 直接运行已打包的应用（无需重新编译）
 * 需先执行一次 npm run package 生成 out/ 目录
 * Run packaged app directly without recompiling. Run `npm run package` first to create out/
 *
 * 注意：Windows 上因打包后原生模块路径问题，此方式可能无法正常启动，请使用 npm start。
 * On Windows, use npm start instead; this script may fail due to native module paths in the package.
 */

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const outDir = path.resolve(__dirname, '..', 'out');
const platform = process.platform; // 'win32' | 'darwin' | 'linux'
const arch = process.arch; // 'x64' | 'arm64'

function findPackagedApp() {
  // Forge 输出目录: out/AionUi-<platform>-<arch>/
  const dirName = `AionUi-${platform}-${arch}`;
  const dir = path.join(outDir, dirName);
  if (!fs.existsSync(dir)) {
    return null;
  }
  if (platform === 'win32') {
    const exe = path.join(dir, 'AionUi.exe');
    return fs.existsSync(exe) ? exe : null;
  }
  if (platform === 'darwin') {
    const app = path.join(dir, 'AionUi.app', 'Contents', 'MacOS', 'AionUi');
    return fs.existsSync(app) ? app : null;
  }
  // linux
  const bin = path.join(dir, 'AionUi');
  return fs.existsSync(bin) ? bin : null;
}

const exePath = findPackagedApp();
if (!exePath) {
  console.error('未找到已打包的应用。请先执行: npm run package');
  console.error('No packaged app found. Run: npm run package');
  process.exit(1);
}

// 打包后的 app 里 require('better-sqlite3') 会找不到模块，必须从项目 node_modules 解析
const appDir = path.dirname(exePath);
const projectRoot = path.resolve(__dirname, '..');
const projectNodeModules = path.join(projectRoot, 'node_modules');
if (!fs.existsSync(projectNodeModules)) {
  console.error('未找到项目 node_modules，请先在项目根目录执行 npm install');
  process.exit(1);
}

const args = process.argv.slice(2);
let child;

if (process.platform === 'win32') {
  // Windows: 用 cmd 先 set NODE_PATH 再运行 exe；路径不要包在引号里传给 /c，避免被转义成 \"...\"
  const nodePathArg = projectNodeModules.replace(/"/g, '""');
  const exePart = exePath.includes(' ') ? `"${exePath.replace(/"/g, '""')}"` : exePath;
  const cmd = `set "NODE_PATH=${nodePathArg}" && ${exePart}`;
  child = spawn('cmd', ['/c', cmd], { stdio: 'inherit', cwd: appDir, env: process.env });
} else {
  const env = { ...process.env, NODE_PATH: projectNodeModules };
  child = spawn(exePath, args, { stdio: 'inherit', cwd: appDir, env });
}

child.on('close', (code) => process.exit(code ?? 0));
