// src/routes/index.js
import { Router } from 'express';
import { sequelize } from '../config/database.js';

const router = Router();

router.get('/health', async (_req, res) => {
  try {
    await sequelize.authenticate();
    res.status(200).json({
      status: 'ok',
      database: 'connected',
      uptime: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  } catch {
    res.status(503).json({
      status: 'error',
      database: 'disconnected',
      timestamp: new Date().toISOString(),
    });
  }
});

// Aquí montarás tus futuros recursos:
// router.use('/api/v1/tours', toursRouter);

export default router;