import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import gameRoutes from './routes/gameRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(currentDir, '../public');

const app = express();

app.disable('x-powered-by');
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'same-origin' }
}));
app.use(express.json({ limit: '50kb' }));
app.use(express.urlencoded({ extended: false, limit: '50kb' }));

app.get('/api/health', (req, res) => {
  void req;
  return res.status(200).json({
  success: true,
  message: 'Game Waitlist API is healthy.',
  data: {
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString()
  }
  });
});

app.use('/api/games', gameRoutes);
app.use(express.static(publicDir));
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
