import type { NextFunction, Request, Response } from "express";

export function requestId(request: Request, response: Response, next: NextFunction) {
  response.setHeader("x-request-id", request.header("x-request-id") ?? crypto.randomUUID());
  next();
}
