import { PAGINATION } from '../constants';
import type { ApiMeta, PaginationQuery } from '../types/api';

export function normalizePagination(query: Partial<PaginationQuery>): PaginationQuery {
  const page = Math.max(1, query.page ?? PAGINATION.DEFAULT_PAGE);
  const limit = Math.min(
    PAGINATION.MAX_LIMIT,
    Math.max(1, query.limit ?? PAGINATION.DEFAULT_LIMIT)
  );
  return { page, limit };
}

export function buildMeta(total: number, page: number, limit: number): ApiMeta {
  const totalPages = Math.ceil(total / limit);
  return {
    total,
    page,
    limit,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  };
}

export function calcSkip(page: number, limit: number): number {
  return (page - 1) * limit;
}
