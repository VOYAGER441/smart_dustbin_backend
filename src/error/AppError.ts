import { HttpStatusCodes } from "@/utils/http";

type AppErrorStatus = "fail" | "error";

interface AppErrorOptions {
  code?: string;
  details?: unknown;
  cause?: unknown;
  isOperational?: boolean;
}

export class AppError extends Error {
  statusCode: number;
  status: AppErrorStatus;
  isOperational: boolean;
  code: string;
  details?: unknown;

  constructor(message: string, statusCode: number, options: AppErrorOptions = {}) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.status = statusCode >= HttpStatusCodes.BAD_REQUEST && statusCode < HttpStatusCodes.INTERNAL_SERVER_ERROR ? "fail" : "error";
    this.isOperational = options.isOperational ?? true;
    this.code = options.code ?? "APP_ERROR";
    this.details = options.details;

    if (options.cause !== undefined) {
      (this as Error & { cause?: unknown }).cause = options.cause;
    }

    Error.captureStackTrace(this, this.constructor);
  }

  static fromUnknown(error: unknown, fallbackMessage = "Something went very wrong!"): AppError {
    if (error instanceof AppError) {
      return error;
    }

    if (error instanceof Error) {
      return new AppError(error.message || fallbackMessage, HttpStatusCodes.INTERNAL_SERVER_ERROR, {
        code: "UNHANDLED_ERROR",
        cause: error,
        isOperational: false,
      });
    }

    return new AppError(fallbackMessage, HttpStatusCodes.INTERNAL_SERVER_ERROR, {
      code: "UNHANDLED_ERROR",
      details: error,
      isOperational: false,
    });
  }
}
