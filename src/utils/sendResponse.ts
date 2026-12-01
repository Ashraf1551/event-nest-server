import type { Response } from "express";

type TResponse<T> = {
  statusCode: number;
  success: boolean;
  message: string;
  data?: T;
  errors?: unknown;
};

function sendResponse<T>(res: Response, payload: TResponse<T>) {
  const { statusCode, success, message, data, errors } = payload;

  const body: Record<string, unknown> = {
    success,
    message,
  };

  if (success) {
    body.data = data ?? null;
  } else if (errors !== undefined) {
    body.errors = errors;
  }

  res.status(statusCode).json(body);
}

export default sendResponse;
