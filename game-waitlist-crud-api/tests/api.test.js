import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { rm } from 'node:fs/promises';
import path from 'node:path';
import app from '../src/app.js';
import { resetGames } from '../src/data/gameStore.js';

const testDataFile = path.resolve('tests/.tmp-games.json');
process.env.DATA_FILE = testDataFile;

let server;
let baseUrl;

const validGame = {
  playerName: 'Riya Maurya',
  gameTitle: 'Pixel Racers',
  partySize: 3,
  status: 'waiting',
  notes: 'First visit.'
};

before(async () => {
  await resetGames([]);
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', resolve);
  });
  const address = server.address();
  baseUrl = `http://127.0.0.1:${address.port}`;
});

beforeEach(async () => {
  await resetGames([]);
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  });
  await rm(testDataFile, { force: true });
  await rm(`${testDataFile}.tmp`, { force: true });
});

test('GET /api/games returns a standardized empty-state payload', async () => {
  const response = await fetch(`${baseUrl}/api/games`);
  const payload = await response.json();

  assert.equal(response.status, 200);
  assert.equal(payload.success, true);
  assert.equal(payload.message, 'No data found.');
  assert.deepEqual(payload.data, []);
});

test('POST /api/games creates and sanitizes a waitlist entry', async () => {
  const response = await fetch(`${baseUrl}/api/games`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...validGame,
      playerName: '<script>alert(1)</script>Riya Maurya'
    })
  });
  const payload = await response.json();

  assert.equal(response.status, 201);
  assert.equal(payload.success, true);
  assert.equal(payload.data.id, 1);
  assert.equal(payload.data.playerName, 'Riya Maurya');
});

test('POST /api/games rejects malformed input', async () => {
  const response = await fetch(`${baseUrl}/api/games`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...validGame, partySize: 0 })
  });
  const payload = await response.json();

  assert.equal(response.status, 422);
  assert.equal(payload.success, false);
  assert.equal(payload.errors[0].field, 'partySize');
});

test('PUT /api/games/:id updates through a route parameter', async () => {
  const createResponse = await fetch(`${baseUrl}/api/games`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(validGame)
  });
  const created = await createResponse.json();

  const response = await fetch(`${baseUrl}/api/games/${created.data.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...validGame, status: 'notified' })
  });
  const payload = await response.json();

  assert.equal(response.status, 200);
  assert.equal(payload.data.status, 'notified');
});

test('DELETE /api/games/:id removes a record', async () => {
  const createResponse = await fetch(`${baseUrl}/api/games`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(validGame)
  });
  const created = await createResponse.json();

  const response = await fetch(`${baseUrl}/api/games/${created.data.id}`, {
    method: 'DELETE'
  });
  const payload = await response.json();

  assert.equal(response.status, 200);
  assert.equal(payload.success, true);
  assert.equal(payload.data.id, created.data.id);
});

test('invalid route parameters return HTTP 400', async () => {
  const response = await fetch(`${baseUrl}/api/games/not-a-number`);
  const payload = await response.json();

  assert.equal(response.status, 400);
  assert.equal(payload.success, false);
});
