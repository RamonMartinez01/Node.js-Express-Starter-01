// src/app.js
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import router from './routes/index.js';
import ApiError from './utils/apiError.js';
import { errorConverter, errorHandler } from './middleware/error.middleware.js';

const app = express();

// Seguridad y parseo de body
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rutas principales
app.use('/', router);

// Manejo de rutas no encontradas (404) - Compatible con Express 5
app.use((req, _res, next) => {
  next(new ApiError(404, `Ruta no encontrada: ${req.method} ${req.originalUrl}`));
});

// Pipeline centralizado de errores (el orden es estricto)
app.use(errorConverter);
app.use(errorHandler);

export default app;