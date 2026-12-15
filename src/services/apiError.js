export class ApiError extends Error {
  constructor({ message, status, code, traceId, errors, cause }) {
    super(message, { cause });
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.traceId = traceId;
    this.errors = errors;
    this.response = cause?.response;
  }
}

export function normalizeApiError(error) {
  if (error instanceof ApiError) {
    return error;
  }

  const response = error?.response;
  const body = response?.data;
  const errors = Array.isArray(body?.errors)
    ? body.errors.filter((entry) => typeof entry?.field === "string"
      && typeof entry?.code === "string" && typeof entry?.message === "string")
    : [];

  return new ApiError({
    message: body?.detail || (response ? "The request could not be completed." :
      "Could not complete the request. Please try again."),
    status: response?.status,
    code: body?.code,
    traceId: body?.traceId || response?.headers?.["x-trace-id"],
    errors,
    cause: error,
  });
}
