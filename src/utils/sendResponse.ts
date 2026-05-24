import { Response } from 'express';

interface ResponsePayload<T> {
  statusCode: number;
  success: boolean;
  message: string;
  data?: T;
}

export const sendResponse = <T>(res: Response, payload: ResponsePayload<T>): void => {
  const body: Record<string, unknown> = {
    success: payload.success,
    message: payload.message,
  };

  if (payload.data !== undefined) {
    body.data = payload.data;
  }

  res.status(payload.statusCode).json(body);
};
