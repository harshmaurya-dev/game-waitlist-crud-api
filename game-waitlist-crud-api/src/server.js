import app from './app.js';

const port = Number(process.env.PORT) || 3000;
const analyticsMessage = '[Analytics] User interacted with Game Waitlist CRUD API with Route Parameters';

const server = app.listen(port, '0.0.0.0', () => {
  console.log(`Game Waitlist API running at http://localhost:${port}`);
  console.log(analyticsMessage);
});

const shutdown = (signal) => {
  console.log(`${signal} received. Closing HTTP server.`);
  server.close(() => process.exit(0));
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
