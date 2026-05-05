import { ErrorRequestHandler } from "express";
import axios from "axios";
import { AppError } from "./AppError";
import { HttpStatusCodes } from "@/utils/http";
import { Log } from "@/utils/logger";

interface JoiLikeErrorDetail {
  message: string;
  path?: Array<string | number>;
  type?: string;
}

interface JoiLikeError {
  isJoi: boolean;
  details?: JoiLikeErrorDetail[];
  message?: string;
}

interface BodyParserSyntaxError extends SyntaxError {
  status?: number;
  body?: unknown;
}

const isJoiLikeError = (error: unknown): error is JoiLikeError => {
  if (typeof error !== "object" || error === null) {
    return false;
  }

  return (error as JoiLikeError).isJoi === true;
};

const isBodyParserSyntaxError = (error: unknown): error is BodyParserSyntaxError => {
  if (!(error instanceof SyntaxError)) {
    return false;
  }

  const err = error as BodyParserSyntaxError;
  return err.status === HttpStatusCodes.BAD_REQUEST && "body" in err;
};

const normalizeError = (error: unknown): AppError => {
  if (error instanceof AppError) {
    return error;
  }

  if (isJoiLikeError(error)) {
    return new AppError(error.message || "Validation failed", HttpStatusCodes.BAD_REQUEST, {
      code: "VALIDATION_ERROR",
      details: error.details?.map((detail) => ({
        message: detail.message,
        path: detail.path,
        type: detail.type,
      })),
    });
  }

  if (isBodyParserSyntaxError(error)) {
    return new AppError("Invalid JSON request body", HttpStatusCodes.BAD_REQUEST, {
      code: "INVALID_JSON_BODY",
    });
  }

  if (axios.isAxiosError(error)) {
    const statusCode = error.response?.status ?? HttpStatusCodes.BAD_GATEWAY;
    const responseData = error.response?.data;
    const messageFromResponse =
      responseData && typeof responseData === "object" && "message" in responseData
        ? String((responseData as { message?: unknown }).message ?? "")
        : "";

    return new AppError(
      messageFromResponse || error.message || "Upstream API request failed",
      statusCode,
      {
        code: "UPSTREAM_API_ERROR",
        details: {
          method: error.config?.method?.toUpperCase(),
          url: error.config?.url,
          upstreamStatusCode: error.response?.status,
        },
      }
    );
  }

  return AppError.fromUnknown(error);
};

export const globalErrorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  const error = normalizeError(err);

  if (!error.isOperational || error.statusCode >= HttpStatusCodes.INTERNAL_SERVER_ERROR) {
    Log.error("GlobalErrorHandler:::unhandled error", {
      method: req.method,
      path: req.originalUrl,
      errorMessage: error.message,
      statusCode: error.statusCode,
      code: error.code,
      stack: error.stack,
      cause: (error as Error & { cause?: unknown }).cause,
    });
  } else {
    Log.warn("GlobalErrorHandler:::operational error", {
      method: req.method,
      path: req.originalUrl,
      errorMessage: error.message,
      statusCode: error.statusCode,
      code: error.code,
    });
  }

  const payload: {
    success: boolean;
    status: "fail" | "error";
    error: {
      code: string;
      message: string;
      statusCode: number;
      details?: unknown;
      stack?: string;
    };
  } = {
    success: false,
    status: error.status,
    error: {
      code: error.code,
      message: error.message,
      statusCode: error.statusCode,
    },
  };

  if (error.details !== undefined) {
    payload.error.details = error.details;
  }

  if (process.env.NODE_ENV !== "production" && error.stack) {
    payload.error.stack = error.stack;
  }

  res.status(error.statusCode).json(payload);
};
