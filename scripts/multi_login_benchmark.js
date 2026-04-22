const http = require('http');
const io = require('socket.io-client');

const BASE_URL = process.env.BENCH_URL || 'http://localhost:8081';
const CLIENTS = Number(process.env.BENCH_CLIENTS || 12);
const DURATION_MS = Number(process.env.BENCH_DURATION_MS || 10000);
const PASSWORD = process.env.BENCH_PASSWORD || '123';

function postJSON(path, data) {
  return new Promise((resolve, reject) => {
    const body = Buffer.from(JSON.stringify(data), 'utf8');
    const url = new URL(path, BASE_URL);
    const req = http.request(
      {
        hostname: url.hostname,
        port: url.port,
        path: url.pathname,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': body.length,
        },
      },
      (res) => {
        let chunks = '';
        res.on('data', (d) => (chunks += d.toString('utf8')));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, data: chunks ? JSON.parse(chunks) : {} });
          } catch (e) {
            resolve({ status: res.statusCode, data: { raw: chunks } });
          }
        });
      }
    );
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

async function ensureUsers(usernames) {
  for (const username of usernames) {
    const r = await postJSON('/admin/users', { username, password: PASSWORD, role: 'student' });
    if (r.status >= 400 && !(r.data && r.data.error === 'User exists')) {
      throw new Error(`create user ${username} failed: ${r.status} ${JSON.stringify(r.data)}`);
    }
  }
}

async function runClient(username) {
  return new Promise((resolve) => {
    const socket = io(BASE_URL, { transports: ['websocket'], reconnection: false, timeout: 12000 });
    const t0 = Date.now();
    const state = {
      username,
      connected: false,
      loggedIn: false,
      initReceived: false,
      initMs: null,
      updates: 0,
      avgUpdateGapMs: null,
      errors: [],
    };
    let lastUpdateAt = null;
    let sumGap = 0;
    let gapCount = 0;

    const done = () => {
      try { socket.close(); } catch (_) {}
      resolve(state);
    };

    const timer = setTimeout(() => {
      state.errors.push('timeout');
      done();
    }, DURATION_MS + 15000);

    socket.on('connect', () => {
      state.connected = true;
      socket.emit('login', { username, password: PASSWORD });
    });

    socket.on('login-success', () => {
      state.loggedIn = true;
      socket.emit('init-world', { new: true });
    });

    socket.on('login-error', (msg) => {
      state.errors.push(`login-error:${msg}`);
      clearTimeout(timer);
      done();
    });

    socket.on('login-required', () => {
      state.errors.push('login-required');
    });

    socket.on('wait', () => {
      setTimeout(() => socket.emit('init-world', { new: true }), 300);
    });

    socket.on('init', () => {
      if (!state.initReceived) {
        state.initReceived = true;
        state.initMs = Date.now() - t0;
      }
      setTimeout(() => {
        clearTimeout(timer);
        state.avgUpdateGapMs = gapCount ? +(sumGap / gapCount).toFixed(2) : null;
        done();
      }, DURATION_MS);
    });

    socket.on('update', () => {
      state.updates += 1;
      const now = Date.now();
      if (lastUpdateAt != null) {
        sumGap += now - lastUpdateAt;
        gapCount += 1;
      }
      lastUpdateAt = now;
    });

    socket.on('connect_error', (e) => {
      state.errors.push(`connect_error:${e.message}`);
      clearTimeout(timer);
      done();
    });
  });
}

async function main() {
  const usernames = Array.from({ length: CLIENTS }, (_, i) => `bench_${String(i + 1).padStart(2, '0')}`);
  console.log(`Preparing ${CLIENTS} users on ${BASE_URL} ...`);
  await ensureUsers(usernames);
  console.log('Users ready. Starting concurrent clients ...');
  const results = await Promise.all(usernames.map((u) => runClient(u)));

  const ok = results.filter((r) => r.connected && r.loggedIn && r.initReceived && r.errors.length === 0);
  const failed = results.filter((r) => r.errors.length > 0 || !r.initReceived);
  const initVals = ok.map((r) => r.initMs).filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
  const avg = (arr) => (arr.length ? +(arr.reduce((s, v) => s + v, 0) / arr.length).toFixed(2) : null);
  const p95 = initVals.length ? initVals[Math.max(0, Math.ceil(initVals.length * 0.95) - 1)] : null;
  const updateGaps = ok.map((r) => r.avgUpdateGapMs).filter((x) => Number.isFinite(x));

  const report = {
    baseUrl: BASE_URL,
    clients: CLIENTS,
    durationMs: DURATION_MS,
    successClients: ok.length,
    failedClients: failed.length,
    initMsAvg: avg(initVals),
    initMsP95: p95,
    updateGapMsAvg: avg(updateGaps),
    sampleFailures: failed.slice(0, 5),
  };
  console.log(JSON.stringify(report, null, 2));

  if (failed.length) process.exitCode = 1;
}

main().catch((e) => {
  console.error('benchmark failed:', e.message);
  process.exit(2);
});

