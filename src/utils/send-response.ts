import type { Response } from "express";

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

type ResponsePayload<T> = {
  statusCode?: number;
  message: string;
  data?: T;
  meta?: PaginationMeta;
};

// Every success response has the shape { success, message, data, meta }
export const sendResponse = <T>(res: Response, { statusCode = 200, message, data, meta }: ResponsePayload<T>) => {
  res.status(statusCode).json({ success: true, message, data, meta });
};
