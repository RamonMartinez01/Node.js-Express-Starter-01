// src/server.js
import app from './app.js';
import { env } from './config/env.js';
import { connectDatabase, closeDatabase } from './config/database.js';

let server;
let isShuttingDown = false;

const shutdown = async (signal) => {
  if (isShuttingDown) return;
  isShuttingDown = true;

  console.log(`\n🛑 Señal ${signal} recibida. Iniciando apagado limpio...`);

  // Seguro de emergencia: si algo queda colgado tras 10s, forzamos la salida
  const forceExitTimer = setTimeout(() => {
    console.error('⏱️ Tiempo de apagado agotado. Forzando cierre.');
    process.exit(1);
  }, 10000);
  forceExitTimer.unref();

  try {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      });
      console.log('🌐 Servidor HTTP cerrado.');
    }

    await closeDatabase();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error durante el apagado:', error);
    process.exit(1);
  }
};

const startServer = async () => {
  try {
    await connectDatabase();

    server = app.listen(env.port, () => {
      console.log(`🚀 Servidor corriendo en http://localhost:${env.port} [${env.nodeEnv}]`);
    });
  } catch (error) {
    console.error('❌ Error fatal al iniciar el servidor:', error.message);
    process.exit(1);
  }
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

startServer();