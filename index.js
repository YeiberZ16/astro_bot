const http = require('http');
require('dotenv').config();
const { createAssistant } = require('./assistant');

const PORT = parseInt(process.env.PORT) || 3000;
const assistantHandler = createAssistant();

const server = http.createServer(async (req, res) => {
  try {
    const handled = await assistantHandler(req, res);
    if (handled) return;
  } catch (err) {
    console.error('[HTTP] Error en asistente:', err.message);
  }
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not Found' }));
});

server.on('error', (err) => {
  console.error('[HTTP] Error en servidor:', err.message);
});

server.listen(PORT, () => {
  console.log(`[Asistente] Astro Assistant listo en http://localhost:${PORT}`);
  console.log(`[Asistente] Chat: POST http://localhost:${PORT}/api/chat`);
  console.log(`[Asistente] Salud: GET http://localhost:${PORT}/health`);
});

function gracefulShutdown() {
  console.log('\n[Shutdown] Cerrando asistente...');
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 5000);
}

process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);

process.on('uncaughtException', (err) => {
  console.error('[Fatal]', err.message || err);
});

process.on('unhandledRejection', (reason) => {
  console.error('[Rejection]', reason);
});
