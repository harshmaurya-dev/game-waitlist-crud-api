import { sanitizeGameInput } from '../utils/sanitize.js';

const allowedStatuses = new Set(['waiting', 'notified', 'seated']);

export const validateRouteId = (req, res, next) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({
      success: false,
      message: 'Invalid route parameter.',
      errors: [{ field: 'id', message: 'ID must be a positive integer.' }]
    });
  }

  req.gameId = id;
  return next();
};

export const validateGamePayload = (req, res, next) => {
  const sanitized = sanitizeGameInput(req.body);
  const errors = [];

  if (sanitized.playerName.length < 2 || sanitized.playerName.length > 60) {
    errors.push({
      field: 'playerName',
      message: 'Player name must contain 2 to 60 characters.'
    });
  }

  if (sanitized.gameTitle.length < 2 || sanitized.gameTitle.length > 80) {
    errors.push({
      field: 'gameTitle',
      message: 'Game title must contain 2 to 80 characters.'
    });
  }

  if (!Number.isInteger(sanitized.partySize) || sanitized.partySize < 1 || sanitized.partySize > 20) {
    errors.push({
      field: 'partySize',
      message: 'Party size must be a whole number between 1 and 20.'
    });
  }

  if (!allowedStatuses.has(sanitized.status)) {
    errors.push({
      field: 'status',
      message: 'Status must be waiting, notified, or seated.'
    });
  }

  if (sanitized.notes.length > 240) {
    errors.push({
      field: 'notes',
      message: 'Notes cannot exceed 240 characters.'
    });
  }

  if (errors.length > 0) {
    return res.status(422).json({
      success: false,
      message: 'Validation failed. Correct the highlighted fields.',
      errors
    });
  }

  req.validatedGame = sanitized;
  return next();
};
