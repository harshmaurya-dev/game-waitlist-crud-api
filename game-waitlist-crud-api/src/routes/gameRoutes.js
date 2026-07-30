import { Router } from 'express';
import {
  addGame,
  getGame,
  getGames,
  removeGame,
  replaceGame
} from '../controllers/gameController.js';
import { validateGamePayload, validateRouteId } from '../middleware/validation.js';

const router = Router();

router.get('/', getGames);
router.get('/:id', validateRouteId, getGame);
router.post('/', validateGamePayload, addGame);
router.put('/:id', validateRouteId, validateGamePayload, replaceGame);
router.delete('/:id', validateRouteId, removeGame);

export default router;
