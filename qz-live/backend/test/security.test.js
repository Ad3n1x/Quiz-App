import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { randomInt } from 'node:crypto';
import { io } from 'socket.io-client';

test('live room credentials protect host actions, player answers and public room data', async () => {
  const port = randomInt(18000, 28000);
  const base = `http://127.0.0.1:${port}`;
  const child = spawn(process.execPath, ['server.js'], {
    cwd: process.cwd(),
    env: { ...process.env, NODE_ENV: 'test', PORT: String(port), FRONTEND_ORIGIN: 'http://localhost:5173', DATABASE_URL: '' },
    stdio: 'ignore',
  });
  const request = async (path, body) => {
    const response = await fetch(base + path, {
      method: body === undefined ? 'GET' : 'POST',
      headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: response.status, data: await response.json() };
  };
  try {
    let ready = false;
    for (let i = 0; i < 80; i += 1) {
      if (child.exitCode !== null) throw new Error('QZ API exited before becoming ready.');
      try {
        const health = await fetch(base + '/api/_healthcheck');
        if (health.ok) { ready = true; break; }
      } catch {}
      await delay(100);
    }
    assert.equal(ready, true, 'QZ API should start for integration tests');

    const created = await request('/api/rooms', {
      host_name: 'Host',
      questions: [{ text: 'Test question?', options: ['A', 'B', 'C', 'D'], answer: 1, seconds: 20, explanation: 'Test explanation.' }],
    });
    assert.equal(created.status, 200);
    const room = created.data.room;
    const hostToken = created.data.host_token;
    assert.ok(hostToken);
    assert.equal('host_token_hash' in room, false);
    assert.equal('host_token_expires_at' in room, false);
    assert.equal('answer' in room.questions[0], false);

    const rejectedSocket = io(base, { transports: ['websocket'], auth: { room_id: room.id, token: 'not-a-valid-room-token' }, reconnection: false, timeout: 2000 });
    const rejected = await new Promise(resolve => {
      rejectedSocket.once('connect', () => resolve(false));
      rejectedSocket.once('connect_error', () => resolve(true));
    });
    rejectedSocket.disconnect();
    assert.equal(rejected, true, 'unauthorized realtime clients must be rejected');

    const hostSocket = io(base, { transports: ['websocket'], auth: { room_id: room.id, token: hostToken }, reconnection: false, timeout: 2000 });
    await new Promise((resolve, reject) => {
      hostSocket.once('connect', resolve);
      hostSocket.once('connect_error', reject);
    });
    hostSocket.disconnect();

    const publicRoom = await request('/api/rooms/' + room.id);
    assert.equal(publicRoom.status, 200);
    assert.equal('answer' in publicRoom.data.room.questions[0], false);
    assert.equal('answers' in publicRoom.data.room, false);

    const joined = await request('/api/rooms/join', { code: room.code, name: 'Player' });
    assert.equal(joined.status, 200);
    const playerId = joined.data.player.id;
    const playerToken = joined.data.player_token;
    assert.ok(playerToken);
    assert.equal('player_token_hash' in joined.data.player, false);
    assert.equal('player_token_expires_at' in joined.data.player, false);
    const roomWithPlayer = await request('/api/rooms/' + room.id);
    assert.equal('last_answer' in roomWithPlayer.data.room.players[0], false);
    assert.equal('player_token_hash' in roomWithPlayer.data.room.players[0], false);
    assert.equal('player_token_expires_at' in roomWithPlayer.data.room.players[0], false);

    const invalidStart = await request('/api/rooms/' + room.id + '/start', { host_name: 'Host' });
    assert.equal(invalidStart.status, 403);
    const wrongCredentialStart = await request('/api/rooms/' + room.id + '/start', { host_token: playerToken });
    assert.equal(wrongCredentialStart.status, 403);

    const started = await request('/api/rooms/' + room.id + '/start', { host_token: hostToken });
    assert.equal(started.status, 200);
    assert.equal(started.data.room.status, 'question');

    const unauthenticatedAnswer = await request('/api/rooms/' + room.id + '/answer', { player_id: playerId, answer: 1 });
    assert.equal(unauthenticatedAnswer.status, 403);
    const wrongPlayerCredential = await request('/api/rooms/' + room.id + '/answer', { player_id: playerId, player_token: hostToken, answer: 1 });
    assert.equal(wrongPlayerCredential.status, 403);

    const answered = await request('/api/rooms/' + room.id + '/answer', { player_id: playerId, player_token: playerToken, answer: 1 });
    assert.equal(answered.status, 200);
    assert.equal(answered.data.room.players[0].score > 0, true);

    const results = await request('/api/rooms/' + room.id + '/advance', { host_token: hostToken });
    assert.equal(results.status, 200);
    assert.equal(results.data.room.status, 'results');
    assert.equal(results.data.room.last_question_correct, 1);
    assert.equal('answer' in results.data.room.questions[0], false);
  } finally {
    child.kill('SIGTERM');
    await Promise.race([new Promise(resolve => child.once('exit', resolve)), delay(1500)]);
    if (child.exitCode === null) child.kill('SIGKILL');
  }
});
