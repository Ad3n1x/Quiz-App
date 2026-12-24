import { router, json, error, db } from '@appdeploy/sdk';
import {
  notifySubscribers,
  realtimeSubscriptionRoutes,
} from './realtime-subscribers';

type Question = {
  text: string;
  options: string[];
  answer: number;
  seconds: number;
  explanation: string;
};
type Player = {
  id: string;
  room_id: string;
  name: string;
  avatar?: string;
  score: number;
  joined_at: number;
  last_answer?: number;
  last_correct?: boolean;
  answered?: boolean;
};
type Room = {
  id: string;
  code: string;
  host_name: string;
  host_key?: string;
  status: 'lobby' | 'question' | 'results' | 'finished';
  current_index: number;
  questions: Question[];
  players: Player[];
  answers: Record<string, number>;
  question_started_at: number;
  created_at: number;
  last_question_correct?: number;
};

const sanitizeRoom = (r: Room, { isHost = false } = {}) => {
  const isRevealed = r.status === 'results' || r.status === 'finished';
  const out: Record<string, unknown> = {
    id: r.id,
    code: r.code,
    host_name: r.host_name,
    status: r.status,
    current_index: r.current_index,
    questions: r.questions.map((q, i) =>
      isRevealed && i === r.current_index
        ? { text: q.text, options: q.options, answer: q.answer, seconds: q.seconds, explanation: q.explanation || '' }
        : { text: q.text, options: q.options, seconds: q.seconds }
    ),
    total_questions: r.questions.length,
    players: r.players,
    answers_count: Object.keys(r.answers || {}).length,
    answered_ids: Object.keys(r.answers || {}),
    question_started_at: r.question_started_at,
    created_at: r.created_at,
    last_question_correct: isRevealed ? r.last_question_correct : undefined,
  };
  if (isHost && r.host_key) out.host_key = r.host_key;
  return out;
};

const roomById = async (id: string): Promise<Room | null> => {
  const [r] = await db.get<Room>('qz_rooms', [id]);
  return r ? { ...r, id } : null;
};

const publicRoom = (r: Room, opts?: { isHost?: boolean }) => sanitizeRoom(r, opts);

const persistRoom = async (r: Room) => {
  const [ok] = await db.update('qz_rooms', [
    { id: r.id, record: r as unknown as Record<string, unknown> },
  ]);
  if (!ok) throw new Error('Could not save room state.');
  await notifySubscribers('room', r.id, publicRoom(r, { isHost: false }));
};

const roomResponse = (r: Room, opts?: { isHost?: boolean }) =>
  json({ room: publicRoom(r, opts) });

const codeFor = () => String(Math.floor(100000 + Math.random() * 900000));
const cleanName = (n: unknown) =>
  typeof n === 'string' ? n.trim().slice(0, 24) : '';
const cleanAvatar = (n: unknown) =>
  typeof n === 'string' && n.trim() ? n.trim().slice(0, 4) : '⚡';
const makeHostKey = () =>
  'hk_' + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
const isAuthorizedHost = (r: Room, body: any) => {
  if (!body) return false;
  if (r.host_key && typeof body.host_key === 'string' && body.host_key === r.host_key)
    return true;
  if (!r.host_key && cleanName(body.host_name) === r.host_name) return true;
  return false;
};

const routes = {
  'GET /api/rooms/:id': [
    async ({ params, query }: any) => {
      const r = await roomById(params.id);
      const hostKey = typeof query?.host_key === 'string' ? query.host_key : '';
      const isHost = !!(r && hostKey && r.host_key && hostKey === r.host_key);
      return r ? roomResponse(r, { isHost }) : error('Room not found.', 404);
    },
  ],
  'POST /api/rooms': [
    async ({ body }: any) => {
      const input = body as { host_name?: unknown; questions?: Question[] };
      const host = cleanName(input?.host_name);
      const questions = Array.isArray(input?.questions)
        ? input.questions.slice(0, 25)
        : [];
      if (!host || questions.length < 1)
        return error('Add a host name and at least one question.', 400);
      for (const q of questions) {
        if (
          !q ||
          typeof q.text !== 'string' ||
          !q.text.trim() ||
          !Array.isArray(q.options) ||
          q.options.length !== 4 ||
          q.options.some(o => typeof o !== 'string' || !o.trim()) ||
          !Number.isInteger(q.answer) ||
          q.answer < 0 ||
          q.answer > 3
        )
          return error(
            'Each question needs a prompt, four options and one correct answer.',
            400
          );
        q.text = q.text.trim().slice(0, 240);
        q.options = q.options.map(o => o.trim().slice(0, 120));
        q.seconds = Math.min(60, Math.max(5, Number(q.seconds) || 15));
        q.explanation = String(q.explanation || '').slice(0, 500);
      }
      let code = codeFor();
      for (let attempt = 0; attempt < 8; attempt++) {
        const existing = await db.list<Room>('qz_rooms', { limit: 500 });
        if (!existing.items.some(x => x.code === code && x.status !== 'finished'))
          break;
        code = codeFor();
      }
      const record = {
        code,
        host_name: host,
        host_key: makeHostKey(),
        status: 'lobby' as const,
        current_index: 0,
        questions,
        players: [],
        answers: {},
        question_started_at: 0,
        created_at: Date.now(),
      };
      const [id] = await db.add('qz_rooms', [record]);
      if (!id) return error('Could not create room. Please try again.', 500);
      return roomResponse({ ...record, id }, { isHost: true });
    },
  ],
  'POST /api/rooms/join': [
    async ({ body }: any) => {
      const input = body as { code?: unknown; name?: unknown; avatar?: unknown };
      const code = String(input?.code || '').trim();
      const name = cleanName(input?.name);
      const avatar = cleanAvatar(input?.avatar);
      if (!/^\d{6}$/.test(code) || !name)
        return error('Enter a valid PIN and player name.', 400);
      const found = await db.list<Room>('qz_rooms', { limit: 500 });
      const r = found.items.find(x => x.code === code && x.status === 'lobby');
      if (!r)
        return error(
          'That PIN is invalid or the game has already started.',
          404
        );
      if (r.players.some(p => p.name.toLowerCase() === name.toLowerCase()))
        return error('That name is already taken in this room.', 409);
      const playerId = 'p_' + Math.random().toString(36).slice(2, 12);
      const player: Player = {
        id: playerId,
        room_id: r.id,
        name,
        avatar,
        score: 0,
        joined_at: Date.now(),
      };
      const updated = { ...r, players: [...r.players, player] };
      await persistRoom(updated);
      return json({ room: publicRoom(updated, { isHost: false }), player });
    },
  ],
  'POST /api/rooms/:id/start': [
    async ({ params, body }: any) => {
      const r = await roomById(params.id);
      if (!r) return error('Room not found.', 404);
      if (!isAuthorizedHost(r, body))
        return error('Only the host can start this game.', 403);
      if (r.status !== 'lobby')
        return error('This game has already started.', 409);
      if (!r.players.length)
        return error('At least one player must join first.', 400);
      const updated: Room = {
        ...r,
        status: 'question',
        current_index: 0,
        answers: {},
        question_started_at: Date.now(),
      };
      await persistRoom(updated);
      return roomResponse(updated, { isHost: true });
    },
  ],
  'POST /api/rooms/:id/answer': [
    async ({ params, body }: any) => {
      const r = await roomById(params.id);
      if (!r) return error('Room not found.', 404);
      const playerId = String(body?.player_id || '');
      const answer = Number(body?.answer);
      const player = r.players.find(p => p.id === playerId);
      const q = r.questions[r.current_index];
      if (!player || !Number.isInteger(answer) || answer < 0 || answer > 3)
        return error('Invalid player or answer.', 400);
      if (r.status !== 'question' || !q)
        return error('This question is not accepting answers.', 409);
      if (Date.now() > r.question_started_at + q.seconds * 1000)
        return error('Time is up.', 409);
      if (r.answers[playerId] !== undefined)
        return error('Your answer is already locked.', 409);
      const correct = answer === q.answer;
      const elapsed = Date.now() - r.question_started_at;
      const speedBonus = correct
        ? Math.max(0, Math.round((1 - elapsed / (q.seconds * 1000)) * 500))
        : 0;
      const clutchMultiplier = r.current_index === r.questions.length - 1 ? 2 : 1;
      const updated: Room = {
        ...r,
        answers: { ...r.answers, [playerId]: answer },
        players: r.players.map(p =>
          p.id === playerId
            ? {
                ...p,
                score: p.score + (correct ? (1000 + speedBonus) * clutchMultiplier : 0),
                last_answer: answer,
                last_correct: correct,
                answered: true,
              }
            : p
        ),
      };
      await persistRoom(updated);
      return roomResponse(updated, { isHost: false });
    },
  ],
  'POST /api/rooms/:id/advance': [
    async ({ params, body }: any) => {
      const r = await roomById(params.id);
      if (!r) return error('Room not found.', 404);
      if (!isAuthorizedHost(r, body))
        return error('Only the host can advance the game.', 403);
      if (r.status === 'lobby' || r.status === 'finished')
        return error('The game cannot advance from this state.', 409);
      if (r.status === 'question') {
        const updated: Room = {
          ...r,
          status: 'results',
          last_question_correct: r.questions[r.current_index].answer,
        };
        await persistRoom(updated);
        return roomResponse(updated, { isHost: true });
      }
      if (r.current_index >= r.questions.length - 1) {
        const updated: Room = { ...r, status: 'finished' };
        await persistRoom(updated);
        return roomResponse(updated, { isHost: true });
      }
      const updated: Room = {
        ...r,
        status: 'question',
        current_index: r.current_index + 1,
        answers: {},
        question_started_at: Date.now(),
        players: r.players.map(p => ({
          ...p,
          answered: false,
          last_answer: undefined,
          last_correct: undefined,
        })),
      };
      await persistRoom(updated);
      return roomResponse(updated, { isHost: true });
    },
  ],
  ...realtimeSubscriptionRoutes,
};

export const handler = router({
  'GET /api/_healthcheck': [async () => json({ message: 'Success', status: 'ok' })],
  ...routes,
});
