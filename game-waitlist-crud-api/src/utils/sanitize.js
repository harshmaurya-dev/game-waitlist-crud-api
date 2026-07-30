import sanitizeHtml from 'sanitize-html';

const cleanText = (value) => sanitizeHtml(String(value ?? ''), {
  allowedTags: [],
  allowedAttributes: {}
}).trim();

export const sanitizeGameInput = (input = {}) => ({
  playerName: cleanText(input.playerName),
  gameTitle: cleanText(input.gameTitle),
  partySize: Number(input.partySize),
  status: cleanText(input.status).toLowerCase(),
  notes: cleanText(input.notes)
});

export const sanitizeSearchTerm = (value) => cleanText(value).slice(0, 100);
