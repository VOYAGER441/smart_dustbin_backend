import { Response } from "express";
import { AppError } from "./AppError";

export const errorHandler = (error: unknown, res: Response) => {
  const appError = AppError.fromUnknown(error);

  return res.status(appError.statusCode).json({
    success: false,
    status: appError.status,
    error: {
      code: appError.code,
      message: appError.message,
      statusCode: appError.statusCode,
      ...(appError.details !== undefined ? { details: appError.details } : {}),
    },
  });
};
