const fs = require('fs');
const path = require('path');
function copyDirSync(src, dest, ignoreList = []) {
  if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (let entry of entries) {
    if (ignoreList.includes(entry.name)) continue;
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirSync(srcPath, destPath, ignoreList);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}
const src = path.join('C:', 'Users', 'WXY', 'OneDrive', '项目', 'GAME', 'game_test');
const dest = path.join('C:', 'Users', 'WXY', 'OneDrive', '项目', 'GAME', 'game_homework');
try {
  copyDirSync(src, dest, ['node_modules', '.git']);
  fs.writeFileSync(path.join(src, 'copy_success.txt'), 'ok');
} catch (e) {
  fs.writeFileSync(path.join(src, 'copy_error.txt'), e.toString());
}
