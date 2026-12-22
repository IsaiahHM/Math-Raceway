import { DurableObject } from 'cloudflare:workers';

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const ROUND_ADVANCE_DELAY_MS = 1400;
const ROOM_TTL_MS = 2 * 60 * 60 * 1000;

function generateRoomCode() {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += CODE_CHARS[bytes[i] % CODE_CHARS.length];
  }
  return code;
}

function randomPlayerId() {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function jsonResponse(payload, status = 200) {
  return Response.json(payload, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

function competingPlayers(room) {
  return room.players.filter((p) => !p.left && (room.hostPlays || !p.isHost));
}

function advanceRoomIfReady(room, nowMs) {
  if (room.status !== 'playing' || room.roundResolvedAt == null) return false;
  if (nowMs - room.roundResolvedAt < ROUND_ADVANCE_DELAY_MS) return false;

  if (room.currentIndex + 1 >= room.questions.length) {
    room.status = 'finished';
    room.roundResolvedAt = null;
    room.finishedAt = nowMs;
  } else {
    room.currentIndex += 1;
    room.questionStartedAt = nowMs;
    room.roundResolvedAt = null;
  }
  return true;
}

function checkRoundCompletion(room, nowMs) {
  if (room.status !== 'playing' || room.roundResolvedAt != null) return false;
  const qIdx = room.currentIndex;
  const competitors = competingPlayers(room);
  if (competitors.length === 0) return false;

  if (competitors.every((p) => Object.prototype.hasOwnProperty.call(p.submissions, qIdx))) {
    room.roundResolvedAt = nowMs;
    return true;
  }
  return false;
}

function serializeRoom(room, { includeQuestions = false, playerId = null } = {}) {
  const qIdx = room.currentIndex;
  const competitors = competingPlayers(room);
  const submittedCount = competitors.filter((p) =>
    Object.prototype.hasOwnProperty.call(p.submissions, qIdx)
  ).length;
  const hostPlayer = room.players.find((p) => p.isHost);

  const rankedPlayers = room.players
    .filter((p) => !(!room.hostPlays && p.isHost) && !(p.left && p.score === 0 && p.answered === 0))
    .map((p) => ({
      id: p.id,
      name: p.name,
      isHost: p.isHost,
      score: p.score,
      correctCount: p.correctCount,
      answeredCount: p.answered,
      submittedCurrent: Object.prototype.hasOwnProperty.call(p.submissions, qIdx),
      left: p.left,
    }))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;
      return a.name.toLowerCase().localeCompare(b.name.toLowerCase());
    });

  const activeQ = room.questions[qIdx] || null;
  const payload = {
    code: room.code,
    mode: room.mode,
    questionMode: room.questionMode,
    hostPlays: room.hostPlays,
    hostName: hostPlayer ? hostPlayer.name : 'Host',
    maxPlayers: room.maxPlayers,
    status: room.status,
    gameVersion: room.gameVersion,
    countryId: room.countryId,
    countryFlag: room.countryFlag,
    countryLabel: room.countryLabel,
    yearId: room.yearId,
    yearLabel: room.yearLabel,
    topic: room.topic,
    difficulty: room.difficulty,
    difficultyLabel: room.difficultyLabel,
    currentIndex: qIdx,
    totalQuestions: room.questions.length,
    currentSubtopic: activeQ ? activeQ.subtopic : null,
    currentPrompt: room.questionMode === 'same' && activeQ ? activeQ.prompt : null,
    activeCount: competitors.length,
    submittedCount,
    roundAdvancing: room.roundResolvedAt != null,
    players: rankedPlayers,
  };

  if (includeQuestions) {
    if (room.questionMode === 'unique' && playerId && room.playerQuestions[playerId]) {
      payload.questions = room.playerQuestions[playerId];
    } else {
      payload.questions = room.questions;
    }
  }

  return payload;
}

export class RacewayRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.room = null;
    ctx.blockConcurrencyWhile(async () => {
      this.ctx.storage.sql.exec(`
        CREATE TABLE IF NOT EXISTS room_state (
          id INTEGER PRIMARY KEY CHECK (id = 1),
          json TEXT NOT NULL
        )
      `);
      const row = this.ctx.storage.sql
        .exec('SELECT json FROM room_state WHERE id = 1')
        .toArray()[0];
      if (row) {
        this.room = JSON.parse(row.json);
      }
    });
  }

  saveRoom(room) {
    this.room = room;
    this.ctx.storage.sql.exec(
      'INSERT OR REPLACE INTO room_state (id, json) VALUES (1, ?)',
      JSON.stringify(room)
    );
  }

  getActiveRoom(nowMs) {
    if (!this.room) return null;
    if (nowMs - this.room.updatedAt > ROOM_TTL_MS) {
      this.room = null;
      this.ctx.storage.sql.exec('DELETE FROM room_state WHERE id = 1');
      return null;
    }
    return this.room;
  }

  async createRoom(code, body) {
    const nowMs = Date.now();
    if (this.getActiveRoom(nowMs)) {
      return { ok: false, status: 409, error: 'Room code collision.' };
    }

    const mode = body.mode === 'group' ? 'group' : 'duel';
    const maxPlayers = mode === 'group' ? 30 : 2;
    const questionMode = mode === 'group' && body.questionMode === 'unique' ? 'unique' : 'same';
    const rawHostName = String(body.hostName || '').trim().slice(0, 24);
    const hostName = rawHostName || 'Host';
    const questions = Array.isArray(body.questions) ? body.questions : [];

    if (questions.length === 0) {
      return { ok: false, status: 400, error: 'Missing quiz questions.' };
    }

    const playerId = randomPlayerId();
    const room = {
      code,
      mode,
      questionMode,
      hostPlays: true,
      maxPlayers,
      status: 'lobby',
      gameVersion: 1,
      countryId: String(body.countryId || ''),
      countryFlag: String(body.countryFlag || ''),
      countryLabel: String(body.countryLabel || ''),
      yearId: String(body.yearId || ''),
      yearLabel: String(body.yearLabel || ''),
      topic: String(body.topic || ''),
      difficulty: String(body.difficulty || ''),
      difficultyLabel: String(body.difficultyLabel || ''),
      questions,
      playerQuestions: {},
      currentIndex: 0,
      questionStartedAt: null,
      roundResolvedAt: null,
      updatedAt: nowMs,
      players: [
        {
          id: playerId,
          name: hostName,
          isHost: true,
          score: 0,
          correctCount: 0,
          answered: 0,
          submissions: {},
          left: false,
          lastSeen: nowMs,
        },
      ],
    };

    this.saveRoom(room);
    return {
      ok: true,
      status: 200,
      data: {
        code,
        playerId,
        room: serializeRoom(room, { includeQuestions: true, playerId }),
      },
    };
  }

  async joinRoom(body) {
    const nowMs = Date.now();
    const room = this.getActiveRoom(nowMs);
    const name = String(body.name || '').trim().slice(0, 24);
    const expectedMode = String(body.expectedMode || '');

    if (!name) {
      return { ok: false, status: 400, error: 'Please enter your name.' };
    }
    if (!room || room.status === 'closed') {
      return { ok: false, status: 404, error: 'No active room found for that code.' };
    }
    if (expectedMode && room.mode !== expectedMode) {
      const label = room.mode === 'group' ? 'Group' : '1 vs 1';
      return { ok: false, status: 409, error: `Code ${room.code} is for a ${label} room.` };
    }
    if (room.status !== 'lobby') {
      return { ok: false, status: 409, error: 'This sprint has already started.' };
    }
    if (competingPlayers(room).length >= room.maxPlayers) {
      return {
        ok: false,
        status: 409,
        error: `Room ${room.code} is full (${room.maxPlayers}/${room.maxPlayers} players).`,
      };
    }

    const existingNames = new Set(competingPlayers(room).map((p) => p.name.toLowerCase()));
    let finalName = name;
    let suffix = 2;
    while (existingNames.has(finalName.toLowerCase())) {
      finalName = `${name.slice(0, 20)} (${suffix})`;
      suffix += 1;
    }

    const playerId = randomPlayerId();
    room.players.push({
      id: playerId,
      name: finalName,
      isHost: false,
      score: 0,
      correctCount: 0,
      answered: 0,
      submissions: {},
      left: false,
      lastSeen: nowMs,
    });
    room.updatedAt = nowMs;
    this.saveRoom(room);

    return {
      ok: true,
      status: 200,
      data: {
        code: room.code,
        playerId,
        room: serializeRoom(room, { includeQuestions: true, playerId }),
      },
    };
  }

  async getRoom(playerId, knownVersion) {
    const nowMs = Date.now();
    const room = this.getActiveRoom(nowMs);
    if (!room) {
      return { ok: false, status: 404, error: 'Room not found.' };
    }

    const player = room.players.find((p) => p.id === playerId);
    if (player) player.lastSeen = nowMs;
    room.updatedAt = nowMs;
    advanceRoomIfReady(room, nowMs);
    this.saveRoom(room);

    const includeQuestions = Number(knownVersion) !== room.gameVersion;
    return {
      ok: true,
      status: 200,
      data: {
        room: serializeRoom(room, { includeQuestions, playerId }),
      },
    };
  }

  async setHostMode(body) {
    const nowMs = Date.now();
    const room = this.getActiveRoom(nowMs);
    if (!room) return { ok: false, status: 404, error: 'Room not found.' };

    const playerId = String(body.playerId || '');
    const requestedHostPlays = body.hostPlays !== undefined ? Boolean(body.hostPlays) : true;
    const caller = room.players.find((p) => p.id === playerId);

    if (!caller || !caller.isHost) {
      return { ok: false, status: 403, error: 'Only the host can change host mode.' };
    }
    if (room.mode !== 'group') {
      return { ok: false, status: 409, error: 'Host-only leaderboard mode is only available in Group sprints.' };
    }
    if (room.status !== 'lobby') {
      return { ok: false, status: 409, error: 'Cannot change host mode after the sprint has started.' };
    }
    if (requestedHostPlays && !room.hostPlays && competingPlayers(room).length >= room.maxPlayers) {
      return { ok: false, status: 409, error: 'Room already has 30 players — keep Live Leaderboard Only or remove a player.' };
    }

    room.hostPlays = requestedHostPlays;
    room.updatedAt = nowMs;
    this.saveRoom(room);

    return {
      ok: true,
      status: 200,
      data: { room: serializeRoom(room, { playerId }) },
    };
  }

  async startRoom(body) {
    const nowMs = Date.now();
    const room = this.getActiveRoom(nowMs);
    if (!room) return { ok: false, status: 404, error: 'Room not found.' };

    const playerId = String(body.playerId || '');
    const caller = room.players.find((p) => p.id === playerId);
    if (!caller || !caller.isHost) {
      return { ok: false, status: 403, error: 'Only the host can start the sprint.' };
    }

    if (room.mode === 'group' && body.hostPlays !== undefined) {
      const desiredHostPlays = Boolean(body.hostPlays);
      if (!(desiredHostPlays && !room.hostPlays && competingPlayers(room).length >= room.maxPlayers)) {
        room.hostPlays = desiredHostPlays;
      }
    }

    const minPlayers = room.mode === 'group' && !room.hostPlays ? 1 : 2;
    if (competingPlayers(room).length < minPlayers) {
      return { ok: false, status: 409, error: 'Wait for at least 1 player to join before starting.' };
    }

    const newPlayerQuestions = body.playerQuestions;
    const newQuestions = body.questions;
    if (newPlayerQuestions && typeof newPlayerQuestions === 'object' && Object.keys(newPlayerQuestions).length > 0) {
      room.playerQuestions = newPlayerQuestions;
      room.gameVersion += 1;
    } else if (Array.isArray(newQuestions) && newQuestions.length > 0) {
      room.questions = newQuestions;
      room.playerQuestions = {};
      room.gameVersion += 1;
    } else if (room.status === 'finished') {
      room.gameVersion += 1;
    }

    room.players = room.players.filter((p) => !p.left);
    room.players.forEach((p) => {
      p.score = 0;
      p.correctCount = 0;
      p.answered = 0;
      p.submissions = {};
      p.lastSeen = nowMs;
    });
    room.status = 'playing';
    room.currentIndex = 0;
    room.questionStartedAt = nowMs;
    room.roundResolvedAt = null;
    room.updatedAt = nowMs;
    this.saveRoom(room);

    return {
      ok: true,
      status: 200,
      data: { room: serializeRoom(room, { includeQuestions: true, playerId }) },
    };
  }

  async submitAnswer(body) {
    const nowMs = Date.now();
    const room = this.getActiveRoom(nowMs);
    if (!room) return { ok: false, status: 404, error: 'Room not found.' };

    const playerId = String(body.playerId || '');
    const qIdx = Number(body.questionIndex);
    const points = Math.max(0, Math.floor(Number(body.points) || 0));
    const isCorrect = Boolean(body.isCorrect);

    const player = room.players.find((p) => p.id === playerId);
    if (!player) return { ok: false, status: 404, error: 'Player not found.' };
    if (room.status !== 'playing') {
      return { ok: true, status: 200, data: { room: serializeRoom(room, { playerId }) } };
    }

    if (qIdx === room.currentIndex && !Object.prototype.hasOwnProperty.call(player.submissions, qIdx)) {
      player.submissions[qIdx] = { points, isCorrect };
      player.score += points;
      player.answered += 1;
      if (isCorrect) player.correctCount += 1;
      player.lastSeen = nowMs;
      room.updatedAt = nowMs;
      checkRoundCompletion(room, nowMs);
      advanceRoomIfReady(room, nowMs);
      this.saveRoom(room);
    }

    return {
      ok: true,
      status: 200,
      data: { room: serializeRoom(room, { playerId }) },
    };
  }

  async forceAdvance(body) {
    const nowMs = Date.now();
    const room = this.getActiveRoom(nowMs);
    if (!room) return { ok: false, status: 404, error: 'Room not found.' };

    const playerId = String(body.playerId || '');
    const caller = room.players.find((p) => p.id === playerId);
    if (!caller || !caller.isHost) {
      return { ok: false, status: 403, error: 'Only the host can force advance.' };
    }

    if (room.status === 'playing') {
      const qIdx = room.currentIndex;
      competingPlayers(room).forEach((p) => {
        if (!Object.prototype.hasOwnProperty.call(p.submissions, qIdx)) {
          p.submissions[qIdx] = { points: 0, isCorrect: false };
          p.answered += 1;
        }
      });
      room.roundResolvedAt = nowMs - ROUND_ADVANCE_DELAY_MS;
      advanceRoomIfReady(room, nowMs);
      room.updatedAt = nowMs;
      this.saveRoom(room);
    }

    return {
      ok: true,
      status: 200,
      data: { room: serializeRoom(room, { playerId }) },
    };
  }

  async leaveRoom(body) {
    const nowMs = Date.now();
    const room = this.getActiveRoom(nowMs);
    if (!room) return { ok: true, status: 200, data: { ok: true } };

    const playerId = String(body.playerId || '');
    const player = room.players.find((p) => p.id === playerId);
    if (player) {
      if (player.isHost && room.status === 'lobby') {
        room.status = 'closed';
      } else if (room.status === 'lobby') {
        room.players = room.players.filter((p) => p.id !== playerId);
      } else {
        player.left = true;
        checkRoundCompletion(room, nowMs);
        advanceRoomIfReady(room, nowMs);
      }
      room.updatedAt = nowMs;
      this.saveRoom(room);
    }

    return { ok: true, status: 200, data: { ok: true } };
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;

    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        },
      });
    }

    if (pathname.startsWith('/api/')) {
      let body = {};
      if (request.method === 'POST') {
        try {
          const text = await request.text();
          body = text ? JSON.parse(text) : {};
        } catch {
          return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
        }
      }

      if (request.method === 'POST' && pathname === '/api/rooms') {
        for (let attempt = 0; attempt < 5; attempt++) {
          const code = generateRoomCode();
          const stub = env.ROOMS_DO.getByName(code);
          const res = await stub.createRoom(code, body);
          if (res.ok) return jsonResponse(res.data, 200);
          if (res.status !== 409) return jsonResponse({ error: res.error }, res.status);
        }
        return jsonResponse({ error: 'Could not allocate room code.' }, 503);
      }

      const match = pathname.match(/^\/api\/rooms\/([A-Za-z0-9]+)(?:\/(join|host-mode|start|answer|advance|leave))?$/);
      if (!match) {
        return jsonResponse({ error: 'Unknown API endpoint.' }, 404);
      }

      const code = match[1].toUpperCase();
      const action = match[2] || '';
      const stub = env.ROOMS_DO.getByName(code);

      let res;
      if (request.method === 'GET' && !action) {
        const playerId = url.searchParams.get('playerId') || '';
        const version = Number(url.searchParams.get('version') || 0);
        res = await stub.getRoom(playerId, version);
      } else if (request.method === 'POST' && action === 'join') {
        res = await stub.joinRoom(body);
      } else if (request.method === 'POST' && action === 'host-mode') {
        res = await stub.setHostMode(body);
      } else if (request.method === 'POST' && action === 'start') {
        res = await stub.startRoom(body);
      } else if (request.method === 'POST' && action === 'answer') {
        res = await stub.submitAnswer(body);
      } else if (request.method === 'POST' && action === 'advance') {
        res = await stub.forceAdvance(body);
      } else if (request.method === 'POST' && action === 'leave') {
        res = await stub.leaveRoom(body);
      } else {
        return jsonResponse({ error: 'Unknown API endpoint.' }, 404);
      }

      return jsonResponse(res.ok ? res.data : { error: res.error }, res.status);
    }

    return env.ASSETS.fetch(request);
  },
};
