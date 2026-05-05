import { HttpStatusCodes } from "@/utils/http";
import { AppError } from "./AppError";

type AppErrorFactory = (message?: string, details?: unknown) => AppError;

const createAppError = (
  defaultMessage: string,
  statusCode: HttpStatusCodes,
  code: string
): AppErrorFactory => {
  return (message = defaultMessage, details?: unknown) =>
    new AppError(message, statusCode, {
      code,
      details,
    });
};

export const appErrors = {
  badRequest: createAppError("Bad request", HttpStatusCodes.BAD_REQUEST, "BAD_REQUEST"),
  unauthorized: createAppError("Unauthorized access", HttpStatusCodes.UNAUTHORIZED, "UNAUTHORIZED"),
  forbidden: createAppError(
    "Forbidden. You do not have access to this resource.",
    HttpStatusCodes.FORBIDDEN,
    "FORBIDDEN"
  ),
  notFound: createAppError("Resource not found", HttpStatusCodes.NOT_FOUND, "NOT_FOUND"),
  conflict: createAppError(
    "Conflict: Duplicate resource or conflict with the current state of the resource.",
    HttpStatusCodes.CONFLICT,
    "CONFLICT"
  ),
  internalServerError: createAppError(
    "Internal server error",
    HttpStatusCodes.INTERNAL_SERVER_ERROR,
    "INTERNAL_SERVER_ERROR"
  ),
  serviceUnavailable: createAppError(
    "Service temporarily unavailable",
    HttpStatusCodes.SERVICE_UNAVAILABLE,
    "SERVICE_UNAVAILABLE"
  ),
};
