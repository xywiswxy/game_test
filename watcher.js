const { spawn } = require('child_process');
const path = require('path');
const cwd = path.join('C:', 'Users', 'WXY', 'OneDrive', '项目', 'GAME', 'game_homework');
const child = spawn('npm', ['run', 'watch'], { cwd, stdio: 'inherit', shell: true });
child.on('close', () => console.log('Watcher closed'));