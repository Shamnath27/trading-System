/**
 * Zod validation middleware factory
 * Validates req.body against provided Zod schema
 * @param {import('zod').ZodSchema} schema
 */
const validate = (schema) => (req, res, next) => {
  try {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const issues = result.error.issues || result.error.errors || [];
      const formattedErrors = issues.map((issue) => ({
        field: issue.path.join('.') || 'body',
        message: issue.message
      }));

      return res.status(400).json({
        success: false,
        message: 'Request validation failed',
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Request body validation failed',
          details: formattedErrors
        },
        errors: formattedErrors
      });
    }

    req.body = result.data;
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Validate req.query against a Zod schema
 * @param {import('zod').ZodSchema} schema
 */
const validateQuery = (schema) => (req, res, next) => {
  try {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      const issues = result.error.issues || result.error.errors || [];
      const formattedErrors = issues.map((issue) => ({
        field: issue.path.join('.') || 'query',
        message: issue.message
      }));

      return res.status(400).json({
        success: false,
        message: 'Query parameter validation failed',
        error: {
          code: 'QUERY_VALIDATION_ERROR',
          message: 'Query parameter validation failed',
          details: formattedErrors
        },
        errors: formattedErrors
      });
    }

    req.query = result.data;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  validate,
  validateBody: validate,
  validateQuery
};
