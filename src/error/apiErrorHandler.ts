import { NextFunction, Request, RequestHandler, Response } from "express";

type ControllerMethod<TContext = unknown> = (
  this: TContext,
  req: Request,
  res: Response,
  next: NextFunction
) => unknown | Promise<unknown>;

export const apiErrorHandler = <TContext = unknown>(
  controllerMethod: ControllerMethod<TContext>,
  context?: TContext
): RequestHandler => {
  const handler = context ? controllerMethod.bind(context) : controllerMethod;

  return async (req, res, next) => {
    try {
      await Promise.resolve(handler(req, res, next));
    } catch (error) {
      next(error);
    }
  };
};
