import {
  createGame,
  deleteGame,
  findGameById,
  listGames,
  updateGame
} from '../data/gameStore.js';
import { sanitizeSearchTerm } from '../utils/sanitize.js';

export const getGames = async (req, res, next) => {
  try {
    const search = sanitizeSearchTerm(req.query.search);
    const games = await listGames(search);

    return res.status(200).json({
      success: true,
      message: games.length > 0 ? 'Games retrieved successfully.' : 'No data found.',
      data: games,
      meta: {
        count: games.length,
        search
      }
    });
  } catch (error) {
    return next(error);
  }
};

export const getGame = async (req, res, next) => {
  try {
    const game = await findGameById(req.gameId);

    if (!game) {
      return res.status(404).json({
        success: false,
        message: `No game waitlist entry found for ID ${req.gameId}.`,
        data: null
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Game retrieved successfully.',
      data: game
    });
  } catch (error) {
    return next(error);
  }
};

export const addGame = async (req, res, next) => {
  try {
    const game = await createGame(req.validatedGame);

    return res.status(201).json({
      success: true,
      message: 'Waitlist entry created successfully.',
      data: game
    });
  } catch (error) {
    return next(error);
  }
};

export const replaceGame = async (req, res, next) => {
  try {
    const game = await updateGame(req.gameId, req.validatedGame);

    if (!game) {
      return res.status(404).json({
        success: false,
        message: `No game waitlist entry found for ID ${req.gameId}.`,
        data: null
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Waitlist entry updated successfully.',
      data: game
    });
  } catch (error) {
    return next(error);
  }
};

export const removeGame = async (req, res, next) => {
  try {
    const game = await deleteGame(req.gameId);

    if (!game) {
      return res.status(404).json({
        success: false,
        message: `No game waitlist entry found for ID ${req.gameId}.`,
        data: null
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Waitlist entry deleted successfully.',
      data: game
    });
  } catch (error) {
    return next(error);
  }
};
