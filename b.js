const { exec } = require('child_process');
const path = require('path');

console.log('Starting build...');
const build = exec('npm run build', {
    cwd: path.join('c:', 'Users', 'WXY', 'OneDrive', '项目', 'GAME', 'game_homework')
});

build.stdout.on('data', (data) => {
    console.log(data);
});

build.stderr.on('data', (data) => {
    console.error(data);
});

build.on('close', (code) => {
    console.log(`Build process exited with code ${code}`);
});