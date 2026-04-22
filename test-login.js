const io = require('socket.io-client');

const socket = io('http://localhost:8081');

socket.on('connect', () => {
    console.log('Connected to server');
    
    // Test A: Check login with wrong password
    console.log('Testing incorrect login...');
    socket.emit('login', { username: 'teacher', password: 'wrongpassword' });
});

socket.on('login-error', (msg) => {
    console.log('Received login-error:', msg);
    
    // Test B: Test init-world without auth
    console.log('Testing init-world without auth...');
    socket.emit('init-world', { new: true });
});

socket.on('login-required', () => {
    console.log('Received login-required (Expected behavior)');
    
    // Test C: Test login with correct password
    console.log('Testing correct login...');
    socket.emit('login', { username: 'teacher', password: '123' });
});

socket.on('login-success', (data) => {
    console.log('Received login-success:', data);
    
    // Once login is successful, we can test init-world
    console.log('Testing boot-params with auth...');
    socket.emit('boot-params', { id: 1 });
});

socket.on('boot-params', (data) => {
    console.log('Received boot-params success:', data);
    console.log('Testing init-world with auth...');
    socket.emit('init-world', { new: true });
});

socket.on('init', (data) => {
    console.log('Received init-world success. Player data:', data.player);
    console.log('Player role:', data.player.role);
    console.log('Player bldRecipes:', data.player.bldRecipes);
    process.exit(0);
});

socket.on('wait', () => {
    console.log('Server initializing, waiting...');
    setTimeout(() => {
        socket.emit('init-world', { new: true });
    }, 1000);
});
