import type { PaginationMeta } from "./send-response";

export type PageQuery = { page: number; limit: number };

// page/limit → what MongoDB needs (skip + limit)
export const getPagination = ({ page, limit }: PageQuery) => ({
  page,
  limit,
  skip: (page - 1) * limit,
});

// The `meta` object every paginated response sends
export const buildMeta = ({ page, limit }: PageQuery, total: number): PaginationMeta => ({
  page,
  limit,
  total,
  totalPages: Math.ceil(total / limit),
});
