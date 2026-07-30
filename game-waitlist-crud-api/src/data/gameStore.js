import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const defaultDataFile = path.resolve(currentDir, '../../data/games.json');

const seedGames = [
  {
    id: 1,
    playerName: 'Aarav Sharma',
    gameTitle: 'Neon Kart Arena',
    partySize: 2,
    status: 'waiting',
    notes: 'Prefers adjacent stations.',
    createdAt: '2026-07-30T10:00:00.000Z',
    updatedAt: '2026-07-30T10:00:00.000Z'
  },
  {
    id: 2,
    playerName: 'Meera Singh',
    gameTitle: 'Galaxy Quest VR',
    partySize: 4,
    status: 'notified',
    notes: 'Contacted at the front desk.',
    createdAt: '2026-07-30T10:05:00.000Z',
    updatedAt: '2026-07-30T10:12:00.000Z'
  },
  {
    id: 3,
    playerName: 'Kabir Verma',
    gameTitle: 'Strike Zone',
    partySize: 1,
    status: 'seated',
    notes: 'Station 08 assigned.',
    createdAt: '2026-07-30T10:10:00.000Z',
    updatedAt: '2026-07-30T10:18:00.000Z'
  }
];

let writeQueue = Promise.resolve();

const getDataFile = () => path.resolve(process.env.DATA_FILE || defaultDataFile);

const ensureDataFile = async () => {
  const dataFile = getDataFile();
  await mkdir(path.dirname(dataFile), { recursive: true });

  try {
    await readFile(dataFile, 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
    await writeFile(dataFile, JSON.stringify(seedGames, null, 2), 'utf8');
  }
};

const readGames = async () => {
  await ensureDataFile();
  const content = await readFile(getDataFile(), 'utf8');
  const parsed = JSON.parse(content);
  return Array.isArray(parsed) ? parsed : [];
};

const writeGames = async (games) => {
  const dataFile = getDataFile();
  const temporaryFile = `${dataFile}.tmp`;
  await writeFile(temporaryFile, JSON.stringify(games, null, 2), 'utf8');
  await rename(temporaryFile, dataFile);
};

const enqueueWrite = (operation) => {
  const result = writeQueue.then(operation, operation);
  writeQueue = result.catch(() => undefined);
  return result;
};

export const listGames = async (searchTerm = '') => {
  const games = await readGames();
  const normalizedSearch = searchTerm.toLowerCase();

  if (!normalizedSearch) {
    return games;
  }

  return games.filter((game) => [
    game.playerName,
    game.gameTitle,
    game.status,
    game.notes
  ].some((value) => String(value).toLowerCase().includes(normalizedSearch)));
};

export const findGameById = async (id) => {
  const games = await readGames();
  return games.find((game) => game.id === id) ?? null;
};

export const createGame = (payload) => enqueueWrite(async () => {
  const games = await readGames();
  const now = new Date().toISOString();
  const nextId = games.reduce((largest, game) => Math.max(largest, game.id), 0) + 1;
  const game = {
    id: nextId,
    ...payload,
    createdAt: now,
    updatedAt: now
  };

  games.push(game);
  await writeGames(games);
  return game;
});

export const updateGame = (id, payload) => enqueueWrite(async () => {
  const games = await readGames();
  const index = games.findIndex((game) => game.id === id);

  if (index === -1) {
    return null;
  }

  games[index] = {
    ...games[index],
    ...payload,
    id,
    updatedAt: new Date().toISOString()
  };

  await writeGames(games);
  return games[index];
});

export const deleteGame = (id) => enqueueWrite(async () => {
  const games = await readGames();
  const index = games.findIndex((game) => game.id === id);

  if (index === -1) {
    return null;
  }

  const [deletedGame] = games.splice(index, 1);
  await writeGames(games);
  return deletedGame;
});

export const resetGames = (games = seedGames) => enqueueWrite(async () => {
  await ensureDataFile();
  await writeGames(structuredClone(games));
});
