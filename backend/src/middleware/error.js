export function notFound(req, res, next) {
  const error = new Error(`Route introuvable: ${req.originalUrl}`);
  res.status(404);
  next(error);
}

export function errorHandler(err, _req, res, _next) {
  if (err.name === 'ZodError') {
    return res.status(400).json({
      message: err.errors?.[0]?.message || 'Données invalides',
      errors: err.errors
    });
  }

  const status = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(status).json({
    message: err.message || 'Erreur serveur',
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack
  });
}
