import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';

test('health is public and private profile routes reject missing sessions', async (t) => {
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve())));

  const address = server.address();
  const base = `http://127.0.0.1:${address.port}`;
  const health = await fetch(`${base}/api/health`);
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { ok: true, service: 'edubridge-api' });

  const privateResponse = await fetch(`${base}/api/profile`);
  assert.equal(privateResponse.status, 401);
  assert.deepEqual(await privateResponse.json(), { error: 'Sign in to continue.' });

  const privateRoutes = [
    ['PUT', '/api/profile'],
    ['POST', '/api/career/recommendations'],
    ['POST', '/api/career/roadmap'],
    ['GET', '/api/career/reports'],
    ['GET', '/api/career/reports/00000000-0000-4000-8000-000000000000'],
    ['GET', '/api/roadmaps/00000000-0000-4000-8000-000000000000'],
    ['GET', '/api/progress'],
    ['PATCH', '/api/progress/00000000-0000-4000-8000-000000000000'],
    ['GET', '/api/dashboard'],
    ['POST', '/api/account/delete'],
  ];
  for (const [method, path] of privateRoutes) {
    const response = await fetch(`${base}${path}`, { method });
    assert.equal(response.status, 401, `${method} ${path} should require authentication`);
  }
});
