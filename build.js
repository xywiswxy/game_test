const { execSync } = require('child_process');
try {
    console.log('Running build...');
    execSync('npm run build', { cwd: 'C:\\Users\\WXY\\OneDrive\\项目\\GAME\\game_homework', stdio: 'inherit' });
    console.log('Build completed');
} catch(e) {
    console.error('Build failed', e);
}