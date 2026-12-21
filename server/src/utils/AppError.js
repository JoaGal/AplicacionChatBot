// Error esperado con su código HTTP. El errorHandler lo convierte en respuesta.
class AppError extends Error {
  constructor(message, statusCode = 400, options) {
    super(message, options);
    this.name = "AppError";
    this.statusCode = statusCode;
  }
}

export default AppError;
