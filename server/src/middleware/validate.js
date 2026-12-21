/**
 * Valida partes del request con esquemas Zod y deja el resultado en `req.valid`.
 * Ej: validate({ params: repoParamsSchema, query: listQuerySchema })
 *
 * En Express 5 `req.query` es de solo lectura, por eso no se pisa.
 * Si algo es inválido, el ZodError llega al errorHandler y responde 400.
 */
export const validate = (schemas) => (req, res, next) => {
  req.valid = {};
  for (const [part, schema] of Object.entries(schemas)) {
    req.valid[part] = schema.parse(req[part]);
  }
  next();
};
