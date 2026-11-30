// src/middleware/error.middleware.js
import { env } from '../config/env.js';
import ApiError from '../utils/apiError.js';

export const errorConverter = (err, _req, _res, next) => {
  if (err instanceof ApiError) {
    return next(err);
  }

  // 1. Errores de validación de modelos Sequelize -> 400 Bad Request
  if (err.name === 'SequelizeValidationError') {
    const details = Object.fromEntries(
      err.errors.map((e) => [e.path, e.message])
    );
    return next(new ApiError(400, 'Error de validación en los datos enviados', true, details, err.stack));
  }

  // 2. Violación de índice único (ej. email duplicado) -> 409 Conflict
  if (err.name === 'SequelizeUniqueConstraintError') {
    const details = Object.fromEntries(
      err.errors.map((e) => [e.path, e.message])
    );
    return next(new ApiError(409, 'El recurso ya existe (valor duplicado)', true, details, err.stack));
  }

  // 3. Llave foránea inválida -> 400 Bad Request
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return next(
      new ApiError(400, 'Referencia inválida a un recurso relacionado', true, err.parent?.detail || null, err.stack)
    );
  }

  // 4. Error de consulta/tipo en DB (ej. UUID mal formado) -> 400 Bad Request
  if (err.name === 'SequelizeDatabaseError') {
    return next(new ApiError(400, 'Error en el formato de los datos para la base de datos', true, null, err.stack));
  }

  // 5. Cualquier otro error inesperado -> Bug (isOperational = false)
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Error interno del servidor';
  return next(new ApiError(statusCode, message, false, null, err.stack));
};

export const errorHandler = (err, req, res, _next) => {
  const isUnexpectedInProd = env.isProduction && !err.isOperational;

  const statusCode = isUnexpectedInProd ? 500 : err.statusCode || 500;
  const message = isUnexpectedInProd ? 'Error interno del servidor' : err.message;

  if (env.isDevelopment || !err.isOperational) {
    console.error('❌ Error:', {
      statusCode,
      message: err.message,
      isOperational: err.isOperational,
      method: req.method,
      path: req.originalUrl,
      stack: err.stack,
    });
  }

  res.status(statusCode).json({
    status: err.status || 'error',
    statusCode,
    message,
    ...(err.details && !isUnexpectedInProd && { details: err.details }),
    ...(env.isDevelopment && { stack: err.stack }),
  });
};